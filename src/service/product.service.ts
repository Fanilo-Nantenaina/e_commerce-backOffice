
import type { ProductDocument, ProductInput } from "../models/product.model.js";
import ProductModel from "../models/product.model.js";
import type { FilterQuery, QueryOptions, UpdateQuery } from "mongoose";
import { databaseResponseTimeHistogram } from "../utils/metrics.js";

export async function createProduct(input: ProductInput) {
    const metricsLabels = {
        operation: "createProduct",
    }
    const timer = databaseResponseTimeHistogram.startTimer()
    try {
        const product = await ProductModel.create(input);
        timer({ ...metricsLabels, success: "1" })
        return product
    } catch (error) {
        timer({ ...metricsLabels, success: "0" })
        throw new Error(`Faileeeeeddddddddd to create product : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function findProduct(
    query: FilterQuery<ProductDocument>,
    options: QueryOptions = { lean: true }
) {
    const metricsLabels = {
        operation: "findProduct",
    }
    const timer = databaseResponseTimeHistogram.startTimer()
    try {
        const product = await ProductModel
            .findOne(query, {}, options)
        timer({ ...metricsLabels, success: "1" })
        return product
    } catch (error) {
        timer({ ...metricsLabels, success: "0" })
        throw new Error(`Failed to get product : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function findAllProducts(
    query: FilterQuery<ProductDocument>,
    options: { page: number; limit: number; sort?: Record<string, 1 | -1> } = { page: 1, limit: 10 }
) {
    const { page, limit, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    try {
        const products = await ProductModel
            .find(query)
            .populate('user', 'name email picture')
            .populate({
                path: 'reviews',
                populate: {
                    path: 'user',
                    select: 'name email picture'
                }
            })
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean();

        const totalProducts = await ProductModel.countDocuments(query);
        const totalPages = Math.ceil(totalProducts / limit);

        return {
            products,
            totalProducts,
            totalPages,
            currentPage: page,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        };
    } catch (error) {
        throw new Error(`Failed to get products : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function findAndUpdateProduct(
    query: FilterQuery<ProductDocument>,
    update: UpdateQuery<ProductDocument>,
    options: QueryOptions = { new: true }
) {
    const metricsLabels = {
        operation: "findAndUpdateProduct",
    }
    const timer = databaseResponseTimeHistogram.startTimer()
    try {
        const product = await ProductModel.findOneAndUpdate(query, update, options);
        timer({ ...metricsLabels, success: "1" })
        return product
    } catch (error) {
        timer({ ...metricsLabels, success: "0" })
        throw new Error(`Failed to update product : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function deleteProduct(
    query: FilterQuery<ProductDocument>
) {
    return ProductModel.deleteOne(query);
}

