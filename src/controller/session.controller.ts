
import type { CookieOptions, Request, Response } from "express";
import { findAndUpdateUser, getGoogleOAuthTokens, getGoogleUser, validatePassword } from "../service/user.service.js";
import { createSession, findSessions, updateSession } from "../service/session.service.js";
import config from "config";
import { signJwt } from "../utils/jwt.utils.js";
import { logError } from "../utils/logger.js";
import { GoogleAccountError, InvalidCredentialsError } from "../utils/error_handlers.js";

const accessTokenCookieOptions: CookieOptions = {
    httpOnly: true,
    //secure: Boolean(config.get<string>("devStatus.NODE_ENV") === 'production'),
    secure: true,
    sameSite: "none",
    path: '/',
    maxAge: 15 * 60 * 1000 // 15 minutes
};

const refreshTokenCookieOptions = {
    ...accessTokenCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export async function createUserSessionHandler(req: Request, res: Response) {
    try {
        const user = await validatePassword(req.body);

        const session = await createSession((user as { _id: string })._id.toString(), req.get("user-agent") || "");

        const accessToken = signJwt(
            { ...user, session: session._id },
            { expiresIn: config.get("JWT.accessTokenTtl") }
        );

        const refreshToken = signJwt(
            { ...user, session: session._id },
            { expiresIn: config.get("JWT.refreshTokenTtl") }
        );

        res.cookie("accessToken", accessToken, accessTokenCookieOptions);
        res.cookie("refreshToken", refreshToken, refreshTokenCookieOptions);

        return res.sendStatus(204);
    } catch (error) {
        console.error(error);
        logError(`Failed to create session : ${error}`);

        if (error instanceof InvalidCredentialsError) {
            return res.status(401).json({
                error: error.message,
                code: error.code,
                type: 'AUTHENTICATION_ERROR',
                details: error.code === 'EMAIL_NOT_FOUND'
                    ? 'The provided email address was not found in our system'
                    : 'The provided password is incorrect'
            });
        }

        if (error instanceof GoogleAccountError) {
            return res.status(400).json({
                error: error.message,
                code: error.code,
                type: 'GOOGLE_ACCOUNT_ERROR'
            });
        }

        return res.status(500).json({
            error: 'Internal server error',
            code: 'INTERNAL_ERROR',
            type: 'SERVER_ERROR',
            details: error instanceof Error ? error.message : String(error)
        });
    }
}

export async function getUserSessionHandler(req: Request, res: Response) {
    try {
        const userId = res.locals.user.userId || res.locals.user._id;

        if (!userId) {
            return res.status(401).send({ error: 'User ID not found in token' });
        }

        const sessions = await findSessions({ user: userId, valid: true });
        return res.send({ sessions });
    } catch (error) {
        logError(`Failed to get sessions : ${error}`);
        return res.status(500).send({ error: 'Failed to retrieve sessions' });
    }
}

export async function deleteSessionHandler(req: Request, res: Response) {
    try {
        const sessionId = res.locals.user.sessionId || res.locals.user.session;

        if (!sessionId) {
            return res.status(401).send({ error: 'Session ID not found in token' });
        }

        await updateSession({ _id: sessionId }, { valid: false });

        res.cookie("accessToken", "", {
            ...accessTokenCookieOptions,
            maxAge: 0
        });

        res.cookie("refreshToken", "", {
            ...refreshTokenCookieOptions,
            maxAge: 0
        });

        return res.sendStatus(204);
    } catch (error) {
        logError(`Failed to delete session : ${error}`);
        return res.status(500).send({ error: 'Failed to delete session' });
    }
}

export const googleOAuthHandler = async (req: Request, res: Response) => {
    try {
        const code = req.query.code as string;
        const error = req.query.error as string;

        if (error) return res.status(400).redirect(`${config.get<string>("frontend.origin")}?error=${error}`);

        if (!code) return res.status(400).redirect(`${config.get<string>("frontend.origin")}?error=missing_code`);

        const clientId = config.get<string>("GOOGLE_CREDENTIALS.CLIENT_ID");
        const redirectUri = config.get<string>("GOOGLE_CREDENTIALS.REDIRECT_URI_LOGIN");

        if (!clientId || !redirectUri) return res.status(500).redirect(`${config.get<string>("frontend.origin")}?error=config_missing`);

        const { id_token, access_token } = await getGoogleOAuthTokens({ code });

        const googleUser = await getGoogleUser({ id_token, access_token });

        if (!googleUser) {
            return res.status(400).redirect(`${config.get<string>("frontend.origin")}?error=user_info_failed`);
        }

        if (!googleUser.verified_email) {
            return res.status(403).redirect(`${config.get<string>("frontend.origin")}?error=email_not_verified`);
        }

        const user = await findAndUpdateUser(
            { email: googleUser.email },
            {
                email: googleUser.email,
                name: googleUser.name,
                picture: googleUser.picture
            },
            {
                upsert: true,
                new: true
            }
        );

        const userId = (user as { _id: string })?._id || (user as { id: string })?.id;
        if (!userId) {
            throw new Error('User creation failed - no ID found');
        }

        const session = await createSession(
            userId.toString(),
            req.get("user-agent") || ""
        );

        const accessToken = signJwt(
            { ...user, session: session._id },
            { expiresIn: config.get("JWT.accessTokenTtl") }
        );

        const refreshToken = signJwt(
            { ...user, session: session._id },
            { expiresIn: config.get("JWT.refreshTokenTtl") }
        );

        res.cookie("accessToken", accessToken, accessTokenCookieOptions);
        res.cookie("refreshToken", refreshToken, refreshTokenCookieOptions);

        return res.redirect(config.get<string>("frontend.origin"));

    } catch (error) {
        logError(`Failed to handle Google OAuth: ${error}`);
        return res.status(500).redirect(`${config.get<string>("frontend.origin")}?error=oauth_failed`);
    }
};


