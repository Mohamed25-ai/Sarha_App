import { badRequestException } from "../common/exceptions/error.exception.js";

export const validation = (schema) => {
    return (req, res, next) => {
        const validationRes = schema.safeParse({
            body: req.body,
            headers: req.headers,
            query: req.query,
            params: req.params,
            file: req.file,
            files: req.files
        });
        if (!validationRes.success) {
            badRequestException({
                message: validationRes.error.issues[0].message,
                extra: {
                    error: validationRes.error.issues,
                },
            });
            next(new Error(validationRes.error.issues[0].message))
        }
        req.validate = validationRes.data;
        req.validate.fileValidate = validationRes.data.file
        next()
    }
}