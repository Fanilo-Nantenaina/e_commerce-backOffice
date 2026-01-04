
import { array, number, object, optional, string, z, type TypeOf } from "zod";

const orderItemSchema = object({
    quantity: number().int().min(1, "Quantity must be at least 1"),
    subtotal: number().min(0, "Subtotal must be positive")
});

export const createOrderSchema = object({
    body: object({
        items: array(orderItemSchema).min(1, "A least one item is required"),
        paymentMethod: optional(
            string()
                .min(1, { message: "Payment Method is required" })),
        status: optional(z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])),
        paymentStatus: optional(
            optional(z.enum(['pending', 'paid', 'failed', 'refunded']))),
    })
});

export const updateOrderStatusSchema = object({
    params: object({
        orderId: string().min(1, "Command ID is required")
    }),
    body: object({
        status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
        paymentStatus: optional(
            optional(z.enum(['pending', 'paid', 'failed', 'refunded']))),
        paymentMethod: optional(
            string()
                .min(1, { message: "Payment Method is required" })),
    })
});

export type createOrderInput = TypeOf<typeof createOrderSchema>
export type updateOrderInput = TypeOf<typeof updateOrderStatusSchema>

