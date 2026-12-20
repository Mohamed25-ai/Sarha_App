import { badRequestException, conflictException, notFoundException, unauthorizedException } from '../../common/exceptions/index.js'
import { createOne, findOne } from '../../common/repository/index.js'
import { compareHash, createLoginCredentials, createLogoutCredentials, encryption, hash, revokeTokenBaseKey, revokeTokenKey } from '../../common/security/index.js';
import { UserModel } from '../../models/user.model.js';
import { ACCESS_TOKEN_EXPIRES_IN, REFRESH_TOKEN_EXPIRES_IN }
    from '../../config/env.config.js';
import { emailEvent } from '../../common/utils/email/email.event.js';
import { createOtp } from '../../common/utils/otp.js';
import { setRedis, getKeyTtl, getRedis, deleteRedis, getPrefixKeys } from './../../common/services/index.js';
import { UserEmailKey } from '../../common/utils/email/otpEmail.service.js';
import { EMAIL_SUBJECT_ENUM } from '../../common/enum/user.enum.js';
import { REVOKE_TOKEN_ENUM } from '../../common/enum/security.enum.js';


const sendPasswordResetOtp = async ({ approach, email, subjectKey, subjectTrialsKey, maxTrials }) => {
    if (!email) {
        badRequestException({ message: "Email is required" });
    }
    const isUserExist = await findOne({ model: UserModel, filter: { email: email, confirmEmail: true } });
    if (!isUserExist) {
        badRequestException({
            message: "User not found or email not verified"
        });
    }
    const otp = createOtp().toString();
    const otpKey = UserEmailKey({ email: isUserExist.email, subject: subjectKey })
    const otpTrialsKey = UserEmailKey({ email: isUserExist.email, subject: subjectTrialsKey })
    const otpTrials = Number(await getRedis({ key: otpTrialsKey })) || 0;
    const isOldOtpExist = await getRedis({ key: otpKey });
    if (isOldOtpExist) {
        const remainingTime = await getKeyTtl({ key: otpKey });
        conflictException({ message: `The previous otp still vaild, try after ${Math.ceil(remainingTime / 60)} min` })
    }
    const MAX_TRIALS = maxTrials;
    if (otpTrials >= MAX_TRIALS) {
        throw conflictException({
            message: "Maximum OTP requests reached. Try again later."
        });
    }
    await setRedis({
        key: otpKey,
        value: await hash(otp),
        ttl: 5 * 60
    })
    if (otpTrials === 0) {
        await setRedis({
            key: otpTrialsKey,
            value: 1,
            ttl: 20 * 60,
        });
    } else {
        await setRedis({
            key: otpTrialsKey,
            value: otpTrials + 1,
            ttl: await getKeyTtl({ key: otpTrialsKey }),
        });
    }
    emailEvent.emit("sendEmail", {
        recipients: { to: isUserExist.email },
        expiresIn: 5,
        name: isUserExist.firstName,
        otp,
        title: approach
    });
};

const verifyOtp = async ({ email, otp, subjectKey }) => {
    const otpKey = UserEmailKey({ email: email, subject: subjectKey });
    const storedOtp = await getRedis({
        key: otpKey
    });
    if (!storedOtp) {
        badRequestException({ message: "Invalid otp" })
    }
    const isValidOtp = await compareHash(otp.toString(), storedOtp);
    if (!isValidOtp) {
        badRequestException({ message: "Invalid otp" })
    }
    return true
};

export const signupService = async (req) => {
    const { firstName, lastName, email, password } = req.body || {};
    const { buffer } = req.file || {};
    let profileImage;
    if (buffer) {
        profileImage = req.finalPath;
    }
    if (!firstName || !lastName || !email || !password) {
        badRequestException({
            message: "First name, last name, email and password are required"
        });
    }
    const isEmailExist = await findOne({
        model: UserModel,
        filter: { email }
    });
    if (isEmailExist) {
        conflictException({
            message: "Email already exists"
        });
    }
    const hashedPassword = await hash(password);
    const phone = req.body.phone
        ? await encryption(req.body.phone)
        : undefined;
    const create = await createOne({
        model: UserModel,
        data: {
            firstName,
            lastName,
            email,
            password: hashedPassword,
            ...(phone && { phone }),
            ...(buffer && { image: profileImage })
        }
    });
    const otp = createOtp();

    const otpKey = UserEmailKey({
        email,
        subject: EMAIL_SUBJECT_ENUM.CONFIRM_EMAIL
    });

    const trialsKey = UserEmailKey({
        email,
        subject: EMAIL_SUBJECT_ENUM.EMAIL_TRIALS
    });

    const hashedOtp = await hash(otp.toString());

    await setRedis({
        key: otpKey,
        value: hashedOtp,
        ttl: 60 * 5
    });

    await setRedis({
        key: trialsKey,
        value: 0,
        ttl: 60 * 60
    });

    emailEvent.emit("sendEmail", {
        recipients: { to: create.email },
        expiresIn: 5,
        name: create.firstName,
        otp,
        title: "Confirm Your Email"
    });

    return create;
};

export const confirmEmailService = async (inputs) => {
    const { email, otp } = inputs || {};
    if (!email || !otp) {
        badRequestException({ message: "email and otp are required" });
    };
    const currentUser = await findOne({ model: UserModel, filter: { email: email } });
    if (!currentUser) {
        badRequestException({ message: "email not exist" });
    }
    if (currentUser.confirmEmail) {
        badRequestException({ message: "email already confirmed" });
    }
    const otpKey = UserEmailKey({ email, subject: EMAIL_SUBJECT_ENUM.CONFIRM_EMAIL });
    const storedOtp = await getRedis({ key: otpKey });
    if (!storedOtp) {
        badRequestException({ message: "Invalid otp" });
    }
    const isOtpTrue = await compareHash(otp, storedOtp);
    if (!isOtpTrue) {
        badRequestException({ message: "Invalid otp" });
    }
    currentUser.confirmEmail = true;
    await currentUser.save();
    await deleteRedis({
        keys: [otpKey,
            UserEmailKey({ email, subject: EMAIL_SUBJECT_ENUM.BLOCK_EMAIL }),
            UserEmailKey({ email, subject: EMAIL_SUBJECT_ENUM.EMAIL_TRIALS }),
            UserEmailKey({ email, subject: EMAIL_SUBJECT_ENUM.RESEND_CONFIRM_EMAIL })
        ]
    });
    return true
};

export const logInService = async (inputs) => {
    const { email, password } = inputs || {};
    if (!email || !password) {
        badRequestException({ message: "Invalid credentials" })
    };
    const isUserExist = await findOne({ model: UserModel, filter: { email: email, confirmEmail: true } });
    if (!isUserExist) {
        badRequestException({ message: "Invalid credentials" });
    }
    const isPasswordMatched = await compareHash(
        password,
        isUserExist.password
    );
    if (!isPasswordMatched) {
        unauthorizedException({ message: "Invalid credentials" });
    }
    const loginCredentials = await createLoginCredentials({
        payload: {
            name: isUserExist.firstName,
            userName: isUserExist.userName,
            email: isUserExist.email,
        },
        options: {
            subject: isUserExist.id
        }
    })
    return loginCredentials;
};

export const resendConfirmEmailOtpService = async (inputs) => {
    const { email } = inputs || {};
    if (!email) {
        badRequestException({
            message: "Email is required"
        });
    }

    const currentUser = await findOne({
        model: UserModel,
        filter: { email }
    });

    if (!currentUser) {
        badRequestException({
            message: "Email does not exist"
        });
    }

    if (currentUser.confirmEmail) {
        badRequestException({
            message: "Email already confirmed"
        });
    }
    const otpKey = UserEmailKey({
        email,
        subject: EMAIL_SUBJECT_ENUM.CONFIRM_EMAIL
    });
    const trialsKey = UserEmailKey({
        email,
        subject: EMAIL_SUBJECT_ENUM.EMAIL_TRIALS
    });
    const blockUserKey = UserEmailKey({ email: email, subject: EMAIL_SUBJECT_ENUM.BLOCK_EMAIL });
    const storedOtp = await getRedis({
        key: otpKey
    });
    const isEmailBlocked = await getRedis({ key: blockUserKey });
    if (Boolean(isEmailBlocked)) {
        const remainingBlockingTime = await getKeyTtl({ key: blockUserKey });
        badRequestException({
            message: `Too many requests user is blocked for ${Math.ceil(remainingBlockingTime / 60)} minutes`
        });
    }
    if (storedOtp) {
        const remainingTimeOfCurrentOtp = await getKeyTtl({ key: otpKey });
        badRequestException({
            message: `Previous OTP is still valid try after ${Math.ceil(remainingTimeOfCurrentOtp / 60)} minutes`
        });
    }
    const numOfTrials = Number(
        await getRedis({ key: trialsKey }) ?? 0
    );
    if (numOfTrials >= 3) {
        await setRedis({
            key: blockUserKey,
            value: "true",
            ttl: 60 * 5
        });
        await deleteRedis({ keys: trialsKey });
        badRequestException({
            message: "Too many attempts. You are blocked for 5 minutes"
        });
    }
    const otp = createOtp().toString()
    const hashedOtp = await hash(otp);
    await setRedis({
        key: otpKey,
        value: hashedOtp,
        ttl: 60 * 5
    });
    await setRedis({
        key: trialsKey,
        value: numOfTrials + 1,
        ttl: 60 * 60
    });

    emailEvent.emit("sendEmail", {
        title: EMAIL_SUBJECT_ENUM.CONFIRM_EMAIL,
        recipients: { to: email },
        expiresIn: 5,
        otp,
        name: currentUser.name
    });

    return true;
};

export const rotateTokenService = async ({ user, payload }) => {
    const expirationDuration =
        (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000;
    const fiveMinutes = 5 * 60 * 1000;
    if (Date.now() + fiveMinutes < expirationDuration) {
        badRequestException({ message: "Access token still valid" });
    }
    const credentials = await createLoginCredentials({
        options: {
            subject: payload.sub
        }
    });
    await createLogoutCredentials({ user, payload });
    return credentials
};

export const forgetPasswordService = async (inputs) => {
    const { email } = inputs || {}
    if (!email) {
        badRequestException({ message: "Email is required" });
    }
    await sendPasswordResetOtp({
        approach: "Forgot Password",
        email,
        subjectKey: EMAIL_SUBJECT_ENUM.FORGET_PASSWORD,
        subjectTrialsKey: EMAIL_SUBJECT_ENUM.FORGET_PASSWORD_TRIALS,
        maxTrials: 5
    })
};

export const confirmForgetPassword = async (inputs) => {
    const { otp, email, password } = inputs;
    if (!otp || !email || !password) {
        badRequestException({ message: "Email, otp and password are required" });
    }
    const forgetPasswordOtpKey = UserEmailKey({ email: email, subject: EMAIL_SUBJECT_ENUM.FORGET_PASSWORD })
    const forgetPasswordOtpTrialsKey = UserEmailKey({ email: email, subject: EMAIL_SUBJECT_ENUM.FORGET_PASSWORD_TRIALS })
    const useraccount = await findOne({ model: UserModel, filter: { email: email, confirmEmail: true } });
    if (!useraccount) {
        badRequestException({
            message: "User not found or email not verified"
        });
    }
    const isVerified = await verifyOtp({ email, otp, subjectKey: EMAIL_SUBJECT_ENUM.FORGET_PASSWORD });
    if (!isVerified) {
        badRequestException({ message: "Email or otp is invalid" });
    }
    const hashedPassword = await hash(password);
    useraccount.changeCredentialsTime = new Date();
    useraccount.password = hashedPassword;
    await useraccount.save();
    await deleteRedis({
        keys: [
            forgetPasswordOtpKey,
            forgetPasswordOtpTrialsKey
        ]
    })
};

export const logoutService = async ({ user, payload }, inputs) => {
    const { action } = inputs || REVOKE_TOKEN_ENUM.DEVICE;
    switch (action) {
        case REVOKE_TOKEN_ENUM.ALL:
            user.changeCredentialsTime = Date.now()
            await user.save();
            await deleteRedis({ keys: await getPrefixKeys({ prefix: revokeTokenBaseKey({ userId: payload.sub }) }) })
            break;
        default:
            await createLogoutCredentials({ user, payload })
            break;
    }
};

export const changePasswordService = async (inputs) => {
    const { email } = inputs || {};
    if (!email) {
        throw notFoundException({ message: "Email is required" })
    };
    await sendPasswordResetOtp({
        approach: "Change Password",
        email,
        subjectKey: EMAIL_SUBJECT_ENUM.CHANGE_PASSWORD,
        subjectTrialsKey: EMAIL_SUBJECT_ENUM.CHANGE_PASSWORD_TRIALS,
        maxTrials: 3
    })
};

export const confirmChangePasswordService = async ({ inputs, authUser }) => {
    const { otp, email, oldPassword, newPassword } = inputs;
    if (!otp || !email || !oldPassword || !newPassword) {
        badRequestException({ message: "Email, otp, old password and new password  are required" });
    }
    if (oldPassword === newPassword) {
        throw badRequestException({
            message: "New password must be different from old password"
        });
    }
    const isVerified = await verifyOtp({ email, otp, subjectKey: EMAIL_SUBJECT_ENUM.CHANGE_PASSWORD });
    if (!isVerified) {
        badRequestException({ message: "Email or otp is invalid" });
    }
    const user = await findOne({
        model: UserModel, filter: {
            _id: authUser._id,
            confirmEmail: true
        }
    });
    const isValidOldPassword = await compareHash(oldPassword, user.password);
    if (!isValidOldPassword) {
        throw badRequestException({ message: "Invalid old password" });
    }
    const newHashedPassword = await hash(newPassword);
    user.password = newHashedPassword;
    // user.changeCredentialsTime = Date.now();
    await user.save();
    await deleteRedis({
        keys: [
            EMAIL_SUBJECT_ENUM.CHANGE_PASSWORD,
            EMAIL_SUBJECT_ENUM.CHANGE_PASSWORD_TRIALS
        ]
    })
};
