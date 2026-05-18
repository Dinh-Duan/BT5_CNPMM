import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/products';

export const fetchHomepageData = createAsyncThunk(
  'products/fetchHomepageData',
  async (_, thunkAPI) => {
    try {
      const response = await axios.get(`${API_URL}/homepage`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, thunkAPI) => {
    try {
      const response = await axios.get(API_URL, { params });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchMoreProducts = createAsyncThunk(
  'products/fetchMoreProducts',
  async (params = {}, thunkAPI) => {
    try {
      const response = await axios.get(API_URL, { params });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchProductBySlug = createAsyncThunk(
  'products/fetchProductBySlug',
  async (slug, thunkAPI) => {
    try {
      const response = await axios.get(`${API_URL}/${slug}`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || error.toString();
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    homepage: {
      categories: [],
      newArrivals: [],
      bestsellers: [],
      mostViewed: [],
      campaigns: [],
      featured: []
    },
    products: [],
    currentProduct: null,
    relatedProducts: [],
    pagination: null,
    isLoading: false,
    isFetchingMore: false,
    isError: false,
    message: ''
  },
  reducers: {
    resetProductState: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.message = '';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomepageData.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(fetchHomepageData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.homepage = action.payload.data;
      })
      .addCase(fetchHomepageData.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.data.products;
        state.pagination = action.payload.meta?.pagination || null;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchMoreProducts.pending, (state) => {
        state.isFetchingMore = true;
        state.isError = false;
      })
      .addCase(fetchMoreProducts.fulfilled, (state, action) => {
        state.isFetchingMore = false;
        state.products = [...state.products, ...action.payload.data.products];
        state.pagination = action.payload.meta?.pagination || null;
      })
      .addCase(fetchMoreProducts.rejected, (state, action) => {
        state.isFetchingMore = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchProductBySlug.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.currentProduct = null;
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentProduct = action.payload.data.product;
        state.relatedProducts = action.payload.data.related;
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  }
});

export const { resetProductState } = productSlice.actions;
export default productSlice.reducer;
