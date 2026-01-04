
import { Router } from "express";
import { requireUser } from "../middleware/requires.js";
import { getCartHandler, updateCartHandler } from "../controller/cart.controller.js";

const router = Router();

router.get("/", requireUser, getCartHandler);
router.put("/", requireUser, updateCartHandler);

export default router;

