import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
    {
        size: { type: String, required: true, trim: true }, // e.g "S", "XXl"
        colour: { type: String, required: true, trim: true }, // e.g "black", "blu"   
        stock: { type: Number, required: true, min: 0, default: 0 },
    },
    { _id: false }
);

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },

        price: { type: Number, required: true, min: 0 },
        category: { type: String, default: "Clothing", trim: true },
        image: [{ type: String }], // soon: cloudinary URLs

        variants: {
            type: [variantSchema],
            validate: [
                (v) => Array.isArray(v) && v.length > 0,
                "A product must have at least one variant",
            ],
        },

        isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);
export default Product;