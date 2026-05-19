import mongoose from "mongoose";
import { ALLOWED_CATEGORIES } from "../data/categories.js";

const productSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    descripcion: {
      type: String,
      default: "",
      trim: true,
    },
    precio: {
      type: Number,
      required: true,
      min: 0,
    },
    categoria: {
      type: String,
      required: true,
      enum: ALLOWED_CATEGORIES,
    },
    vendedor: {
      type: String,
      default: "Estudiante",
      trim: true,
    },
    vendedorId: {
      type: String,
      default: "",
      trim: true,
    },
    estado: {
      type: String,
      enum: ["Nuevo", "Como nuevo", "Usado - Buen estado"],
      default: "Nuevo",
    },
    ubicacion: {
      type: String,
      default: "",
      trim: true,
    },
    fotos: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
      },
    },
  }
);

export const Product = mongoose.model("Product", productSchema);
