import { Router } from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import { localFileUpload, uploadMulterMiddleware } from "../../middleware/multer.middleware.js";
import { MULTER_VALIDATIONS } from './../../common/utils/multer/local.multer.js';
import { MESSAGE_ATTACHMENTS_PATH } from "../../config/env.config.js";
import { createMessage } from './message.service.js';
import { successResponse } from "../../common/utils/success.response.js";

const router = Router()

router.post('/create',
    uploadMulterMiddleware({
        isRequired: false,
        multerMiddleware: localFileUpload({ validation: MULTER_VALIDATIONS.image })
            .array("attachments", 3),
            validation:MULTER_VALIDATIONS.image,
            customPath:MESSAGE_ATTACHMENTS_PATH
    }),
     async (req, res, next) => {
        const data =await createMessage({body:req.body,user:req.user,files:req.files,filesPaths:req.finalPath})
        return successResponse({res,data,status:201})
    })

export default router