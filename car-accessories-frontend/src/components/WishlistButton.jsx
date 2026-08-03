import { useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';

export default function WishlistButton({ productId, className = '' }) {
  const { isWishlisted, toggle } = useWishlist();
  const navigate = useNavigate();
  const active = isWishlisted(productId);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await toggle(productId);
    if (result.requiresLogin) {
      navigate('/login');
    }
  };

  return (
    <button
      onClick={handleClick}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`${className} group/heart transition-all duration-300`}
    >
      {active ? (
        <svg className="w-5 h-5 text-brand fill-current drop-shadow-sm" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      ) : (
        <svg className="w-5 h-5 text-gray-400 group-hover/heart:text-brand transition-colors duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      )}
    </button>
  );
}
