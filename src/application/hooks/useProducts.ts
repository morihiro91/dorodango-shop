import { productRepository } from "../../adapters/repositories";

export const useProducts = () => ({
  products: productRepository.findAll(),
  findById: productRepository.findById,
});
