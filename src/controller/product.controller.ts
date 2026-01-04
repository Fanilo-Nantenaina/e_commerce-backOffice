
import type { Request, Response } from "express";
import type { CreateProductInput, DeleteProductInput, GetAllProductsInput, ReadProductInput, UpdateProductInput } from "../schema/product.schema.js";
import { createProduct, deleteProduct, findAllProducts, findAndUpdateProduct, findProduct } from "../service/product.service.js";
import fs from "fs";
import path from "path";
import { logInfo } from "../utils/logger.js";

const uploadsDir = path.resolve(process.cwd(), "uploads");

async function cleanupFiles(filePaths: string[]) {
    await Promise.all(
        filePaths.map(async (filePath) => {
            try {
                const absolutePath = path.isAbsolute(filePath)
                    ? filePath
                    : path.join(uploadsDir, path.basename(filePath));

                await fs.promises.unlink(absolutePath);
                logInfo(`Successfully deleted file: ${absolutePath}`);
            } catch (error) {
                console.warn(`Failed to delete file ${filePath}:`, error);
            }
        })
    );
}

function getImagePaths(files: Express.Multer.File[]): string[] {
    return files.map((file) => `/uploads/${file.filename}`);
}

export async function createProductHandler(
    req: Request<object, object, CreateProductInput["body"]>,
    res: Response
) {
    let uploadedFiles: Express.Multer.File[] = [];

    try {
        const userId = res.locals.user._id;
        const body = req.body;
        const files = req.files as Express.Multer.File[] | undefined;

        if (!files || files.length === 0) {
            return res.status(400).send({ message: "Au moins une image est requise" });
        }

        uploadedFiles = files;
        logInfo(`Creating product with ${files.length} files`);

        for (const file of files) {
            try {
                await fs.promises.access(file.path, fs.constants.F_OK);
                logInfo(`File accessible: ${file.path}`);
            } catch (error) {
                logInfo(`Error: File not accessible ${file.path}: ${error instanceof Error ? error.message : String(error)}`);
                await cleanupFiles(files.map(f => f.path));
                return res.status(500).send({
                    message: `Error: File not accessible ${file.path}`
                });
            }
        }

        const imagePaths = getImagePaths(files);
        logInfo(`Generated image paths: ${imagePaths.join(', ')}`);

        const product = await createProduct({
            ...body,
            user: userId,
            images: imagePaths,
        });

        logInfo(`Product created successfully: ${product._id}`);
        return res.status(201).send(product);
    } catch (error) {
        logInfo(`Error creating product: ${error instanceof Error ? error.message : String(error)}`);

        if (uploadedFiles.length > 0) {
            await cleanupFiles(uploadedFiles.map(file => file.path));
        }

        return res.status(500).send({
            message: `Failed to create product: ${error instanceof Error ? error.message : String(error)}`,
        });
    }
}

export async function updateProductHandler(
    req: Request<UpdateProductInput["params"], object, UpdateProductInput["body"]>,
    res: Response
) {
    let uploadedFiles: Express.Multer.File[] = [];

    try {
        const userId = res.locals.user._id;
        const productId = req.params.productId;
        const update = req.body;
        const files = req.files as Express.Multer.File[] | undefined;

        const product = await findProduct({ _id: productId });

        if (!product) {
            if (files && Array.isArray(files)) {
                await cleanupFiles(files.map(file => file.path));
            }
            return res.status(404).send({ error: "Product not found" });
        }

        logInfo(`Product User ID is ${JSON.stringify(product?.user?.toString())} and current user is ${userId}`)

        if (product?.user?.toString() !== userId) {
            if (files && Array.isArray(files)) {
                await cleanupFiles(files.map(file => file.path));
            }
            return res.status(403).send({
                error: "Forbidden : You don't have permission to access this resource"
            });
        }


        const updateData = { ...update, updatedAt: new Date() };

        if (files && Array.isArray(files) && files.length > 0) {
            uploadedFiles = files;
            const newImagePaths = getImagePaths(files);

            const existingImages = Array.isArray(update.existingImages)
                ? update.existingImages
                : [];

            updateData.images = [...existingImages, ...newImagePaths];

            const oldImagePaths = product.images || [];
            const imagesToDelete = oldImagePaths.filter(oldPath =>
                !existingImages.includes(oldPath)
            );

            if (imagesToDelete.length > 0) {
                const oldFullPaths = imagesToDelete.map(imagePath => {
                    const filename = imagePath.replace('/uploads/', '');
                    return path.join(uploadsDir, filename);
                });
                await cleanupFiles(oldFullPaths);
            }

        } else if (update.existingImages !== undefined) {
            const existingImages = Array.isArray(update.existingImages) ? update.existingImages : [];

            updateData.images = existingImages;

            const oldImagePaths = product.images || [];
            const imagesToDelete = oldImagePaths.filter(oldPath =>
                !existingImages.includes(oldPath)
            );

            if (imagesToDelete.length > 0) {
                const oldFullPaths = imagesToDelete.map(imagePath => {
                    const filename = imagePath.replace('/uploads/', '');
                    return path.join(uploadsDir, filename);
                });
                await cleanupFiles(oldFullPaths);
            }
        }

        delete updateData.existingImages;

        const updatedProduct = await findAndUpdateProduct(
            { _id: productId },
            updateData,
            { new: true }
        );

        return res.status(200).send(updatedProduct);

    } catch (error) {
        if (uploadedFiles.length > 0) {
            await cleanupFiles(uploadedFiles.map(file => file.path));
        }

        return res.status(500).send({
            message: `Failed to update product: ${error instanceof Error ? error.message : String(error)}`,
        });
    }
}

export async function getProductHandler(req: Request<ReadProductInput["params"]>, res: Response) {
    const productId = req.params.productId;

    const product = await findProduct({ _id: productId });
    if (!product) {
        return res.status(404).send({ error: "Product not found" });
    }

    return res.status(200).send(product);
}

export async function getAllProductsHandler(
    req: Request<object, object, object, GetAllProductsInput["query"]>,
    res: Response
) {
    const { page = 1, limit = 10, search, category } = req.query;

    const filters: Record<string, unknown> = {};

    if (search) {
        filters.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ];
    }

    if (category) {
        filters.category = category;
    }

    const options = {
        page: Number(page),
        limit: Number(limit),
        sort: { createdAt: -1 }
    };

    const result = await findAllProducts(filters, { ...options, sort: { createdAt: -1 as const } });

    return res.status(200).send({
        products: result.products,
        totalProducts: result.totalProducts,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage
    });
}

export async function deleteProductHandler(req: Request<DeleteProductInput["params"]>, res: Response) {
    const userId = res.locals.user._id;
    const productId = req.params.productId;

    const product = await findProduct({ _id: productId });
    if (!product) {
        return res.status(404).send({ error: "Product not found" });
    }

    if (product?.user?.toString() !== userId) {
        return res.status(403).send({
            error: "Forbidden: You don't have permission to access this resource"
        });
    }

    await deleteProduct({ _id: productId });

    if (product.images && product.images.length > 0) {
        const imagePaths = product.images.map(imagePath => {
            const filename = imagePath.replace('/uploads/', '');
            return path.join(uploadsDir, filename);
        });
        await cleanupFiles(imagePaths);
    }

    return res.status(204).send();
}

