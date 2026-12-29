import { Router } from "express";
import {
    confirmEmailService, logInService, resendConfirmEmailOtpService,
    forgetPasswordService, rotateTokenService, signupService,
    confirmForgetPassword, logoutService, changePasswordService,
    confirmChangePasswordService,
} from "./authentication.service.js";
import { successResponse } from '../../common/utils/index.js'
import { authentication } from "../../middleware/authentication.middleware.js";
import { TOKEN_ENUM } from "../../common/enum/security.enum.js";
import * as validators from "./authentication.validation.js";
import { validation } from "../../middleware/validation.middleware.js";
import { localFileUpload, uploadMulterMiddleware } from "../../middleware/multer.middleware.js";
import { MULTER_VALIDATIONS } from "../../common/utils/multer/local.multer.js";
import { badRequestException } from "../../common/exceptions/error.exception.js";
import { PROFILE_IMAGE_PATH } from "../../config/env.config.js";
import { mergeHostToPath } from "../../common/utils/files.helper.js";
import { generateLimiter } from "../../common/utils/limiter.js";
import { deleteRedis } from "../../common/services/cache.service.js";



const router = Router();
const loginLimiter=generateLimiter({apiName:"login",limit:5,ttl:5,skipSuccessfulRequests:true,standardHeaders:"draft-8"})
router.post('/sign-up', (req, res, next) => {
    if (!req.is("multipart/form-data")) {
        badRequestException({ message: "invalid data format" });
    }
    next();
}, uploadMulterMiddleware({
    isRequired: false,
    customPath: PROFILE_IMAGE_PATH,
    multerMiddleware: localFileUpload({
        validation: MULTER_VALIDATIONS.image
    }).single("profileImage"),
    validation: MULTER_VALIDATIONS.image,
}), validation(validators.signUp),
    async (req, res, next) => {
        const data = await signupService(req);
        return successResponse({ res, status: 201, message: "Done, please confirm your email" });
    })
router.post('/login',loginLimiter, validation(validators.login), async (req, res, next) => {
    // console.log(req.rateLimit)
    const data = await logInService(req.body);
    await deleteRedis({keys:[req.rateLimit.key]})
    return successResponse({ res, data, status: 200 });
})
router.patch('/confirm-email', async (req, res, next) => {
    const data = await confirmEmailService(req.body);
    return successResponse({ res, status: 200 });
})
router.patch('/resend-confirm-email', async (req, res, next) => {
    const data = await resendConfirmEmailOtpService(req.body);
    return successResponse({ res, status: 200 });
})
router.post('/refresh-token', authentication({ authType: TOKEN_ENUM.REFRESH_TOKEN }), async (req, res, next) => {
    const data = await rotateTokenService({ user: req.user, payload: req.payload })
    return successResponse({ res, data, status: 200 })
})
router.post('/forget-password', validation(validators.forgetPassword), async (req, res, next) => {
    const data = await forgetPasswordService(req.body)
    return successResponse({ res, data, message: "Password forgot OTP sent successfully" })
})
router.patch('/confirm-forget-password', validation(validators.confirmForgetPassword), async (req, res, next) => {
    const data = await confirmForgetPassword(req.body);
    return successResponse({ res, message: "Password reset successfully" })
})
router.post('/logout', authentication(), async (req, res, next) => {
    const data = await logoutService(req, req.body);
    return successResponse({ res })
})
router.patch('/change-password', validation(validators.changePassword), authentication(), async (req, res, next) => {
    const data = await changePasswordService(req.body);
    return successResponse({
        res, data, message: "Change password OTP sent successfully"
    })
})
router.patch('/confirm-change-password', validation(validators.confirmChangePassword), authentication(), async (req, res, next) => {
    const data = await confirmChangePasswordService({ inputs: req.body, authUser: req.user });
    return successResponse({ res, message: "Password changed successfully" });
})

router.get('/me', authentication(), async (req, res, next) => {
    const profileImagePath = req.user.image ?? "";
    const userData = req.user.toJSON()
    const data = {
        ...userData,
        ...(profileImagePath&&{profileImage:mergeHostToPath(req.protocol,req.get('host'),[profileImagePath])})
    }
    return successResponse({ res, data: data })
})

export default router;