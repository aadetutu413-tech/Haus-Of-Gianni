import mongoose from "mongoose";
import Product from "../models/product.model.js";

// POST /api/v1/products

export const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, images, variants } = req.body;
        // basic validation
        if (!name || !description || category == null) {
            return res.status(400).json({
                message: "name, description are required",
            });
        }
        if (price === undefined || price === null) {
            return res.status(400).json({
                message: "price is required",
            });
        }
        if (!Array.isArray(variants) || variants.length === 0) {
            return res.status(400).json({
                message: "variants must not be empty",
            });
        }

        // validate each variants
        for (const v of variants) {
            if (!v.size || !v.colour) {
                return res.status(400).json({
                    message: "each variant must have size and colour",
                });
            }
            if (v.stock === undefined || v.stock === null) {
                return res.status(400).json({
                    message: " each variant must have a stock",
                });
            }
        }
        // create product

        const product = await Product.create({
            name,
            description,
            price,
            category: category || "Clothing",
            images: Array.isArray(images) ? images : [],
            variants
        });

        return res.status(201).json({
            message: "Product succcesfully created",
            product,
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
        });

    }
};

// GET /api/v1/products

export const getProducts = async (req, res) => {
    try {
        const {
            search,
            category,
            minPrice,
            maxPrice,
            size,
            colour,
            inStock,
            isActive,
            page = 1,
            limit = 10,
        } = req.query;

        const filter = {};

        // name search
        if (search) filter.name = { $regex: search, $options: "i" };
        // category
        if (category) filter.category = category;
        // isActive
        if (isActive !== undefined) {
            filter.isActive = String(isActive).toLowerCase() === "true";
        }
        // price range
        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};
            if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
            if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
        }
        // variants fillers
        const variantMatch = {};
        if (size) variantMatch.size = (size);
        if (colour) variantMatch.colour = (colour);

        if (inStock !== undefined && String(inStock).toLowerCase() === "true") {
            variantMatch.stock = { $gte: 0 };
        }
        if (Object.keys(variantMatch).length > 0) {
            filter.variants = { $elemMatch: variantMatch };
        }

        // pagination
        const pageNum = Math.max(Number(page), 1);
        const limitNum = Math.min(Math.max(Number(limit), 1), 100);
        const skip = (pageNum - 1) * limitNum;

        const [products, total] = await Promise.all([
            Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
            Product.countDocuments(filter),
        ]);

        return res.status(200).json({
            results: products.length,
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum) || 1,
            products
        });
    } catch (error) {
        return res.status(500).json({
            message: "failed to fetch products",
            error: error.message,
        });
    }
};

// GET api/v1/products/:id

export const getProductbyId = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Product Id"
            });
        }
        if (!Product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }
        const product = await Product.findById(id);
        return res.status(200).json({ product });

    } catch (error) {
        return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
        });
    }
};


// PATCH api/v1/products/:id
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Product Id"
            });
        }
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                message: "No Data provided for Update"
            });
        }

        const updated = await Product.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!updated) {
            return res.status(404).json({
                message: "Product not found"
            });
        }
        return res.status(200).json({
            message: "Product updated successfully"
        });
    } catch (error) {
        return res.status(400).json({
            message: "Failed to update product",
            error: error.message,
        });
    }
};

// DELETE api/v1/products/:id

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid Product Id"
            });
        }
        const deleted = await Product.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                message: "Product not Found"
            });
        }
        return res.status(200).json({
            message: "Product deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Internal Server Error",
            error: error.message,
        });
    }
};