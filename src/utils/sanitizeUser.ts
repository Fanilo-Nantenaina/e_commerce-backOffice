
import type { UserDocument } from "../models/user.model.js";
import lodash from "lodash"

const { omit } = lodash

export function sanitizeUser(
    user: UserDocument | Record<string, unknown>,
    fieldsToOmit: string[] = ["password"]
) {
    if (!user) return null;

    const obj = "toObject" in user && typeof user.toObject === "function" ? user.toObject() : user;

    return omit(obj, fieldsToOmit);
}

