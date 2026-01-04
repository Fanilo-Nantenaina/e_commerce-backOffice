
import { Document, model, Schema, Types } from "mongoose"
import bcrypt from "bcrypt"
import config from "config"
import { notificationSchema, privacySchema } from "./userPreferences.model.js"
import type { CartItem } from "../@types/cart.type.js"

interface UserPreferences {
    notifications: {
        emailNotifications: boolean
        pushNotifications: boolean
        marketingEmails: boolean
    }
    privacy: {
        profileVisibility: "public" | "private"
        showEmail: boolean
        showLastSeen: boolean
    }
}

interface UserInput {
    email: string
    name: string
    picture?: string | undefined
    password?: string
    isGoogleAccount: boolean
    isAdmin: boolean
    isMerchant: boolean
    preferences?: UserPreferences
    favorites?: Types.ObjectId[]
    cart?: CartItem[]
}

interface UserDocument extends UserInput, Document {
    createdAt: Date
    updatedAt: Date
    comparePassword(candidatePassword: string): Promise<boolean>
}

const userSchema = new Schema<UserDocument>(
    {
        email: {
            type: String,
            required: true,
            unique: true
        },
        name: {
            type: String,
            required: true
        },
        password: {
            type: String
        },
        picture: {
            type: String
        },
        isGoogleAccount: {
            type: Boolean,
            required: true,
            default: false
        },
        isAdmin: {
            type: Boolean,
            required: true,
            default: false
        },
        isMerchant: {
            type: Boolean,
            required: false,
            default: false
        },
        preferences: {
            notifications: { type: notificationSchema, default: () => ({}) },
            privacy: { type: privacySchema, default: () => ({}) }
        },
        favorites: [
            {
                type: Schema.Types.ObjectId,
                ref: "Product"
            }
        ],
        cart: [
            {
                product: {
                    type: Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },
                quantity: {
                    type: Number,
                    default: 1,
                    min: 1
                }
            }
        ]
    },
    {
        timestamps: true
    }
)


userSchema.pre("save", async function (next) {
    const user = this as UserDocument
    if (!user.isModified("password")) return next()
    const salt = await bcrypt.genSalt(config.get<number>("server.saltWorkFactor"))
    const hash = await bcrypt.hash(user.password!, salt)
    user.password = hash
    return next()
})

userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
    const user = this as UserDocument
    return await bcrypt.compare(candidatePassword, user.password!)
}

const UserModel = model<UserDocument>("User", userSchema)

export type { UserInput, UserDocument, CartItem }
export default UserModel

