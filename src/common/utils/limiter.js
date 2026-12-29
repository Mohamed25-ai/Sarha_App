import { ipKeyGenerator, rateLimit } from "express-rate-limit"
import { decrRedis, deleteRedis, existRedis, expireSpecificKey, incrRedis } from "../services/cache.service.js"

export const generateLimiter = ({ ttl = 15, limit = 1000,
    apiName="global",
    legacyHeaders = true,
    standardHeaders = "draft-8",
    skipFailedRequests,
    skipSuccessfulRequests } = {}) => {
    const windowMs = ttl * 60 * 1000

    return rateLimit({
        windowMs,
        limit,
        standardHeaders,
        legacyHeaders,
        skipFailedRequests,
        skipSuccessfulRequests,
        keyGenerator: function (req) {
            const ip = ipKeyGenerator(req.ip, 52)
            return `${apiName}${ip}::${req.path}`
        },
        store: {
            async incr(key, cb) {
                try {
                    const count = await incrRedis({ key });
                    if (count === 1) {
                        await expireSpecificKey({ key, durationInSec: ttl * 60 })
                    }
                    cb(null, count);
                } catch (error) {
                    cb(error)
                }
            },
            async decr(key) {
                if (await existRedis(key)) {
                    await decrRedis(key)
                }
            }
            // async resetKey(key) {
            //     await deleteRedis({ key: [key] })
            // }
        },
    })
}