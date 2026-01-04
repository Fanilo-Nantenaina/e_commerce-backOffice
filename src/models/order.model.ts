
import { Schema, Document, model } from 'mongoose';
import type { UserDocument } from './user.model.js';
import type { ProductDocument } from './product.model.js';

interface Address {
    line1?: string;
    line2?: string;
    city?: string;
    postalCode?: string;
    country?: string;
}

interface OrderItem {
    product: ProductDocument["_id"];
    quantity: number;
    subtotal: number;
}

interface OrderInput {
    user: UserDocument["_id"];
    items: OrderItem[];
    total: number;
}

interface OrderDocument extends OrderInput, Document {
    orderNumber: string;
    paymentMethod: string;
    paymentStatus: string;
    status: string;
    stripePaymentIntentId?: string;
    shippingAddress?: Address;
    billingAddress?: Address;
    createdAt: Date;
    updatedAt: Date;
}

const addressSchema = new Schema({
    line1: { type: String },
    line2: { type: String },
    city: { type: String },
    postalCode: { type: String },
    country: { type: String }
}, { _id: false });

const orderItemSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true }
}, { _id: false });

const orderSchema = new Schema<OrderDocument>({
    orderNumber: {
        type: String,
        required: true,
        unique: true,
        default: () => `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        default: ""
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    stripePaymentIntentId: {
        type: String,
        sparse: true
    },
    shippingAddress: addressSchema,
    billingAddress: addressSchema
}, {
    timestamps: true
});

orderSchema.pre('save', async function (next) {
    const order = this as OrderDocument;

    const calculatedTotal = order.items.reduce((sum, item) => sum + item.subtotal, 0);
    if (order.total !== calculatedTotal) {
        return next(new Error('Order total does not match sum of item subtotals'));
    }

    next();
});

const OrderModel = model<OrderDocument>('Order', orderSchema);

export type { OrderInput, OrderDocument, Address, OrderItem }
export default OrderModel

