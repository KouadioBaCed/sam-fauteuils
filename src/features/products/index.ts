export { ProductCard } from './components/ProductCard';
export { ProductGrid } from './components/ProductGrid';
export { ProductQuickView } from './components/ProductQuickView';
export {
  ProductCardSkeleton,
  ProductGridSkeleton,
} from './components/ProductSkeleton';
// Re-export the data hook so feature consumers can keep a single import.
export { useProducts } from '@/services/products';
