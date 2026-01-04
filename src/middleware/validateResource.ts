
import type { Request, Response, NextFunction } from "express"
import type { ZodObject } from "zod"

const validateResource = (schema: ZodObject) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            schema.parse({
                body: req.body,
                query: req.query,
                params: req.params
            })
            next();
        } catch (error: unknown) {
            return res.status(400).send(error instanceof Error ? error.message : String(error))
        }
    };
};

export default validateResource

