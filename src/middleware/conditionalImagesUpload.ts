
import type { Request, Response, NextFunction } from "express";
import { upload } from "./upload.js";

export const conditionalUploadForUpdate = (req: Request, res: Response, next: NextFunction) => {
    const contentType = req.headers['content-type'] || '';
    const method = req.method.toUpperCase();

    if (contentType.includes('multipart/form-data') && ['PUT', 'PATCH', 'POST'].includes(method)) {
        upload.array("images")(req, res, next);
    } else {
        next();
    }
};

