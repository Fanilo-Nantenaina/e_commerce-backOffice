
import { object, optional, string, z, type TypeOf } from "zod";

/**
 * @openapi
 * components:
 *  schemas:
 *    CreateUserInput:
 *      type: object
 *      required:
 *        - name
 *        - email
 *        - password
 *        - passwordConfirmation
 *      properties:
 *        name:
 *          type: string
 *        email:
 *          type: string
 *        password:
 *          type: string
 *        passwordConfirmation:
 *          type: string
 *        picture:
 *          type: string
 *          nullable: true
 *          description: Optional profile picture URL
 *        isGoogleAccount:
 *          type: boolean
 *          default: false
 *        isAdmin:
 *          type: boolean
 *          default: false
 *        isMerchant:
 *          type: boolean
 *          default: false
 *    DeleteUserInput:
 *      type: object
 *      required:
 *        - email
 *      properties:
 *        email:
 *          type: string
 */

export const createUserSchema = object({
    body: object({
        name: string()
            .min(1, { message: "Name is required" })
            .min(2, { message: "Name must be at least 2 characters" })
            .max(100, { message: "Name must be at most 100 characters" }),

        email: string()
            .min(1, { message: "Email is required" })
            .email({ message: "Email must be valid" }),

        picture: string().optional(),

        isGoogleAccount: z.boolean().default(false),

        isAdmin: z.boolean().default(false),

        isMerchant: z.boolean().default(false),

        password: string()
            .min(1, { message: "Password is required" })
            .min(6, { message: "Password must be at least 6 characters" })
            .max(100, { message: "Password must be at most 100 characters" }),

        passwordConfirmation: string()
            .min(1, { message: "Password confirmation is required" }),

    })
})
    .refine((data) => data.body.isGoogleAccount === false, {
        message: "Password is required for non-Google accounts",
        path: ["body", "password"]
    })
    .refine((data) => data.body.password === data.body.passwordConfirmation, {
        message: "Passwords do not match",
        path: ["body", "passwordConfirmation"]
    });

export const deleteUserSchema = object({
    body: object({
        email: string()
            .email({ message: "Email must be valid" })
            .optional(),
    }),
});

export const getAllUsersSchema = object({
    query: object({
        page: optional(string().regex(/^\d+$/, { message: "Page must be a positive number" }).transform(Number)),
        limit: optional(string().regex(/^\d+$/, { message: "Limit must be a positive number" }).transform(Number)),
        search: optional(string().min(1, { message: "Search term cannot be empty" })),
        role: optional(string().min(1, { message: "Role cannot be empty" })),
    })
})

export type DeleteUserInput = TypeOf<typeof deleteUserSchema>;
export type GetAllUsersInput = TypeOf<typeof getAllUsersSchema>
export type CreateUserInput = Omit<TypeOf<typeof createUserSchema>, "body.passwordConfirmation">;

