import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductBySlug } from '../redux/productSlice';
import { addToCart } from '../redux/cartSlice';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Thumbs, Pagination } from 'swiper/modules';
import toast from 'react-hot-toast';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';

const ProductDetail = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { currentProduct: product, relatedProducts, isLoading } = useSelector(s => s.products);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(addToCart({
      product,
      variant: selectedVariant,
      quantity
    }));
    toast.success(`Đã thêm ${quantity} ${product.name} vào giỏ hàng!`, {
      style: {
        borderRadius: '10px',
        background: '#333',
        color: '#fff',
      },
      icon: '🛒'
    });
  };

  useEffect(() => {
    dispatch(fetchProductBySlug(slug));
    setSelectedVariant(null);
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [slug, dispatch]);

  useEffect(() => {
    if (product?.variants?.length > 0) setSelectedVariant(product.variants[0]);
  }, [product]);

  const formatPrice = (p) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p || 0);

  const totalStock = product?.variants?.reduce((s, v) => s + (v.stockQuantity || 0), 0) ?? 0;
  const variantStock = selectedVariant ? selectedVariant.stockQuantity : totalStock;
  const finalPrice = product ? product.sellingPrice + (selectedVariant?.additionalPrice || 0) : 0;
  const mrpPrice = product?.mrpPrice || 0;

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (
      <i key={i} className={`fa-${i < Math.round(rating) ? 'solid' : 'regular'} fa-star`}
        style={{ color: i < Math.round(rating) ? '#f59e0b' : '#d1d5db', fontSize: '14px' }} />
    ));

  if (isLoading) {
    return (
      <Layout>
        <div className="container-xl pt-3 pb-5">
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="bg-light rounded-4 shimmer" style={{ paddingTop: '100%' }} />
            </div>
            <div className="col-lg-6 d-flex flex-column gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-light rounded-3 shimmer" style={{ height: i === 0 ? 36 : 20 }} />
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) return (
    <Layout>
      <div className="container-xl pt-3 pb-5 text-center">
        <i className="fa-solid fa-box-open fa-4x text-muted mb-4" />
        <h3>Không tìm thấy sản phẩm</h3>
        <Link to="/" className="btn btn-primary mt-3 rounded-pill px-4">Về trang chủ</Link>
      </div>
    </Layout>
  );

  const images = product.media?.filter(m => m.mediaType === 'image') || [];
  const fallback = `https://placehold.co/600x600/f9fafb/374151?text=${encodeURIComponent(product.name || 'Product')}`;

  const formatAttributes = (attrs) => {
    if (!attrs) return 'Tiêu chuẩn';
    return Object.entries(attrs).map(([k, v]) => `${k}: ${v}`).join(' | ');
  };

  return (
    <Layout>
      <div className="container-xl pt-0 pb-4">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item"><Link to="/" className="text-decoration-none text-primary">Trang chủ</Link></li>
            {product.categoryId && (
              <li className="breadcrumb-item">
                <Link to={`/collections?category=${product.categoryId.id}`} className="text-decoration-none text-primary">
                  {product.categoryId.name}
                </Link>
              </li>
            )}
            <li className="breadcrumb-item active text-muted" aria-current="page">{product.name}</li>
          </ol>
        </nav>

        {/* Main Detail */}
        <div className="row g-5 mb-5">
          {/* Left: Image Swiper */}
          <div className="col-lg-6">
            <div className="sticky-top" style={{ top: '80px' }}>
              {/* Main Swiper */}
              <Swiper
                modules={[Navigation, Thumbs, Pagination]}
                thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                navigation
                pagination={{ clickable: true }}
                loop={images.length > 1}
                className="rounded-4 overflow-hidden mb-3 border"
                style={{ background: '#f9fafb' }}
              >
                {(images.length > 0 ? images : [{ mediaUrl: fallback }]).map((img, i) => (
                  <SwiperSlide key={i}>
                    <div style={{ paddingTop: '100%', position: 'relative' }}>
                      <img src={img.mediaUrl} alt={`${product.name} ${i + 1}`}
                        className="position-absolute top-0 start-0 w-100 h-100"
                        style={{ objectFit: 'cover' }} />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>

              {/* Thumbnail Swiper */}
              {images.length > 1 && (
                <Swiper
                  onSwiper={setThumbsSwiper}
                  modules={[Thumbs]}
                  spaceBetween={8}
                  slidesPerView={Math.min(images.length, 5)}
                  watchSlidesProgress
                  className="thumb-swiper"
                >
                  {images.map((img, i) => (
                    <SwiperSlide key={i}>
                      <div className="rounded-3 overflow-hidden border cursor-pointer"
                        style={{ paddingTop: '100%', position: 'relative', background: '#f9fafb' }}>
                        <img src={img.mediaUrl} alt={`thumb-${i}`}
                          className="position-absolute top-0 start-0 w-100 h-100"
                          style={{ objectFit: 'cover' }} />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              )}
            </div>
          </div>

          {/* Right: Info */}
          <div className="col-lg-6">
            {/* Category Tag */}
            {product.categoryId && (
              <Link to={`/collections?category=${product.categoryId.id}`}
                className="badge text-decoration-none mb-3 px-3 py-2 rounded-pill"
                style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', fontSize: '12px', fontWeight: 600 }}>
                <i className="fa-solid fa-tag me-1" />
                {product.categoryId.name}
              </Link>
            )}

            <h1 className="fw-bold mb-2" style={{ fontSize: '1.6rem', lineHeight: 1.3 }}>{product.name}</h1>

            {/* Rating & Sold */}
            <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
              <div className="d-flex align-items-center gap-1">
                {renderStars(product.averageRating)}
                <span className="fw-bold small ms-1">{product.averageRating?.toFixed(1)}</span>
              </div>
              <span className="text-muted small">|</span>
              <span className="text-muted small">
                <i className="fa-regular fa-comment me-1" />{product.reviewCount || 0} đánh giá
              </span>
              <span className="text-muted small">|</span>
              <span className="text-muted small">
                <i className="fa-solid fa-fire me-1 text-danger" />{product.soldCount?.toLocaleString() || 0} đã bán
              </span>
            </div>

            {/* Price */}
            <div className="d-flex align-items-center gap-3 mb-4 p-3 rounded-3" style={{ background: '#fef2f2' }}>
              <span className="fw-bold" style={{ fontSize: '2rem', color: '#ef4444' }}>
                {formatPrice(finalPrice)}
              </span>
              {mrpPrice > finalPrice && (
                <span className="text-muted text-decoration-line-through" style={{ fontSize: '1.2rem' }}>
                  {formatPrice(mrpPrice)}
                </span>
              )}
              {selectedVariant?.additionalPrice > 0 && (
                <span className="badge bg-danger">+{formatPrice(selectedVariant.additionalPrice)}</span>
              )}
            </div>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div className="mb-4">
                <p className="fw-semibold small mb-2 text-muted text-uppercase" style={{ letterSpacing: '0.5px' }}>
                  Phân loại: <span className="text-dark fw-bold">{selectedVariant ? formatAttributes(selectedVariant.attributes) : ''}</span>
                </p>
                <div className="d-flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => { setSelectedVariant(v); setQuantity(1); }}
                      disabled={v.stockQuantity === 0}
                      className="btn btn-sm rounded-3 fw-semibold px-3 py-2"
                      style={{
                        border: selectedVariant?.id === v.id
                          ? '2px solid #6366f1' : '1px solid #e5e7eb',
                        background: selectedVariant?.id === v.id ? '#f0f0ff' : 'white',
                        color: v.stockQuantity === 0 ? '#9ca3af' : '#111827',
                        opacity: v.stockQuantity === 0 ? 0.5 : 1,
                        textDecoration: v.stockQuantity === 0 ? 'line-through' : 'none',
                        transition: 'all 0.15s'
                      }}
                    >
                      {formatAttributes(v.attributes)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Stock Status */}
            <div className="d-flex align-items-center gap-2 mb-4">
              {variantStock > 10 ? (
                <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-semibold">
                  <i className="fa-solid fa-circle-check me-1" /> Còn hàng ({variantStock} sản phẩm)
                </span>
              ) : variantStock > 0 ? (
                <span className="badge bg-warning-subtle text-warning px-3 py-2 rounded-pill fw-semibold">
                  <i className="fa-solid fa-triangle-exclamation me-1" /> Sắp hết hàng (còn {variantStock})
                </span>
              ) : (
                <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill fw-semibold">
                  <i className="fa-solid fa-circle-xmark me-1" /> Hết hàng
                </span>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="mb-4">
              <p className="fw-semibold small mb-2 text-muted text-uppercase" style={{ letterSpacing: '0.5px' }}>Số lượng</p>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex align-items-center border rounded-3 overflow-hidden" style={{ width: 'fit-content' }}>
                  <button
                    className="btn border-0 px-3 py-2 fw-bold"
                    style={{ fontSize: '18px', background: '#f9fafb' }}
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >−</button>
                  <span className="px-4 py-2 fw-bold border-start border-end" style={{ minWidth: '50px', textAlign: 'center' }}>
                    {quantity}
                  </span>
                  <button
                    className="btn border-0 px-3 py-2 fw-bold"
                    style={{ fontSize: '18px', background: '#f9fafb' }}
                    onClick={() => setQuantity(q => Math.min(variantStock, q + 1))}
                    disabled={quantity >= variantStock || variantStock === 0}
                  >+</button>
                </div>
                <span className="text-muted small">Tối đa {variantStock} sản phẩm</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="d-flex gap-3 mb-4">
              <button
                className="btn btn-outline-primary flex-grow-1 py-3 rounded-3 fw-bold"
                disabled={variantStock === 0}
                onClick={handleAddToCart}
              >
                <i className="fa-solid fa-cart-plus me-2" />Thêm vào giỏ
              </button>
              <button
                className="btn py-3 px-4 rounded-3 fw-bold text-white flex-grow-1"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                disabled={variantStock === 0}
              >
                <i className="fa-solid fa-bolt me-2" />Mua ngay
              </button>
              <button className="btn btn-outline-secondary py-3 px-3 rounded-3">
                <i className="fa-regular fa-heart" />
              </button>
            </div>

            {/* Policies */}
            <div className="row g-2">
              {[
                { icon: 'fa-truck-fast', text: 'Miễn phí vận chuyển đơn ≥ 500K', color: '#10b981' },
                { icon: 'fa-rotate-left', text: 'Đổi trả trong 7 ngày', color: '#6366f1' },
                { icon: 'fa-shield-halved', text: 'Bảo hành chính hãng', color: '#f59e0b' },
              ].map((p, i) => (
                <div key={i} className="col-12">
                  <div className="d-flex align-items-center gap-2 p-2 rounded-3" style={{ background: '#f9fafb' }}>
                    <i className={`fa-solid ${p.icon}`} style={{ color: p.color, width: 20 }} />
                    <span className="small">{p.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-4 border p-4 p-lg-5 mb-5" dangerouslySetInnerHTML={{ __html: product.description || 'Chưa có mô tả cho sản phẩm này.' }}>
        </div>

        {/* Related Products */}
        {relatedProducts?.length > 0 && (
          <section className="mb-5">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h2 className="fw-bold h4 mb-0">Sản phẩm tương tự</h2>
              <Link to={`/collections?category=${product.category?.id}`}
                className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold">
                Xem thêm
              </Link>
            </div>
            <div className="row g-4">
              {relatedProducts.map(p => (
                <div key={p.id} className="col-6 col-md-4 col-lg-3">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <style>{`
        .thumb-swiper .swiper-slide-thumb-active > div {
          border-color: #6366f1 !important;
          border-width: 2px !important;
        }
        .swiper-button-next, .swiper-button-prev {
          color: #6366f1;
          background: white;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }
        .swiper-button-next::after, .swiper-button-prev::after { font-size: 14px; font-weight: 700; }
        .shimmer { animation: shimmer 1.5s infinite; background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%); background-size: 200% 100%; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>
    </Layout>
  );
};

export default ProductDetail;
