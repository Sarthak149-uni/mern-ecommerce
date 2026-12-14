import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api"),
  withCredentials: true,
});

const initialState = { isLoading: false, productList: [], productDetails: null };

export const fetchAllFilteredProducts = createAsyncThunk(
  "/products/fetchAllProducts",
  async ({ filterParams = {}, sortParams = "" } = {}) => {
    const query = new URLSearchParams({ ...filterParams, sortBy: sortParams });
    const response = await api.get(`/shop/products/get?${query.toString()}`);
    return response.data;
  }
);

export const fetchProductDetails = createAsyncThunk(
  "/products/fetchProductDetails",
  async (id) => {
    const response = await api.get(`/shop/products/get/${id}`);
    return response.data;
  }
);

const shoppingProductSlice = createSlice({
  name: "shoppingProducts",
  initialState,
  reducers: {
    setProductDetails: (state) => { state.productDetails = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllFilteredProducts.pending, (state) => { state.isLoading = true; })
      .addCase(fetchAllFilteredProducts.fulfilled, (state, action) => { state.isLoading = false; state.productList = action.payload.data; })
      .addCase(fetchAllFilteredProducts.rejected, (state) => { state.isLoading = false; state.productList = []; })
      .addCase(fetchProductDetails.pending, (state) => { state.isLoading = true; })
      .addCase(fetchProductDetails.fulfilled, (state, action) => { state.isLoading = false; state.productDetails = action.payload.data; })
      .addCase(fetchProductDetails.rejected, (state) => { state.isLoading = false; state.productDetails = null; });
  },
});

export const { setProductDetails } = shoppingProductSlice.actions;
export default shoppingProductSlice.reducer;
