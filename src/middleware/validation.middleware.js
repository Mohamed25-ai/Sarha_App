import { badRequestException } from "../common/exceptions/error.exception.js";

export const validation = (schema) => {
    return (req, res, next) => {
        const validationRes = schema.safeParse({
            body: req.body,
            headers: req.headers,
            query: req.query,
            params: req.params
        });
        // console.log("validationRes", validationRes)
        // console.log("validationRes", validationRes.error)
        if (!validationRes.success) {
            throw badRequestException({
                message: validationRes.error.issues[0].message,
                options: {
                    cause: {
                        status: 400,
                        error: validationRes.error.issues,
                    },
                },
            });
        }
        req.validate = validationRes.data;
        next()
    }
}