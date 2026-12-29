
import z, { email } from "zod";
import {
    GENDER_ENUM,
    ROLE_ENUM
} from "../../common/enum/user.enum.js";

const passwordSchema = z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*(?:\d|\W)).{8,}$/,
        "Password must contain at least 8 characters, including one uppercase letter, one lowercase letter, and one number or special character"
    );
const fileSchema = z.object({
    fieldname: z.string(),
    originalname: z.string(),
    mimetype: z.string(),
    size: z.number(),
    buffer: z.instanceof(Buffer).optional(),
})
const otpSchema = z.string()
    .length(6, {
        message: "OTP must be exactly 6 digits"
    })
    .regex(/^\d{6}$/, {
        message: "OTP must contain only numbers"
    });
const emailSchema = z.email({
    message: "Email must be in a valid format"
});
const loginSchema = z.strictObject({
    email: emailSchema,
    password: passwordSchema,
});

const signUpSchema = loginSchema.safeExtend({
    firstName: z.string({
        error: "First name is required",
    })
        .trim()
        .min(2, "First name must be at least 2 characters")
        .max(20, "First name must be less than 20 characters"),

    lastName: z.string({
        error: "Last name is required",
    })
        .trim()
        .min(2, "Last name must be at least 2 characters")
        .max(20, "Last name must be less than 20 characters"),

    phone: z.string()
        .regex(/^01[0125]\d{8}$/, "Invalid Egyptian phone number")
        .optional(),

    gender: z.coerce.number()
        .pipe(
            z.union([
                z.literal(GENDER_ENUM.MALE),
                z.literal(GENDER_ENUM.FEMALE),
            ], {
                error: "Gender must be 0 or 1",
            })
        )
        .optional(),

    confirmPassword: z.string({
        error: "Confirm password is required",
    }),

}).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
        ctx.addIssue({
            code: "custom",
            path: ["confirmPassword"],
            message: "Confirm password must match password",
        });
    }
});

const forgetPasswordSchema = z.strictObject({
    email: emailSchema,
});

const confirmForgetPasswordSchema = z.strictObject({
    email: emailSchema,
    otp: otpSchema,
    password: passwordSchema,
    confirmPassword: z.string({
        error: "Confirm password is required",
    }),
}).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
        ctx.addIssue({
            code: "custom",
            path: ["confirmPassword"],
            message: "Confirm password must match password",
        });
    }
});
const changePasswordSchema = z.strictObject({
    email: emailSchema
});

const confirmChangePasswordSchema = z.strictObject({
    email: emailSchema,
    otp: otpSchema,
    oldPassword: z.string({
        error: "Old password is required",
    }),
    newPassword: passwordSchema,
    confirmNewPassword: z.string({
        error: "Confirm new password is required",
    }),
}).superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmNewPassword) {
        ctx.addIssue({
            code: "custom",
            path: ["confirmNewPassword"],
            message: "Confirm new password must match new password",
        });
    }
})
export const login = z.object({
    body: loginSchema,
});

export const signUp = z.object({
    body: signUpSchema,
    file: fileSchema.optional(),
});

export const forgetPassword = z.object({
    body: forgetPasswordSchema
})
export const confirmForgetPassword = z.object({
    body: confirmForgetPasswordSchema
})
export const changePassword = z.object({
    body: changePasswordSchema
})
export const confirmChangePassword = z.object({
    body: confirmChangePasswordSchema
})