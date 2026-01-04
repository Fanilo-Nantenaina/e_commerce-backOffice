
import type { FilterQuery, UpdateQuery } from "mongoose";
import SessionModel from "../models/session.model.js"
import type { SessionDocument } from "../models/session.model.js"
import { signJwt, verifyJwt } from "../utils/jwt.utils.js";
import lodash from "lodash";
import { findUser } from "./user.service.js";
import config from "config";
import { logError } from "../utils/logger.js";

const { get } = lodash;

export async function createSession(user: string, userAgent: string) {
    const session = await SessionModel.create({ user, userAgent })
    return session.toJSON()
}

export async function findSessions(query: FilterQuery<SessionDocument>) {
    return await SessionModel.find(query).lean();
}

export async function updateSession(query: FilterQuery<SessionDocument>, update: UpdateQuery<SessionDocument>) {
    return await SessionModel.updateOne(query, update);
}

export async function reIssueAccessToken(refreshToken: string) {
    const { decoded } = verifyJwt(refreshToken);

    if (!decoded || !get(decoded, "session")) {
        logError(`Failed to decode JWT`);
        return false;
    }

    const session = await SessionModel.findById(get(decoded, "session"));

    if (!session || !session.valid) {
        logError(`Invalid Session`);
        return false;
    }

    const user = await findUser({ _id: session.user });

    if (!user) {
        logError(`Failed to retrieve the specified user for the given token`);
        return false;
    }

    const newAccessToken = signJwt(
        { ...user, session: session._id },
        { expiresIn: config.get("JWT.accessTokenTtl") }
    );

    return newAccessToken;
}

