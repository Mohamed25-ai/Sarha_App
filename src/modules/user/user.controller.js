import { Router } from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import { getUserProfile, updateUserService, uploadFileService } from "./user.service.js";
import { successResponse } from "../../common/utils/success.response.js";
import { MULTER_VALIDATIONS} from "../../common/utils/multer/local.multer.js";
import { uploadMulterMiddleware } from "../../middleware/multer.middleware.js";
import { localFileUpload } from './../../middleware/multer.middleware.js';

const router = Router();
router.get('/profile', authentication(), async (req, res, next) => {
    const data = await getUserProfile({ data: req.user });
    return successResponse({ res, data, status: 200 });
})
router.put('/update-user', authentication(), async (req, res, next) => {
    const data = await updateUserService(req.body, { user: req.user });
    return successResponse({ res, data, status: 200 });
})
router.post('/upload-file',
    uploadMulterMiddleware({
        multerMiddleware:localFileUpload({validation:MULTER_VALIDATIONS.image}).single("profileImage"),
        validation:MULTER_VALIDATIONS.image,
    })
    ,
    async (req, res, next) => {
        await uploadFileService(req)
        return successResponse({ res, status: 200 });

    })
export default router;