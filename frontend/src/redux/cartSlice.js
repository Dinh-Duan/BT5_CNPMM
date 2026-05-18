import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: localStorage.getItem('user') ? (JSON.parse(localStorage.getItem('cartItems')) || []) : [],
    isLoading: false,
    isError: false,
    message: ''
  },
  reducers: {
    addToCart: (state, action) => {
      const { product, variant, quantity } = action.payload;
      const existingItem = state.items.find(
        (item) => item.product._id === product._id && item.variant?._id === variant?._id
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({ product, variant, quantity });
      }
      // Save to localStorage only if user is logged in
      if (localStorage.getItem('user')) {
        localStorage.setItem('cartItems', JSON.stringify(state.items));
      }
    },
    removeFromCart: (state, action) => {
      const { productId, variantId } = action.payload;
      state.items = state.items.filter(
        (item) => !(item.product._id === productId && item.variant?._id === variantId)
      );
      if (localStorage.getItem('user')) {
        localStorage.setItem('cartItems', JSON.stringify(state.items));
      } else {
        localStorage.removeItem('cartItems');
      }
    },
    updateQuantity: (state, action) => {
      const { productId, variantId, quantity } = action.payload;
      const item = state.items.find(
        (item) => item.product._id === productId && item.variant?._id === variantId
      );
      if (item) {
        item.quantity = quantity;
      }
      if (localStorage.getItem('user')) {
        localStorage.setItem('cartItems', JSON.stringify(state.items));
      }
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem('cartItems');
    }
  },
  extraReducers: (builder) => {
    builder.addCase('auth/logout', (state) => {
      state.items = [];
    });
  }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
