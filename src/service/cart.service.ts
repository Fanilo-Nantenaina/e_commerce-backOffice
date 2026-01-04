
import UserModel, { type CartItem } from "../models/user.model.js";

export async function getCart(userId: string) {
    const user = await UserModel.findById(userId).populate("cart.product");
    return user?.cart;
}

export async function updateCart(userId: string, cart: CartItem) {
    return UserModel.findByIdAndUpdate(userId, { cart }, { new: true });
}

