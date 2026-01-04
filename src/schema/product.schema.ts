
import { object, string, type TypeOf, optional, z } from "zod";

const basePayload = {
    title: string().min(1, { message: "Title is required" }),
    description: string()
        .min(1, { message: "Description is required" })
        .min(20, { message: "Description must contain at least 20 characters" }),
    price: z.union([
        z.number(),
        z.string().transform((val, ctx) => {
            const parsed = parseFloat(val);
            if (isNaN(parsed)) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Price must be a valid number",
                });
                return z.NEVER;
            }
            return parsed;
        })
    ]).refine((val) => val >= 0, { message: "Price must be positive" }),

    stockQuantity: z.union([
        z.number(),
        z.string().transform((val, ctx) => {
            const parsed = parseInt(val, 10);
            if (isNaN(parsed)) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Stock's quantity must be a valid odd number",
                });
                return z.NEVER;
            }
            return parsed;
        })
    ]).refine((val) => val >= 0, { message: "Stock's quantity must be positive" }),

    category: string().min(2, { message: "Category is required" }),
};

const createPayload = {
    body: object({
        ...basePayload,
        images: optional(z.array(z.string()).min(1, { message: "Unless given, at least one image is required" })),
    }),
};

const updatePayload = {
    body: object({
        ...Object.fromEntries(
            Object.entries(basePayload).map(([key, schema]) => [key, optional(schema)])
        ),
        existingImages: optional(
            z.union([
                z.array(z.string()),
                z.string().transform(val => [val])
            ])
        ),
        images: optional(z.array(z.string())),
    }),
};

const params = {
    params: object({
        productId: string().min(1, { message: "Product ID is required" }),
    }),
};

const queryParams = {
    query: object({
        page: optional(
            string()
                .regex(/^\d+$/, { message: "Page must be a positive number" })
                .transform(Number)
        ),
        limit: optional(
            string()
                .regex(/^\d+$/, { message: "Limit must be a positive number" })
                .transform(Number)
        ),
        search: optional(string().min(1, { message: "Search term shouldn't/couldn't be empty" })),
        category: optional(string().min(1, { message: "Category shouldn't/couldn't be empty" })),
    }),
};

/**
 * @openapi
 * components:
 *  schemas:
 *    CreateProductInput:
 *      type: object
 *      required:
 *        - title
 *        - description
 *        - price
 *        - category
 *        - stockQuantity
 *      properties:
 *        title:
 *          type: string
 *        description:
 *          type: string
 *          minLength: 20
 *        price:
 *          type: number
 *          minimum: 0
 *        category:
 *          type: string
 *        stockQuantity:
 *          type: number
 *          minimum: 0
 *        images:
 *          type: array
 *          items:
 *            type: string
 *          description: "Chemins d'images (gÃ©nÃ©rÃ©s par le serveur)"
 *
 *    UpdateProductInput:
 *      type: object
 *      properties:
 *        body:
 *          type: object
 *          properties:
 *            title:
 *              type: string
 *              description: "Titre du produit (optionnel)"
 *            description:
 *              type: string
 *              minLength: 20
 *              description: "Description du produit (optionnel)"
 *            price:
 *              type: number
 *              minimum: 0
 *              description: "Prix du produit (optionnel)"
 *            category:
 *              type: string
 *              description: "CatÃ©gorie du produit (optionnel)"
 *            stockQuantity:
 *              type: number
 *              minimum: 0
 *              description: "QuantitÃ© en stock (optionnel)"
 *            existingImages:
 *              type: array
 *              items:
 *                type: string
 *              description: "Chemins des images existantes Ã  conserver"
 *            images:
 *              type: array
 *              items:
 *                type: string
 *              description: "Chemins des nouvelles images uploadÃ©es (gÃ©nÃ©rÃ©s par multer)"
 *        params:
 *          type: object
 *          required:
 *            - productId
 *          properties:
 *            productId:
 *              type: string
 *
 *    DeleteProductInput:
 *      type: object
 *      properties:
 *        params:
 *          type: object
 *          required:
 *            - productId
 *          properties:
 *            productId:
 *              type: string
 *
 *    GetProductInput:
 *      type: object
 *      properties:
 *        params:
 *          type: object
 *          required:
 *            - productId
 *          properties:
 *            productId:
 *              type: string
 *
 *    GetAllProductsInput:
 *      type: object
 *      properties:
 *        query:
 *          type: object
 *          properties:
 *            page:
 *              type: integer
 *              minimum: 1
 *              default: 1
 *              example: 1
 *              description: "NumÃ©ro de page pour la pagination"
 *            limit:
 *              type: integer
 *              minimum: 1
 *              maximum: 100
 *              default: 10
 *              example: 10
 *              description: "Nombre de produits par page"
 *            search:
 *              type: string
 *              example: "Samsung Galaxy"
 *              description: "Terme de recherche pour le titre ou la description du produit"
 *            category:
 *              type: string
 *              example: "smartphones"
 *              description: "Filtrer les produits par catÃ©gorie"
 */

export const createProductSchema = object({
    ...createPayload,
});

export const updateProductSchema = object({
    ...updatePayload,
    ...params,
});

export const deleteProductSchema = object({
    ...params,
});

export const getProductSchema = object({
    ...params,
});

export const getAllProductsSchema = object({
    ...queryParams,
});

export type CreateProductInput = TypeOf<typeof createProductSchema>;
export type UpdateProductInput = TypeOf<typeof updateProductSchema>;
export type DeleteProductInput = TypeOf<typeof deleteProductSchema>;
export type ReadProductInput = TypeOf<typeof getProductSchema>;
export type GetAllProductsInput = TypeOf<typeof getAllProductsSchema>;

