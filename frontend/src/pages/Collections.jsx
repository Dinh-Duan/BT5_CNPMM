import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchMoreProducts } from '../redux/productSlice';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import axios from 'axios';

const Collections = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { products, pagination, isLoading, isFetchingMore } = useSelector((state) => state.products);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const observerTarget = React.useRef(null);
  
  // Local filter states
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    // Fetch categories for filter
    const getCategories = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/products/homepage');
        setCategories(res.data.data.categories);
      } catch (err) {
        console.error(err);
      }
    };
    getCategories();
  }, []);

  useEffect(() => {
    const params = Object.fromEntries([...searchParams]);
    params.page = 1; // Always fetch page 1 when filters change
    dispatch(fetchProducts(params));
    setPage(1); // Reset local page state
  }, [searchParams, dispatch]);

  useEffect(() => {
    if (page > 1) {
      const params = Object.fromEntries([...searchParams]);
      params.page = page;
      dispatch(fetchMoreProducts(params));
    }
  }, [page, dispatch]); // Only run when page changes (due to scrolling)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && !isFetchingMore) {
          if (pagination && page < pagination.totalPages) {
            setPage((prevPage) => prevPage + 1);
          }
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [isLoading, isFetchingMore, pagination, page]);

  const applyFilters = () => {
    const newParams = new URLSearchParams(searchParams);
    if (minPrice) newParams.set('min_price', minPrice); else newParams.delete('min_price');
    if (maxPrice) newParams.set('max_price', maxPrice); else newParams.delete('max_price');
    if (sortBy) newParams.set('sort', sortBy); else newParams.delete('sort');
    if (activeCategory) newParams.set('category', activeCategory); else newParams.delete('category');
    newParams.delete('page'); // Remove page from URL as we use infinite scroll
    setSearchParams(newParams);
  };

  const handleCategoryClick = (catId) => {
    const newCat = activeCategory === catId ? '' : catId;
    setActiveCategory(newCat);
    const newParams = new URLSearchParams(searchParams);
    if (newCat) newParams.set('category', newCat); else newParams.delete('category');
    newParams.delete('page');
    setSearchParams(newParams);
  };

  // Removed handlePageChange since we are using lazy loading now

  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
    setActiveCategory('');
    setSearchParams({});
  };

  return (
    <Layout>
      <div className="container-xl pt-0 pb-4">
        <div className="row g-4">
          {/* Sidebar Filters */}
          <div className="col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden sticky-top" style={{ top: '90px' }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-4">
                  <h5 className="fw-bold mb-0">Bộ lọc</h5>
                  <button className="btn btn-link btn-sm text-decoration-none p-0" onClick={clearFilters}>Xóa tất cả</button>
                </div>

                {/* Categories */}
                <div className="mb-4">
                  <p className="fw-bold small text-uppercase text-muted mb-3" style={{ letterSpacing: '0.5px' }}>Danh mục</p>
                  <div className="d-flex flex-column gap-2">
                    {categories.map((cat) => (
                      <div 
                        key={cat.id} 
                        className={`p-2 rounded-3 cursor-pointer transition-all small fw-semibold ${activeCategory === cat.id ? 'bg-primary text-white shadow-sm' : 'bg-light hover-bg-light-dark text-dark'}`}
                        onClick={() => handleCategoryClick(cat.id)}
                      >
                        {cat.name}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mb-4">
                  <p className="fw-bold small text-uppercase text-muted mb-3" style={{ letterSpacing: '0.5px' }}>Khoảng giá (VNĐ)</p>
                  <div className="d-flex flex-column gap-2">
                    <input 
                      type="number" 
                      placeholder="Từ" 
                      className="form-control form-control-sm border-0 bg-light"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <input 
                      type="number" 
                      placeholder="Đến" 
                      className="form-control form-control-sm border-0 bg-light"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>
                </div>

                {/* Sorting */}
                <div className="mb-4">
                  <p className="fw-bold small text-uppercase text-muted mb-3" style={{ letterSpacing: '0.5px' }}>Sắp xếp theo</p>
                  <select 
                    className="form-select form-select-sm border-0 bg-light fw-semibold"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="newest">Mới nhất</option>
                    <option value="price_asc">Giá tăng dần</option>
                    <option value="price_desc">Giá giảm dần</option>
                    <option value="rating">Đánh giá cao nhất</option>
                  </select>
                </div>

                <button className="btn btn-primary w-100 rounded-pill fw-bold mt-2" onClick={applyFilters}>
                  Áp dụng
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="col-lg-9">
            {/* Header info */}
            <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
              <div>
                <h4 className="fw-bold mb-1">
                  {searchParams.get('search') ? `Kết quả tìm kiếm cho "${searchParams.get('search')}"` : 'Tất cả sản phẩm'}
                </h4>
                <p className="text-muted small mb-0">Tìm thấy {pagination?.total || 0} sản phẩm</p>
              </div>
            </div>

            {isLoading ? (
              <div className="row g-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="col-6 col-md-4 col-xl-3">
                    <div className="bg-light rounded-4 shimmer" style={{ height: '320px' }} />
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="row g-4 mb-5">
                  {products.map((p) => (
                    <div key={p.id} className="col-6 col-md-4 col-xl-3">
                      <ProductCard product={p} />
                    </div>
                  ))}
                </div>

                {/* Load More Trigger & Loading Spinner */}
                <div ref={observerTarget} className="d-flex justify-content-center py-4 mt-3">
                  {isFetchingMore ? (
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  ) : (
                    pagination?.currentPage < pagination?.totalPages && (
                      <p className="text-muted small">Cuộn xuống để xem thêm</p>
                    )
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-5">
                <i className="fa-solid fa-magnifying-glass fa-4x text-light mb-4" />
                <h3 className="fw-bold">Không tìm thấy sản phẩm nào</h3>
                <p className="text-muted">Thử thay đổi điều kiện lọc hoặc từ khóa tìm kiếm khác</p>
                <button className="btn btn-outline-primary rounded-pill mt-3" onClick={clearFilters}>Xóa tất cả bộ lọc</button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <style>{`
        .shimmer { animation: shimmer 1.5s infinite; background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%); background-size: 200% 100%; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .hover-bg-light-dark:hover { background-color: #e2e8f0 !important; }
        .page-link:focus { box-shadow: none; }
      `}</style>
    </Layout>
  );
};

export default Collections;
