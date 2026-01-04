
import { model, Schema } from "mongoose"
import type { UserDocument } from "./user.model.js"

interface SessionDocument extends Document {
    user: UserDocument["_id"]
    valid: boolean
    userAgent: string
    createdAt: Date
    updatedAt: Date
}

const sessionSchema = new Schema<SessionDocument>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            userAgent: {
                type: String,
            }
        },
        valid: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
)

const SessionModel = model("Session", sessionSchema)

export type { SessionDocument }
export default SessionModel

