import bcrypt from "bcrypt";
import { SALT_ROUNDS_NUMBER } from "../../config/env.config.js";

export const hash = async (
  plainText,
  saltNumber = SALT_ROUNDS_NUMBER,
  minor = "b",
) => {
  saltNumber = parseInt(saltNumber, 10);
  const signature = await bcrypt.genSalt(saltNumber, minor);
  const cipherText = await bcrypt.hash(plainText, signature);
  return cipherText;
};


export const compareHash=async(plainText,cipherText)=>{
    return await bcrypt.compare(plainText,cipherText);
}
