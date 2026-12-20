import pathModule from 'path'
import { config } from "dotenv";
const envPath=pathModule.resolve(`.env.${process.env.NODE_ENV??"development"}`)
config({path:envPath});

export const PORT=process.env.PORT;
export const DB_URI=process.env.DB_URI;
export const SALT_ROUNDS_NUMBER=process.env.SALT_ROUNDS_NUMBER;
export const ENCRYPTION_KEY=process.env.ENCRYPTION_KEY;
export const IV_LENGTH=process.env.IV_LENGTH;
export const ACCESS_TOKEN_SIGNATURE=process.env.ACCESS_TOKEN_SIGNATURE;
export const REFRESH_TOKEN_SIGNATURE=process.env.REFRESH_TOKEN_SIGNATURE;
export const ACCESS_TOKEN_EXPIRES_IN = Number(process.env.ACCESS_TOKEN_EXPIRES_IN);
export const REFRESH_TOKEN_EXPIRES_IN = Number(process.env.REFRESH_TOKEN_EXPIRES_IN);
export const REDIS_URL=process.env.REDIS_URL;
export const APP_EMAIL=process.env.APP_EMAIL;
export const APP_PASSWORD=process.env.APP_PASSWORD;
export const PROFILE_IMAGE_PATH=process.env.PROFILE_IMAGE_PATH;
export const MESSAGE_ATTACHMENTS_PATH=process.env.MESSAGE_ATTACHMENTS_PATH;


