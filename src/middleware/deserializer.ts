
import type { Request, Response, NextFunction } from "express"
import { verifyJwt } from "../utils/jwt.utils.js";
import { reIssueAccessToken } from "../service/session.service.js";
import lodash from "lodash"

const { get } = lodash

export const deserializeUser = async (req: Request, res: Response, next: NextFunction) => {
    const accessToken = get(req, "cookies.accessToken");
    const refreshToken = get(req, "cookies.refreshToken");

    const { decoded, expired } = verifyJwt(accessToken);

    if (decoded) {
        res.locals.user = decoded;
    }

    if (expired && refreshToken) {
        const newAccessToken = await reIssueAccessToken(refreshToken as string);

        if (newAccessToken) {
            res.cookie("accessToken", newAccessToken, {
                httpOnly: true,
                secure: false,
                sameSite: "strict",
                maxAge: 15 * 60 * 1000
            });

        }

        const result = verifyJwt(newAccessToken as string)
        res.locals.user = result.decoded;
    }

    return next();
}


