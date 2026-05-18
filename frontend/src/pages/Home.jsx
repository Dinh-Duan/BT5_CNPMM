import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchHomepageData } from '../redux/productSlice';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const Home = () => {
  const dispatch = useDispatch();
  const { homepage, isLoading } = useSelector((state) => state.products);
  const { categories, newArrivals, bestsellers, mostViewed, campaigns, featured } = homepage;

  useEffect(() => {
    dispatch(fetchHomepageData());
  }, [dispatch]);

  return (
    <Layout>
      <div className="container-xl pt-0 pb-4">
        {/* Hero Section / Banner */}
        <div className="row g-4 mb-5">
          <div className="col-lg-8">
            <div className="rounded-4 overflow-hidden position-relative shadow-sm h-100" style={{ minHeight: '400px' }}>
              <img 
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80" 
                className="w-100 h-100 position-absolute top-0 start-0" 
                style={{ objectFit: 'cover' }}
                alt="Banner"
              />
              <div className="position-absolute bottom-0 start-0 p-5 text-white w-100" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' }}>
                <span className="badge bg-primary mb-2 px-3 py-2 rounded-pill fw-bold">New Season</span>
                <h1 className="display-4 fw-bold mb-3 text-white">Spring Collection 2026</h1>
                <p className="lead mb-4 opacity-90">Discover the latest trends in academic modernism fashion.</p>
                <button className="btn btn-light btn-lg px-5 rounded-pill fw-bold shadow-sm">Shop Now</button>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-4 h-100">
              <div className="bg-dark rounded-4 p-4 text-white flex-grow-1 d-flex flex-column justify-content-center shadow-sm position-relative overflow-hidden">
                <div className="position-relative z-1">
                  <h3 className="fw-bold mb-2">30% OFF</h3>
                  <p className="mb-3 opacity-75">On all accessories this week.</p>
                  <button className="btn btn-outline-light btn-sm rounded-pill px-4">View Deal</button>
                </div>
                <i className="fa-solid fa-bolt position-absolute top-50 end-0 translate-middle-y opacity-10" style={{ fontSize: '150px' }}></i>
              </div>
              <div className="bg-primary rounded-4 p-4 text-white flex-grow-1 d-flex flex-column justify-content-center shadow-sm position-relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
                <div className="position-relative z-1">
                  <h3 className="fw-bold mb-2">Free Shipping</h3>
                  <p className="mb-3 opacity-75">On orders over 500.000đ.</p>
                  <button className="btn btn-white bg-white text-primary btn-sm rounded-pill px-4 fw-bold">Learn More</button>
                </div>
                <i className="fa-solid fa-truck-fast position-absolute top-50 end-0 translate-middle-y opacity-10" style={{ fontSize: '120px' }}></i>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Section */}
        <section className="mb-5">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <h2 className="fw-bold h3 mb-0">Browse Categories</h2>
            <a href="/collections" className="text-primary text-decoration-none fw-bold small">View All <i className="fa-solid fa-arrow-right ms-1"></i></a>
          </div>
          <div className="row g-3">
            {categories?.map((cat) => (
              <div key={cat.id} className="col-6 col-md-4 col-lg-2">
                <div className="bg-white rounded-4 p-4 text-center border shadow-sm hover-shadow transition-all cursor-pointer h-100">
                  <div className="bg-light rounded-circle p-3 mb-3 mx-auto d-flex align-items-center justify-content-center" style={{ width: '60px', height: '60px' }}>
                    <i className="fa-solid fa-tags text-primary fs-4"></i>
                  </div>
                  <h6 className="fw-bold mb-0 small">{cat.name}</h6>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* New Arrivals */}
        <section className="mb-5">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div>
              <h2 className="fw-bold h3 mb-1">New Arrivals</h2>
              <p className="text-muted small">The freshest pieces in our collection.</p>
            </div>
            <a href="/marketplace" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold shadow-sm">Shop All</a>
          </div>
          <div className="row g-4">
            {newArrivals?.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>

        {/* Promotions Banner */}
        {campaigns?.length > 0 && (
          <section className="mb-5">
            <div className="bg-danger rounded-4 p-5 text-white text-center shadow-lg position-relative overflow-hidden" style={{ background: 'linear-gradient(45deg, #f43f5e, #fb7185)' }}>
              <div className="position-relative z-1">
                <h2 className="display-5 fw-bold mb-3 text-white">{campaigns[0].name}</h2>
                <p className="lead mb-4 mx-auto opacity-90" style={{ maxWidth: '600px' }}>{campaigns[0].description}</p>
                <div className="d-flex justify-content-center gap-3">
                  <button className="btn btn-white bg-white text-danger btn-lg px-5 rounded-pill fw-bold shadow-sm">Claim Now</button>
                </div>
              </div>
              <i className="fa-solid fa-gift position-absolute top-50 start-0 translate-middle-y opacity-10" style={{ fontSize: '200px', marginLeft: '-50px' }}></i>
              <i className="fa-solid fa-percent position-absolute top-50 end-0 translate-middle-y opacity-10" style={{ fontSize: '200px', marginRight: '-50px' }}></i>
            </div>
          </section>
        )}

        {/* Best Sellers */}
        <section className="mb-5">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div>
              <h2 className="fw-bold h3 mb-1">Best Sellers</h2>
              <p className="text-muted small">Our most popular items loved by everyone.</p>
            </div>
            <a href="/marketplace" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold shadow-sm">View More</a>
          </div>
          <Swiper
            modules={[Navigation, Pagination]}
            spaceBetween={24}
            slidesPerView={2}
            navigation
            pagination={{ clickable: true }}
            breakpoints={{
              768: { slidesPerView: 3 },
              992: { slidesPerView: 4 }
            }}
            className="pb-5"
          >
            {bestsellers?.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductCard product={product} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>

        {/* Most Viewed */}
        <section className="mb-5">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div>
              <h2 className="fw-bold h3 mb-1">Most Viewed</h2>
              <p className="text-muted small">Products that are trending right now.</p>
            </div>
            <a href="/marketplace" className="btn btn-outline-primary btn-sm rounded-pill px-4 fw-bold shadow-sm">View More</a>
          </div>
          <Swiper
            modules={[Navigation, Pagination]}
            spaceBetween={24}
            slidesPerView={2}
            navigation
            pagination={{ clickable: true }}
            breakpoints={{
              768: { slidesPerView: 3 },
              992: { slidesPerView: 4 }
            }}
            className="pb-5"
          >
            {mostViewed?.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductCard product={product} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>

        {/* Newsletter Section */}
        <section className="bg-white rounded-4 p-5 text-center shadow-sm border mb-5">
          <div className="mx-auto" style={{ maxWidth: '500px' }}>
            <h2 className="fw-bold mb-3">Join the Club</h2>
            <p className="text-muted mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
            <div className="input-group mb-2">
              <input type="email" className="form-control form-control-lg border-0 bg-light rounded-start-pill px-4" placeholder="Enter your email" />
              <button className="btn btn-primary btn-lg rounded-end-pill px-5 fw-bold shadow-sm">Subscribe</button>
            </div>
            <p className="text-muted" style={{ fontSize: '11px' }}>By subscribing, you agree to our Privacy Policy and Terms of Service.</p>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Home;
