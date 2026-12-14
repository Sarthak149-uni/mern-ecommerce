import axios from "axios";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const api = axios.create({ baseURL: import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api"), withCredentials: true });
const initialState = { cartItems: [], isLoading: false };

export const addToCart = createAsyncThunk("cart/addToCart", async ({ productId, quantity }) => (await api.post("/shop/cart/add", { productId, quantity })).data);
export const fetchCartItems = createAsyncThunk("cart/fetchCartItems", async (userId) => (await api.get(`/shop/cart/get/${userId}`)).data);
export const deleteCartItem = createAsyncThunk("cart/deleteCartItem", async ({ userId, productId }) => (await api.delete(`/shop/cart/${userId}/${productId}`)).data);
export const updateCartQuantity = createAsyncThunk("cart/updateCartQuantity", async ({ productId, quantity }) => (await api.put("/shop/cart/update-cart", { productId, quantity })).data);

const shoppingCartSlice = createSlice({
  name: "shoppingCart",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addToCart.pending, (state) => { state.isLoading = true; })
      .addCase(addToCart.fulfilled, (state, action) => { state.isLoading = false; state.cartItems = action.payload.data; })
      .addCase(addToCart.rejected, (state) => { state.isLoading = false; state.cartItems = []; })
      .addCase(fetchCartItems.pending, (state) => { state.isLoading = true; })
      .addCase(fetchCartItems.fulfilled, (state, action) => { state.isLoading = false; state.cartItems = action.payload.data; })
      .addCase(fetchCartItems.rejected, (state) => { state.isLoading = false; state.cartItems = []; })
      .addCase(updateCartQuantity.pending, (state) => { state.isLoading = true; })
      .addCase(updateCartQuantity.fulfilled, (state, action) => { state.isLoading = false; state.cartItems = action.payload.data; })
      .addCase(updateCartQuantity.rejected, (state) => { state.isLoading = false; state.cartItems = []; })
      .addCase(deleteCartItem.pending, (state) => { state.isLoading = true; })
      .addCase(deleteCartItem.fulfilled, (state, action) => { state.isLoading = false; state.cartItems = action.payload.data; })
      .addCase(deleteCartItem.rejected, (state) => { state.isLoading = false; state.cartItems = []; });
  },
});
export default shoppingCartSlice.reducer;