
import { object, string } from "zod";

/**
 * @openapi
 * components:
 *  schemas:
 *    CreateSessionInput:
 *      type: object
 *      required:
 *        - email
 *        - password
 *      properties:
 *        email:
 *          type: string
 *        password:
 *          type: string
 */

export const createSessionSchema = object({
    body: object({
        email: string()
            .min(1, { message: "Email is required" })
            .email({ message: "Email must be valid" }),
        password: string()
            .min(1, { message: "Password is required" })
            .min(6, { message: "Password must be at least 6 characters" })
            .max(100, { message: "Password must be at most 100 characters" }),
    }),
});

