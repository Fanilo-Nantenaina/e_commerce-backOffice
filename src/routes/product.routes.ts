
import { Router } from "express";
import { createProductHandler, deleteProductHandler, getAllProductsHandler, getProductHandler, updateProductHandler } from "../controller/product.controller.js";
import { createProductSchema, deleteProductSchema, getAllProductsSchema, getProductSchema, updateProductSchema } from "../schema/product.schema.js";
import { requireUser } from "../middleware/requires.js";
import { upload } from "../middleware/upload.js";
import { conditionalUploadForUpdate } from "../middleware/conditionalImagesUpload.js";
import { debugMultipartFields } from "../middleware/multipartDebugs.js";
import { parseFormDataNumbers } from "../middleware/parseFormData.js";
import validateResource from "../middleware/validateResource.js";

const router = Router();

/**
 * @openapi
 * '/api/products':
 *  post:
 *     tags:
 *     - Products
 *     summary: Create a product
 *     parameters:
 *       - name: accessToken
 *         in: cookie
 *         description: Access token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *       - name: refreshToken
 *         in: cookie
 *         description: Refresh token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *        application/json:
 *           schema:
 *              $ref: '#/components/schemas/CreateProductInput'
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.post("/", [requireUser, debugMultipartFields, upload.array("images"), parseFormDataNumbers, validateResource(createProductSchema)], createProductHandler);

/**
 * @openapi
 * '/api/products/{productId}':
 *  put:
 *     tags:
 *     - Products
 *     summary: Update a product
 *     parameters:
 *       - name: productId
 *         in: path
 *         description: The ID of the product to update
 *         required: true
 *         schema:
 *           type: string
 *       - name: accessToken
 *         in: cookie
 *         description: Access token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *       - name: refreshToken
 *         in: cookie
 *         description: Refresh token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *        application/json:
 *           schema:
 *              $ref: '#/components/schemas/UpdateProductInput'
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.put("/:productId", [requireUser, conditionalUploadForUpdate, parseFormDataNumbers, validateResource(updateProductSchema)], updateProductHandler);

/**
 * @openapi
 * '/api/products/{productId}':
 *  get:
 *     tags:
 *     - Products
 *     summary: Get a product
 *     parameters:
 *       - name: productId
 *         in: path
 *         description: The ID of the product to update
 *         required: true
 *         schema:
 *           type: string
 *       - name: accessToken
 *         in: cookie
 *         description: Access token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *       - name: refreshToken
 *         in: cookie
 *         description: Refresh token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *        application/json:
 *           schema:
 *              $ref: '#/components/schemas/GetProductInput'
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.get("/:productId", [requireUser, validateResource(getProductSchema)], getProductHandler);

/**
 * @openapi
 * '/api/products':
 *  get:
 *     tags:
 *     - Products
 *     summary: Get all products
 *     parameters:
 *       - name: page
 *         in: query
 *         description: Page number for pagination
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         description: Number of products per page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *       - name: search
 *         in: query
 *         description: Search term for product title or description
 *         required: false
 *         schema:
 *           type: string
 *       - name: category
 *         in: query
 *         description: Filter by product category
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 */
router.get("/", validateResource(getAllProductsSchema), getAllProductsHandler);

/**
 * @openapi
 * '/api/products/{productId}':
 *  delete:
 *     tags:
 *     - Products
 *     summary: Delete a product
 *     parameters:
 *       - name: productId
 *         in: path
 *         description: The ID of the product to update
 *         required: true
 *         schema:
 *           type: string
 *       - name: accessToken
 *         in: cookie
 *         description: Access token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *       - name: refreshToken
 *         in: cookie
 *         description: Refresh token cookie for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *      required: true
 *      content:
 *        application/json:
 *           schema:
 *              $ref: '#/components/schemas/DeleteProductInput'
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Product not found
 *       409:
 *         description: Conflict
 */
router.delete("/:productId", [requireUser, validateResource(deleteProductSchema)], deleteProductHandler);

export default router;

