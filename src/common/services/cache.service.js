import { redisClient } from "../../db/redis.connection.js"

export const setRedis = async ({ key, value, ttl = undefined } = {}) => {
    if (typeof value == "object") {
        value = JSON.stringify(value);
    }
    return await redisClient.set(key, value, { EX: ttl });
};
export const getRedis = async ({ key } = {}) => {
    let value = await redisClient.get(key);
    try {
        return JSON.parse(value);
    } catch (error) {
        return value
    }
};
export const existRedis = async ({ key } = {}) => {
    return await redisClient.exists(key);
};
export const incrRedis=async({key}={})=>{
    return await redisClient.incr(key)
};
export const decrRedis=async({key})=>{
    return await redisClient.decr(key)
};
export const updateRedis = async ({ key, value, ttl = undefined } = {}) => {
    if (!await existRedis({ key })) {
        return false
    };
    return await setRedis({ key, value, ttl });
};

export const deleteRedis = async ({ keys = [] } = {}) => {
    return await redisClient.del(keys);
}

export const getPrefixKeys = async ({ prefix } = {}) => {
    return await redisClient.keys(`${prefix}*`)
}

export const getKeyTtl = async ({ key } = {}) => {
    return await redisClient.ttl(key);
}

export const expireSpecificKey = async ({ key, durationInSec } = {}) => {
    return await redisClient.expire(key, durationInSec)
}