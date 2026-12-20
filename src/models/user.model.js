import mongoose from "mongoose";
import { GENDER_ENUM, ROLE_ENUM } from "../common/enum/user.enum.js";
import { decryption } from './../common/security/decryption.security.js';


export const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        minlength: [2, 'Must be at least 2, got {VALUE}'],
        maxlength: [20, 'Must be less than 20'],
    },
    lastName: {
        type: String,
        required: true,
        minlength: [2, 'Must be at least 2, got {VALUE}'],
        maxlength: [20, 'Must be less than 20'],
    },
    email: {
        type: String,
        unique: true,
        required: true,
    },
    password: {
        type: String,
        required: true
    },
    phone: {
        type: String,
    },
    gender: {
        type: Number,
        enum: Object.values(GENDER_ENUM),
        default: GENDER_ENUM.MALE
    },
    role: {
        type: Number,
        enum: Object.values(ROLE_ENUM),
        default: ROLE_ENUM.USER
    },
    confirmEmail: Boolean,
    image: String,
    coverImage: {
        type: [String],
    },
    dob: Date,
    isBlocked: Date,
    changeCredentialsTime: Date
}, {
    strict: true,
    validateBeforeSave: true,
    strictQuery: true,
    optimisticConcurrency: true,
    timestamps: true,
    toObject: {
        virtuals: true
    },
    toJSON: {
        virtuals: true,
        transform(doc, ret) {
            delete ret.password
            delete ret.isBlocked
            delete ret.__v
            delete ret.confirmEmail
            delete ret.changeCredentialsTime
            delete ret.gender
            delete ret.phone
            delete ret.createdAt
            delete ret.updatedAt
            delete ret.role
            delete ret?.image
            return ret
        }
    }
});
userSchema.virtual('userName').get(function () {
    return this.firstName + " " + this.lastName;
});
userSchema.virtual('_gender').get(function () {
    return this.gender === 0 ? "male" : "female";
});
userSchema.virtual('_role').get(function () {
    return this.role === 1 ? "admin" : "user";
});
userSchema.virtual('_phone').get(function () {
    return decryption(this.phone);
});
export const UserModel = mongoose.models.User || mongoose.model("User", userSchema);