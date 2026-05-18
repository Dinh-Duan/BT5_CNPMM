import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Header = () => {
  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  const handleSearch = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      if (searchQuery.trim()) {
        navigate(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
      }
    }
  };

  const getNavClass = (path) => {
    const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
    return `text-decoration-none small fw-bold hover-primary transition-all ${isActive ? 'text-primary' : 'text-dark'}`;
  };

  return (
    <header className="bg-white border-bottom py-3 px-4 w-100 shadow-sm sticky-top" style={{ zIndex: 1030 }}>
      <div className="container-xl d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-5">
          <Link to="/" className="logo-container d-flex align-items-center gap-2 text-decoration-none" style={{ fontSize: '22px', fontWeight: '700', color: '#2563eb' }}>
            <div className="logo-icon border border-2 border-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '30px', height: '30px' }}>
              <i className="fa-solid fa-diamond" style={{ fontSize: '12px' }}></i>
            </div>
            UTEShop
          </Link>

          <nav className="d-none d-md-flex align-items-center gap-4">
            <Link to="/" className={getNavClass('/')}>Home</Link>
            <Link to="/collections" className={getNavClass('/collections')}>Collections</Link>
            <Link to="/about" className={getNavClass('/about')}>About</Link>
          </nav>
        </div>

        <div className="d-flex align-items-center gap-4 text-muted">
          <div className="d-none d-sm-flex align-items-center gap-3 pe-3 border-end">
            <div className="position-relative d-flex align-items-center">
              <input
                type="text"
                placeholder="Tìm sản phẩm..."
                className="form-control form-control-sm rounded-pill px-3 ps-4 border-0 bg-light"
                style={{ width: '180px', fontSize: '13px' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
              />
              <i className="fa-solid fa-magnifying-glass cursor-pointer hover-primary position-absolute start-0 ms-2"
                style={{ fontSize: '11px' }}
                onClick={handleSearch}></i>
            </div>
            <i className="fa-regular fa-bell cursor-pointer hover-primary position-relative">
              <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle" style={{ width: '8px', height: '8px' }}></span>
            </i>
            <Link to="/cart" className="text-muted text-decoration-none">
              <i className="fa-solid fa-cart-shopping cursor-pointer hover-primary position-relative">
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-primary" style={{ fontSize: '10px', padding: '2px 5px', transform: 'translate(-20%, -50%)' }}>
                    {cartCount}
                  </span>
                )}
              </i>
            </Link>
          </div>

          {user ? (
            <Link to="/user/profile" className="d-flex align-items-center gap-2 text-decoration-none">
              <img
                src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.fullName}&background=random`}
                alt={user.fullName}
                className="rounded-circle border"
                style={{ width: '32px', height: '32px', objectFit: 'cover' }}
              />
              <span className="d-none d-lg-block small fw-bold text-dark">{user.fullName}</span>
            </Link>
          ) : (
            <div className="d-flex align-items-center gap-3">
              <Link to="/login" className="text-dark text-decoration-none small fw-bold">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm px-3 rounded-pill fw-bold">Join</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
