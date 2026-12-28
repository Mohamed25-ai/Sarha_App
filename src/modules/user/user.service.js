import { badRequestException } from "../../common/exceptions/error.exception.js";
import { findById, findByIdAndUpdate, updateOne } from "../../common/repository/db.repository.js"
import { cleanupUploadedFiles, mergeHostToPath } from "../../common/utils/files.helper.js";
import { UserModel } from "../../models/user.model.js"
import { encryption } from './../../common/security/encryption.security.js';

export const getUserProfile = async ({ data, protocol, host }) => {
    const user = await findById({ model: UserModel, id: data.id });
    return {
        ...user.toJSON(),
        ...(user.image &&{profileImage: mergeHostToPath(protocol, host, [user.image])})
    }
}
export const updateUserService = async ({ data, user, profileImagePath, host, protocol }) => {
    const { firstName, lastName, phone } = data || {};
    if (!firstName && !lastName && !phone) {
        throw badRequestException({ message: "You must send at least one field to update" });
    }
    const currentUser = await findById({ model: UserModel, id: user._id });
    if (!currentUser) {
        throw badRequestException({ message: "User not found" });
    }
    let newData = {}
    newData.firstName = firstName ?? user.firstName;
    newData.lastName = lastName ?? user.lastName;
    const newPhone = phone ? encryption(phone?.toString()) : user.phone;
    newData.phone = newPhone;
    if (profileImagePath) {
        newData.image = profileImagePath
        await cleanupUploadedFiles([currentUser.image])
    }
    const update = await findByIdAndUpdate({
        model: UserModel,
        id: user._id,
        fields: newData,
        options: {
            returnDocument: "after"
        }
    });
    return {
        ...update.toJSON(),
        ...(profileImagePath && { image: mergeHostToPath(protocol, host, [profileImagePath]) })
    }
}
