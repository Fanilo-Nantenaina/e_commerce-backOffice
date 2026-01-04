
import type { Request, Response, NextFunction } from "express";

export const debugMultipartFields = (req: Request, res: Response, next: NextFunction) => {

    if (req.headers['content-type']?.includes('multipart/form-data')) {

        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            const fieldMatches = body.match(/name="([^"]+)"/g);
            if (fieldMatches) {
                //logInfo(`Champs dÃ©tectÃ©s : ${fieldMatches.join(', ')}`);
            }
        });
    }

    next();
};

