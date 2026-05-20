import { motion } from 'framer-motion';
import { useState } from 'react';
import { stagger, fadeUp } from '@/constants/motion';
import type { Product } from '@/types';
import { ProductCard } from './ProductCard';
import { ProductQuickView } from './ProductQuickView';

interface ProductGridProps {
  products: Product[];
}

export function ProductGrid({ products }: ProductGridProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={stagger(0.05, 0.06)}
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {products.map((product) => (
          <motion.div key={product.id} variants={fadeUp}>
            <ProductCard product={product} onQuickView={setQuickViewProduct} />
          </motion.div>
        ))}
      </motion.div>
      <ProductQuickView
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
