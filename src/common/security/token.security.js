import jwt from "jsonwebtoken";
import {
    ACCESS_TOKEN_EXPIRES_IN, ACCESS_TOKEN_SIGNATURE, REFRESH_TOKEN_EXPIRES_IN,
    REFRESH_TOKEN_SIGNATURE
} from "../../config/env.config.js";
import { badRequestException, unauthorizedException } from "../exceptions/index.js";
import { findOne } from "../repository/db.repository.js";
import { UserModel } from "../../models/user.model.js";
import { TOKEN_ENUM } from './../enum/security.enum.js';
import { randomUUID } from 'node:crypto'
import { setRedis } from "../services/cache.service.js";

export const revokeTokenBaseKey = ({ userId }) => {
    return `User::${userId.toString()}::RevokeToken`
};

export const revokeTokenKey = ({ userId, jti }) => {
    return `${revokeTokenBaseKey({ userId })}${jti}}`
};
export async function createLogoutCredentials({ payload, user }) {
    const consumedTime = Math.ceil((Date.now() / 1000) - payload.iat);
    const refreshExpiration = payload.iat + REFRESH_TOKEN_EXPIRES_IN;
    const remainingTime = refreshExpiration - consumedTime;
    await setRedis({
        key: revokeTokenKey({ userId: user._id, jti: payload.jti }),
        value: payload.jti,
        ttl: remainingTime
    })
    return
}
export async function createLoginCredentials({ payload = {}, options = {} } = {}) {
    const jwtId = randomUUID();
    const token = await createToken({
        payload: payload,
        options: {
            ...options,
            expiresIn: ACCESS_TOKEN_EXPIRES_IN,
            jwtid: jwtId
        }
    });
    const refreshToken = await createToken({
        payload: payload,
        options: {
            ...options,
            expiresIn: REFRESH_TOKEN_EXPIRES_IN,
            jwtid: jwtId
        },
        secret: REFRESH_TOKEN_SIGNATURE
    });
    return { token, refreshToken }
};

const extractToken = (authorization = "") => {
    const [scheme, token, ...extra] = authorization.trim().split(/\s+/);
    if (scheme !== "Bearer" || !token || extra.length) {
        unauthorizedException({
            message: "Invalid authorization format"
        });
    }
    return token;
};
export const createToken = async ({ payload = {}, options = {}, secret = ACCESS_TOKEN_SIGNATURE } = {}) => {
    return jwt.sign(payload, secret, options);
}

export const verifyToken = async ({ token = "", secret = ACCESS_TOKEN_SIGNATURE } = {}) => {
    return jwt.verify(token, secret);
}

const getTokenSignature = ({ type = TOKEN_ENUM.ACCESS_TOKEN }) => {
    return type == TOKEN_ENUM.ACCESS_TOKEN ? ACCESS_TOKEN_SIGNATURE : REFRESH_TOKEN_SIGNATURE;
}
export const decodeToken = async ({ authorization, decodeType = TOKEN_ENUM.ACCESS_TOKEN }) => {
    try {
        const token = decodeType === TOKEN_ENUM.ACCESS_TOKEN ? extractToken(authorization) : authorization;
        const payload = await verifyToken({ token, secret: getTokenSignature({ type: decodeType }) });
        if (!payload) {
            badRequestException({ message: "Token invalid" });
        }
        const account = await findOne({ model: UserModel, filter: { _id: payload.sub } });
        if (!account) {
            badRequestException({ message: "Token invalid" });
        }
        if ((account.changeCredentialsTime?.getTime() ?? 0) > payload.iat * 1000) {
            throw unauthorizedException({
                message: "Expired login credentials"
            })
        }
        return { account, payload };
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            throw unauthorizedException({
                message: "Token invalid"
            });
        }
        if (error instanceof jwt.JsonWebTokenError) {
            throw unauthorizedException({
                message: "Token invalid"
            });
        }
        throw error;
    }
}
