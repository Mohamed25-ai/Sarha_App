import { TOKEN_ENUM } from "../common/enum/security.enum.js";
import { unauthorizedException } from "../common/exceptions/error.exception.js";
import { decodeToken, revokeTokenKey } from "../common/security/token.security.js";
import { existRedis } from "../common/services/cache.service.js";

export const authentication = ({ authType = TOKEN_ENUM.ACCESS_TOKEN } = {}) => {
    return async (req, res, next) => {
        try {
            const { authorization } = req.headers || {};
            if (!authorization) {
                unauthorizedException({ message: "unothorized access" });
            }
            const decodedToken = await decodeToken({ authorization, decodeType: authType });
            if (!decodedToken) {
                return unauthorizedException({
                    message: "Unauthorized access"
                });
            }
            req.user = decodedToken.account;
            req.payload = decodedToken.payload;
            if (await existRedis({ key: revokeTokenKey({ userId: decodedToken.account._id, jti: decodedToken.payload.jti }) })) {
                throw unauthorizedException({
                    message: "Expired login credentials"
                })
            }
            return next();
        } catch (error) {
            next(error);
        }
    }
}
