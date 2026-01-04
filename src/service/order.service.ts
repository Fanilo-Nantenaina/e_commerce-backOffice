
import OrderModel, { type OrderDocument, type OrderInput } from '../models/order.model.js';
import ProductModel from '../models/product.model.js';
import type { FilterQuery, QueryOptions } from "mongoose";

export async function createOrder(input: OrderInput & { user: string }) {
    try {
        for (const item of input.items) {
            const product = await ProductModel.findById(item.product);
            if (!product) {
                throw new Error(`Produit non trouvÃ©: ${item.product}`);
            }
            if (product.stockQuantity < item.quantity) {
                throw new Error(`Stock insuffisant pour ${product.title}. Stock disponible: ${product.stockQuantity}`);
            }
        }

        const order = await OrderModel.create(input);

        for (const item of input.items) {
            await ProductModel.findByIdAndUpdate(
                item.product,
                { $inc: { stockQuantity: -item.quantity } }
            );
        }

        return order;
    } catch (error) {
        throw new Error(`Ã‰chec de crÃ©ation de commande : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function findOrder(
    query: FilterQuery<OrderDocument>,
    options: QueryOptions = { lean: true }
) {
    try {
        const order = await OrderModel
            .findOne(query, {}, options)
            .populate('user', 'name email')
            .populate('items.product', 'title images category');
        return order;
    } catch (error) {
        throw new Error(`Ã‰chec de rÃ©cupÃ©ration de commande : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function findAllOrders(
    query: FilterQuery<OrderDocument>,
    options: { page: number; limit: number; sort?: Record<string, 1 | -1> } = { page: 1, limit: 10 }
) {
    const { page, limit, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    try {
        const orders = await OrderModel
            .find(query)
            .populate('user', 'name email')
            .populate('items.product', 'title images category')
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean();

        const totalOrders = await OrderModel.countDocuments(query);
        const totalPages = Math.ceil(totalOrders / limit);

        return {
            orders,
            totalOrders,
            totalPages,
            currentPage: page,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        };
    } catch (error) {
        throw new Error(`Ã‰chec de rÃ©cupÃ©ration des commandes : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function updateOrderStatus(orderId: string, status: string) {
    try {
        const order = await OrderModel.findByIdAndUpdate(
            orderId,
            { status, updatedAt: new Date() },
            { new: true }
        );
        return order;
    } catch (error) {
        throw new Error(`Ã‰chec de mise Ã  jour du statut : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function getProductSalesStats(productId: string) {
    try {
        const salesData = await OrderModel.aggregate([
            {
                $match: {
                    status: { $in: ['confirmed', 'processing', 'shipped', 'delivered'] }
                }
            },
            { $unwind: '$items' },
            {
                $match: {
                    'items.product': productId
                }
            },
            {
                $group: {
                    _id: '$items.product',
                    totalSales: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: '$items.subtotal' },
                    orderCount: { $sum: 1 },
                    lastSaleDate: { $max: '$createdAt' }
                }
            },
            {
                $addFields: {
                    averageOrderValue: { $divide: ['$totalRevenue', '$orderCount'] }
                }
            }
        ]);

        return salesData[0] || {
            totalSales: 0,
            totalRevenue: 0,
            orderCount: 0,
            averageOrderValue: 0,
            lastSaleDate: null
        };
    } catch (error) {
        throw new Error(`Ã‰chec de rÃ©cupÃ©ration des stats : ${error instanceof Error ? error.message : String(error)}`);
    }
}

