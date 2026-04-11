import products from "../../data/products";
import type { Product } from "../../domain/types";

export const useProducts = () => {
  const findById = (id: number): Product | undefined =>
    products.find((p) => p.id === id);

  return { products, findById };
};
