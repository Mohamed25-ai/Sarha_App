import crypto from 'node:crypto';
import { ENCRYPTION_KEY, IV_LENGTH } from '../../config/env.config.js';


export const encryption = (plainText) => {
    const ivLength = parseInt(IV_LENGTH);
    const iv = crypto.randomBytes(ivLength);
    const encryptionKey = Buffer.from(ENCRYPTION_KEY, 'hex');
    const cipherIv = crypto.createCipheriv('aes-256-cbc', encryptionKey, iv);
    let cipherText = cipherIv.update(plainText, 'utf8', 'hex');
    cipherText += cipherIv.final('hex');
    return `${iv.toString('hex')}::${cipherText}`
}

