import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  
  const handleAddToCart = (e) => {
    e.preventDefault();
    dispatch(addToCart({
      product,
      variant: product.variants?.[0] || null, // Default to first variant if exists
      quantity: 1
    }));
    toast.success(`Đã thêm ${product.name} vào giỏ hàng`, {
      style: { borderRadius: '10px', background: '#333', color: '#fff' },
      icon: '🛒'
    });
  };
  const {
    name,
    slug,
    sellingPrice,
    mrpPrice,
    averageRating,
    media = [],
    categoryId
  } = product;

  const imageUrl = media.find(m => m.mediaType === 'image')?.mediaUrl
    || `https://placehold.co/600x600/f9fafb/374151?text=${encodeURIComponent(name || 'Product')}`;

  const formatPrice = (price) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <i
        key={i}
        className={`fa-${i < Math.round(rating) ? 'solid' : 'regular'} fa-star`}
        style={{ fontSize: '11px', color: i < Math.round(rating) ? '#f59e0b' : '#d1d5db' }}
      />
    ));
  };

  return (
    <Link
      to={`/products/${slug}`}
      className="text-decoration-none"
      id={`product-card-${slug}`}
    >
      <div className="product-card bg-white rounded-4 overflow-hidden h-100"
        style={{
          border: '1px solid #f0f0f0',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.12)';
          e.currentTarget.style.borderColor = '#e5e7eb';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
          e.currentTarget.style.borderColor = '#f0f0f0';
        }}
      >
        {/* Image */}
        <div className="position-relative overflow-hidden" style={{ paddingTop: '100%', background: '#f9fafb' }}>
          <img
            src={imageUrl}
            alt={name}
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{ objectFit: 'cover', transition: 'transform 0.4s ease' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          />
          {/* Category Badge */}
          {categoryId?.name && (
            <span className="position-absolute top-0 start-0 m-2 badge rounded-pill"
              style={{ background: 'rgba(255,255,255,0.9)', color: '#374151', fontSize: '10px', fontWeight: 600, backdropFilter: 'blur(4px)' }}>
              {categoryId.name}
            </span>
          )}
          {/* Wishlist Button */}
          <button
            className="position-absolute top-0 end-0 m-2 d-flex align-items-center justify-content-center rounded-circle border-0"
            style={{
              width: '32px', height: '32px',
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(4px)',
              transition: 'all 0.2s',
              cursor: 'pointer'
            }}
            onClick={e => { e.preventDefault(); }}
            title="Yêu thích"
          >
            <i className="fa-regular fa-heart" style={{ fontSize: '13px', color: '#6b7280' }}></i>
          </button>
        </div>

        {/* Info */}
        <div className="p-3">
          <h6 className="fw-semibold mb-1 text-dark"
            style={{
              fontSize: '14px',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: '1.4'
            }}>
            {name}
          </h6>

          {/* Rating */}
          <div className="d-flex align-items-center gap-1 mb-2">
            {renderStars(averageRating || 0)}
            <span className="text-muted ms-1" style={{ fontSize: '11px' }}>
              ({averageRating?.toFixed(1) || '0.0'})
            </span>
          </div>

          {/* Price & Cart */}
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex flex-column">
              <span className="fw-bold" style={{ color: '#ef4444', fontSize: '15px' }}>
                {formatPrice(sellingPrice)}
              </span>
              {mrpPrice > sellingPrice && (
                <span className="text-muted text-decoration-line-through" style={{ fontSize: '11px' }}>
                  {formatPrice(mrpPrice)}
                </span>
              )}
            </div>
            <button
              className="btn d-flex align-items-center justify-content-center rounded-circle border-0"
              style={{
                width: '34px', height: '34px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                transition: 'all 0.2s',
                flexShrink: 0
              }}
              onClick={handleAddToCart}
              title="Thêm vào giỏ"
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <i className="fa-solid fa-cart-plus" style={{ fontSize: '13px' }}></i>
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
