
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
    marketingEmails: { type: Boolean, default: false },
}, { _id: false });

const privacySchema = new mongoose.Schema({
    profileVisibility: {
        type: String,
        enum: ["public", "private"],
        default: "public"
    },
    showEmail: { type: Boolean, default: false },
}, { _id: false });

export { notificationSchema, privacySchema }

