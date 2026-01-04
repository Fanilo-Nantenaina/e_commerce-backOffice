
import { Schema, Document, model } from 'mongoose';
import type { UserDocument } from './user.model.js';
import type { OrderDocument } from './order.model.js';

interface InvoiceDocument extends Document {
    invoiceNumber: string;
    user: UserDocument["_id"];
    order: OrderDocument["_id"];
    stripePaymentIntentId: string;
    stripeChargeId?: string;
    amount: number;
    currency: string;
    status: 'draft' | 'pending' | 'paid' | 'failed' | 'refunded';
    paidAt?: Date;
    billingDetails: {
        name: string;
        email: string;
        address?: {
            line1?: string;
            line2?: string;
            city?: string;
            postalCode?: string;
            country?: string;
        };
    };
    createdAt: Date;
    updatedAt: Date;
}

const invoiceSchema = new Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true,
        default: () => `INV-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    stripePaymentIntentId: { type: String, required: true, unique: true },
    stripeChargeId: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'eur' },
    status: {
        type: String,
        enum: ['draft', 'pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    paidAt: { type: Date },
    billingDetails: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        address: {
            line1: String,
            line2: String,
            city: String,
            postalCode: String,
            country: String
        }
    }
}, { timestamps: true });

invoiceSchema.index({ user: 1, createdAt: -1 });
invoiceSchema.index({ stripePaymentIntentId: 1 });

const InvoiceModel = model<InvoiceDocument>('Invoice', invoiceSchema);

export type { InvoiceDocument };
export default InvoiceModel;

