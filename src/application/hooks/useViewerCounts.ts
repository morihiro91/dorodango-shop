import { useState, useEffect, useRef } from "react";
import type { Product } from "../../domain/models";

export const useViewerCounts = (products: Product[]) => {
  const [viewerCounts, setViewerCounts] = useState<{ [productId: number]: number }>({});
  const isInitialized = useRef(false);

  useEffect(() => {
    const generate = () => {
      if (products.length === 0) return;

      const newCounts: { [productId: number]: number } = {};
      for (const product of products) {
        if (!isInitialized.current) {
          newCounts[product.id] = Math.floor(Math.random() * 30) + 1;
        } else {
          const prev = viewerCounts[product.id] || 5;
          const change = Math.floor(Math.random() * 7) - 3;
          newCounts[product.id] = Math.max(1, Math.min(50, prev + change));
        }
      }
      setViewerCounts(newCounts);
      isInitialized.current = true;
    };

    generate();
    const intervalId = setInterval(generate, 5000);
    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return viewerCounts;
};
