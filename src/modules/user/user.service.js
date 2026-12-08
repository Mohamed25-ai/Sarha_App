import { badRequestException } from "../../common/exceptions/error.exception.js";
import { findById, findByIdAndUpdate, updateOne } from "../../common/repository/db.repository.js"
import { UserModel } from "../../models/user.model.js"
import { encryption } from './../../common/security/encryption.security.js';

export const getUserProfile = async ({ data }) => {
    const user = await findById({ model: UserModel, id: data.id });
    return user
}
export const updateUserService = async (inputs, { user }) => {
    const { firstName, lastName, phone } = inputs || {};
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
    const newPhone = phone ? encryption(phone.toString()) : user.phone;
    newData.phone = newPhone;
    const update = await findByIdAndUpdate({
        model: UserModel,
        id: user._id,
        fields: newData,
        options: {
            returnDocument: "after"
        }
    });
    return update
}


export const uploadFileService=async(req)=>{
    // console.log("req",req)
}