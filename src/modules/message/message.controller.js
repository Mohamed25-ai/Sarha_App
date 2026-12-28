import { Router } from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import { localFileUpload, uploadMulterMiddleware } from "../../middleware/multer.middleware.js";
import { MULTER_VALIDATIONS } from './../../common/utils/multer/local.multer.js';
import { MESSAGE_ATTACHMENTS_PATH } from "../../config/env.config.js";
import { createMessage, getAllMessageService, getMessageByMessageIdService, updateMessageById } from './message.service.js';
import { successResponse } from "../../common/utils/success.response.js";
import { decodeToken } from "../../common/security/token.security.js";

const router = Router()

router.post('/create', async (req, res, next) => {
    if (req.headers['authorization']) {
        const decodedToken = await decodeToken({
            authorization: req.headers['authorization']
        });
        req.user = decodedToken?.account;
        next();
    } else {
        next()
    }
},
    uploadMulterMiddleware({
        isRequired: false,
        multerMiddleware: localFileUpload({ validation: MULTER_VALIDATIONS.image })
            .array("attachments", 3),
        validation: MULTER_VALIDATIONS.image,
        customPath: MESSAGE_ATTACHMENTS_PATH
    }),
    async (req, res, next) => {
        const data = await createMessage({
            body: req.body,
            user: req.user,
            files: req.files,
            filesPaths: req.finalPath,
            protocol: req.protocol,
            host: req.get('host')
        })
        return successResponse({ res, data, status: 201 })
    })
router.get('/get-messages', authentication(), async (req, res, next) => {
    const data = await getAllMessageService({
        user: req.user,
        queryParams: req.query,
        protocol: req.protocol,
        host: req.get('host')
    })
    return successResponse({ res, data })
});
router.get('/:id', authentication(), async (req, res, next) => {
    const data = await getMessageByMessageIdService({
        user: req.user,
        messageId: req.params.id,
        protocol: req.protocol,
        host: req.get('host')
    });
    return successResponse({ res, data })
})
router.patch('/:id', authentication(), uploadMulterMiddleware({
    isRequired: false,
    multerMiddleware: localFileUpload({ validation: MULTER_VALIDATIONS.image })
        .array("attachments", 3),
    validation: MULTER_VALIDATIONS.image,
    customPath: MESSAGE_ATTACHMENTS_PATH
}), async (req, res, next) => {
    const data = await updateMessageById({
        user: req.user,
        data: req.body,
        messageId: req.params.id,
        files: req.files,
        filesPaths: req.finalPath,
        protocol: req.protocol,
        host: req.get('host')
    })
    return successResponse({ res, data })
});

export default router