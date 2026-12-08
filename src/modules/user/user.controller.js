import { Router } from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import { getUserProfile, updateUserService, uploadFileService } from "./user.service.js";
import { successResponse } from "../../common/utils/success.response.js";
import { localFileUpload, MULTER_VALIDATIONS, processMulterUpload } from "../../common/utils/multer/local.multer.js";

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
    localFileUpload({validation:MULTER_VALIDATIONS.image})
    // .array("profileImage",2),
    // .single("profileImage"),
    .fields([{name:"profileImage",maxCount:"2"},{name:"cover",maxCount:"2"}]),
    processMulterUpload({validation:MULTER_VALIDATIONS.image})
    , async (req, res, next) => {
        await uploadFileService(req)
        return successResponse({ res, status: 200 });

    })
export default router;