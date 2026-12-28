import { Router } from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import { getUserProfile, updateUserService } from "./user.service.js";
import { successResponse } from "../../common/utils/success.response.js";
import { MULTER_VALIDATIONS } from "../../common/utils/multer/local.multer.js";
import { uploadMulterMiddleware } from "../../middleware/multer.middleware.js";
import { localFileUpload } from './../../middleware/multer.middleware.js';
import { PROFILE_IMAGE_PATH } from "../../config/env.config.js";
import { badRequestException } from "../../common/exceptions/error.exception.js";

const router = Router();
router.get('/profile', authentication(), async (req, res, next) => {
    const data = await getUserProfile({
        data: req.user,
        protocol: req.protocol,
        host: req.get('host')
    });
    return successResponse({ res, data, status: 200 });
})
router.put('/update-user', (req, res, next) => {
    if (!req.is("multipart/form-data")) {
        badRequestException({ message: "invalid data format" });
    }
    next();
}, uploadMulterMiddleware({
    isRequired: false,
    customPath: PROFILE_IMAGE_PATH,
    multerMiddleware: localFileUpload({ validation: MULTER_VALIDATIONS.image }).single("profileImage"),
    validation: MULTER_VALIDATIONS.image,
}), authentication(), async (req, res, next) => {
    const data = await updateUserService({
        data: req.body,
        user: req.user,
        profileImagePath: req.finalPath,
        host: req.get('host'),
        protocol: req.protocol
    });
    return successResponse({ res, data, status: 200 });
})

export default router;