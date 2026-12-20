
import multer from 'multer';
import { processMulterUpload } from './../common/utils/multer/local.multer.js';
import { badRequestException } from './../common/exceptions/index.js';



export const localFileUpload = ({ validation = [], maxSize = 5 } = {}) => {
    const storage = multer.memoryStorage();
    function fileFilter(req, file, cb) {
        if (validation.includes(file.mimetype)) {
            cb(null, true)
        } else {
            cb(new Error("invalid file format"), false)
        }
    }
    return multer({ fileFilter, storage, limits: { maxSize: maxSize * 1024 * 1024 } })
}
export const uploadMulterMiddleware = ({ isRequired = true, multerMiddleware, validation = [], customPath = "/general" }={}) => {
    return (req, res, next) => {
        multerMiddleware(req, res, async (error) => {
            if (error) {
                next(new Error(error.message, { cause: { status: 400 } }));
                return
            }
            try {
                if (isRequired && !(req.file) &&
                    !(req.files.length && Array.isArray(req.files))
                    && !(typeof req.files == "object" && Object.keys(req.files).length)) {
                    next(badRequestException({message:"file is required"}));
                    return
                }

                await processMulterUpload({ validation, customPath, req })
                next()
            } catch (error) {
                next(new Error(error.message, { cause: { status: 400 } }));
            }
        })
    }
}