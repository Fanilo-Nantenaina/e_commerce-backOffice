
import type { Types } from "mongoose"

interface CartItem {
    product: Types.ObjectId
    quantity: number
}

export type { CartItem }

