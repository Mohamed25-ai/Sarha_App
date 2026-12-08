import crypto from "node:crypto";
import { ENCRYPTION_KEY } from "../../config/env.config.js";

export const decryption =(cipherText) => {
  const [cipherIv, encryptedText] = cipherText.split("::");
  const iv = Buffer.from(cipherIv, "hex");
  const encryptionKey = Buffer.from(ENCRYPTION_KEY, "hex");
  const decipherIv = crypto.createDecipheriv("aes-256-cbc", encryptionKey, iv);
  let plainText = decipherIv.update(encryptedText, "hex", "utf8");
  plainText += decipherIv.final("utf8");
  return plainText;
};
