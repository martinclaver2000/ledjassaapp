import { LeDjassaLogo } from './Logo';
import { type Product } from '../types';

export const ProductImage = ({ product, className = "" }: { product: Product, className?: string }) => {
  const mainImage = product.images && product.images.length > 0 ? product.images[0] : product.image;
  
  if (!mainImage) {
    return (
      <div className={`flex items-center justify-center bg-gray-150 ${className}`}>
        <LeDjassaLogo size={40} className="text-gray-400 opacity-50" />
      </div>
    );
  }
  return (
    <img 
      src={mainImage} 
      alt={product.name} 
      className={className}
      loading="lazy"
    />
  );
};
