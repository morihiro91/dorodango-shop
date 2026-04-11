import { useState, useMemo } from "react";
import type { Product } from "../../domain/models";

export const useProductSearch = (products: Product[]) => {
  const [searchKeyword, setSearchKeyword] = useState("");

  const filteredProducts = useMemo(() => {
    if (!searchKeyword.trim()) return products;

    const keyword = searchKeyword.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(keyword) ||
        p.description.toLowerCase().includes(keyword)
    );
  }, [products, searchKeyword]);

  const clearSearch = () => setSearchKeyword("");

  return { searchKeyword, setSearchKeyword, filteredProducts, clearSearch };
};
