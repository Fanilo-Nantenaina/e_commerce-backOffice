
import type { Request, Response } from "express";
import { getCart, updateCart } from "../service/cart.service.js";
import type { CartItem } from "../@types/cart.type.js";

export async function getCartHandler(req: Request, res: Response) {
    const userId = res.locals.user._id;
    const cart = await getCart(userId);
    return res.send(cart);
}

export async function updateCartHandler(req: Request, res: Response) {
    const userId = res.locals.user._id;
    const { cart } = req.body as { cart: CartItem };
    await updateCart(userId, cart);
    return res.sendStatus(200);
}

