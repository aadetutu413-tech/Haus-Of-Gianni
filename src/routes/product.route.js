import { Router } from "express";
import {
    createProduct,
    getProducts,
    getProductbyId,
    updateProduct,
    deleteProduct,
} from "../controllers/product.controller.js";

const router = Router();

router.route("/")
    .post(createProduct)
    .get(getProducts);
router.route("/:id")
    .get(getProductbyId)
    .patch(updateProduct)
    .delete(deleteProduct);
export default router;