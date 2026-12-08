import { Router } from "express";
import {
    confirmEmailService, logInService, resendConfirmEmailOtpService,
    forgetPasswordService, rotateTokenService, signupService,
    confirmForgetPassword, logoutService, changePasswordService,
    confirmChangePasswordService
} from "./authentication.service.js";
import { successResponse } from '../../common/utils/index.js'
import { authentication } from "../../middleware/authentication.middleware.js";
import { TOKEN_ENUM } from "../../common/enum/security.enum.js";
import * as validators from "./authentication.validation.js";
import { validation } from "../../middleware/validation.middleware.js";



const router = Router();
router.post('/sign-up', validation(validators.signUp), async (req, res, next) => {
    const data = await signupService(req.validate.body);
    return successResponse({ res, status: 201, message: "Done, please confirm your email" });
})
router.post('/login', validation(validators.login), async (req, res, next) => {
    const data = await logInService(req.body);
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
router.post('/rotate-token', authentication({ authType: TOKEN_ENUM.REFRESH_TOKEN }), async (req, res, next) => {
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
router.patch('/change-password',validation(validators.changePassword) ,authentication(), async (req, res, next) => {
    const data = await changePasswordService(req.body);
    return successResponse({
        res, data, message: "Change password OTP sent successfully"
    })
})
router.patch('/confirm-change-password',validation(validators.confirmChangePassword) ,authentication(), async (req, res, next) => {
    const data = await confirmChangePasswordService({inputs:req.body,authUser:req.user});
    return successResponse({ res, message: "Password changed successfully" });
})
export default router;