import { useNavigate } from 'react-router-dom';
import { Product } from '../api/product';
import { getImageUrl } from '../utils/image';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/product/${product.id}`);
  };

  const mainImage = Array.isArray(product.images) && product.images.length > 0 
    ? product.images[0] 
    : '/placeholder.jpg';

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-ios-lg p-4 mb-3 cursor-pointer active:opacity-70 transition-opacity"
    >
      <div className="flex gap-4">
        <img
          src={getImageUrl(mainImage)}
          alt={product.title}
          className="w-24 h-24 object-cover rounded-lg bg-gray-100"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate mb-1">{product.title}</h3>
          <p className="text-ios-gray text-sm line-clamp-2 mb-2">{product.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-ios-blue font-semibold text-lg">¥{product.price}</span>
            {product.originalPrice && (
              <span className="text-ios-gray text-sm line-through">¥{product.originalPrice}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
