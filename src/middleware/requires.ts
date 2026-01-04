
import type { NextFunction, Request, Response } from "express";
import { logError } from "../utils/logger.js";

export const requireUser = (req: Request, res: Response, next: NextFunction) => {
    const user = res.locals.user;

    if (!user) {
        logError("Attempt with unauthorized access");
        return res.status(401).send("You must be logged in to access this resource");
    }
    return next();
}


