import {createClient} from 'redis'
import { REDIS_URL } from '../config/env.config.js'

export const redisClient=createClient({
    url:REDIS_URL
});

export async function connectRedis() {
    try {
        await redisClient.connect();
        console.log("Redis connected successfully 🌸")
    } catch (error) {
        console.log("Redis error connection",error)
    }
}