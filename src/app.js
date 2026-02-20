import express from "express";
import cors from "cors";

import productRouter from "./routes/product.route.js";

const app = express();

// middlewares
app.use(cors());
app.use(express.json());
app.use("/api/v1/products", productRouter);
// test routes
app.get("/", (req, res) => {
    res.status(200).json({
        message: " Fashion Store API is running "
    });
});

export default app;