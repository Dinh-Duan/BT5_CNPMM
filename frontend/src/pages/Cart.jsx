import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { removeFromCart, updateQuantity, clearCart } from '../redux/cartSlice';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const Cart = () => {
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const subtotal = items.reduce((acc, item) => {
    const price = item.product.sellingPrice + (item.variant?.additionalPrice || 0);
    return acc + price * item.quantity;
  }, 0);

  const formatPrice = (p) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  const formatAttributes = (attrs) => {
    if (!attrs) return 'Tiêu chuẩn';
    return Object.entries(attrs).map(([k, v]) => `${k}: ${v}`).join(' | ');
  };

  const handleRemove = (productId, variantId, name) => {
    dispatch(removeFromCart({ productId, variantId }));
    toast.error(`Đã xóa ${name} khỏi giỏ hàng`);
  };

  const handleUpdateQty = (productId, variantId, qty, maxStock) => {
    if (qty < 1) return;
    if (qty > maxStock) {
      toast.error(`Rất tiếc, chỉ còn ${maxStock} sản phẩm trong kho`);
      return;
    }
    dispatch(updateQuantity({ productId, variantId, quantity: qty }));
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container-xl pt-0 pb-5 text-center">
          <div className="py-5">
            <i className="fa-solid fa-cart-shopping fa-4x text-light mb-4" style={{ color: '#e5e7eb' }}></i>
            <h2 className="fw-bold mb-3">Giỏ hàng của bạn đang trống</h2>
            <p className="text-muted mb-4">Hãy chọn cho mình những sản phẩm ưng ý nhất tại UTEShop nhé!</p>
            <Link to="/" className="btn btn-primary rounded-pill px-5 py-2 fw-bold">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container-xl pt-0 pb-5">
        <h1 className="fw-bold mb-4 h3">Giỏ hàng của bạn ({items.length})</h1>

        <div className="row g-4">
          {/* Cart Items List */}
          <div className="col-lg-8">
            <div className="bg-white rounded-4 border overflow-hidden">
              <div className="table-responsive">
                <table className="table mb-0 align-middle">
                  <thead className="bg-light">
                    <tr>
                      <th className="px-4 py-3 border-0 small text-uppercase text-muted fw-bold">Sản phẩm</th>
                      <th className="py-3 border-0 small text-uppercase text-muted fw-bold text-center">Giá</th>
                      <th className="py-3 border-0 small text-uppercase text-muted fw-bold text-center">Số lượng</th>
                      <th className="py-3 border-0 small text-uppercase text-muted fw-bold text-end pe-4">Tổng</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => {
                      const itemPrice = item.product.sellingPrice + (item.variant?.additionalPrice || 0);
                      const maxStock = item.variant?.stockQuantity || 99; // Fallback
                      return (
                        <tr key={`${item.product.id}-${item.variant?.id || 'default'}`} className={idx !== items.length - 1 ? 'border-bottom' : ''}>
                          <td className="px-4 py-4">
                            <div className="d-flex align-items-center gap-3">
                              <img 
                                src={item.product.media?.[0]?.mediaUrl || 'https://via.placeholder.com/100'} 
                                alt={item.product.name} 
                                className="rounded-3 border"
                                style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                              />
                              <div>
                                <Link to={`/products/${item.product.slug}`} className="text-dark text-decoration-none fw-bold small hover-primary transition-all">
                                  {item.product.name}
                                </Link>
                                {item.variant && (
                                  <p className="text-muted small mb-1 mt-1">
                                    Phân loại: <span className="fw-semibold">{formatAttributes(item.variant.attributes)}</span>
                                  </p>
                                )}
                                <button 
                                  onClick={() => handleRemove(item.product.id, item.variant?.id, item.product.name)}
                                  className="btn p-0 border-0 text-danger small opacity-75 hover-opacity-100"
                                  style={{ fontSize: '12px' }}
                                >
                                  Xóa khỏi giỏ
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-center fw-semibold">{formatPrice(itemPrice)}</td>
                          <td className="py-4">
                            <div className="d-flex justify-content-center">
                              <div className="d-flex align-items-center border rounded-3 overflow-hidden" style={{ width: 'fit-content' }}>
                                <button 
                                  className="btn btn-sm px-2 border-0 bg-light"
                                  onClick={() => handleUpdateQty(item.product.id, item.variant?.id, item.quantity - 1, maxStock)}
                                >-</button>
                                <span className="px-3 py-1 small fw-bold border-start border-end" style={{ minWidth: '40px', textAlign: 'center' }}>
                                  {item.quantity}
                                </span>
                                <button 
                                  className="btn btn-sm px-2 border-0 bg-light"
                                  onClick={() => handleUpdateQty(item.product.id, item.variant?.id, item.quantity + 1, maxStock)}
                                >+</button>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-end pe-4 fw-bold text-primary">{formatPrice(itemPrice * item.quantity)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="p-3 bg-light border-top d-flex justify-content-between align-items-center">
                <button onClick={() => dispatch(clearCart())} className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-bold">
                  Xóa toàn bộ giỏ hàng
                </button>
                <Link to="/" className="text-primary text-decoration-none small fw-bold">
                  <i className="fa-solid fa-arrow-left me-2"></i>Tiếp tục mua sắm
                </Link>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="col-lg-4">
            <div className="bg-white rounded-4 border p-4 sticky-top" style={{ top: '100px' }}>
              <h5 className="fw-bold mb-4">Tổng kết đơn hàng</h5>
              
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Tạm tính</span>
                <span className="fw-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between mb-4">
                <span className="text-muted">Phí vận chuyển</span>
                <span className="text-success fw-semibold">Miễn phí</span>
              </div>
              
              <div className="border-top pt-4 mb-4">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold h5 mb-0">Tổng cộng</span>
                  <span className="fw-bold h4 mb-0 text-primary">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-muted small mt-2">(Đã bao gồm VAT nếu có)</p>
              </div>

              <button className="btn btn-primary w-100 py-3 rounded-3 fw-bold shadow-sm mb-3">
                TIẾN HÀNH THANH TOÁN
              </button>
              
              <div className="p-3 rounded-3" style={{ background: '#f8fafc' }}>
                <p className="small mb-2 fw-bold text-muted text-uppercase" style={{ letterSpacing: '0.5px' }}>Chấp nhận thanh toán</p>
                <div className="d-flex gap-3 opacity-50">
                  <i className="fa-brands fa-cc-visa fa-2x"></i>
                  <i className="fa-brands fa-cc-mastercard fa-2x"></i>
                  <i className="fa-solid fa-wallet fa-2x"></i>
                  <i className="fa-solid fa-qrcode fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Cart;
