import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.PROD ? "/api" : import.meta.env.VITE_API_URL || "http://localhost:5000/api", withCredentials: true });
const initialState = { isLoading: false, productList: [] };

export const addNewProduct = createAsyncThunk("/products/addnewproduct", async (formData) => (await api.post("/admin/products/add", formData)).data);
export const fetchAllProducts = createAsyncThunk("/products/fetchAllProducts", async () => (await api.get("/admin/products/get")).data);
export const editProduct = createAsyncThunk("/products/editProduct", async ({ id, formData }) => (await api.put(`/admin/products/edit/${id}`, formData)).data);
export const deleteProduct = createAsyncThunk("/products/deleteProduct", async (id) => (await api.delete(`/admin/products/delete/${id}`)).data);

const adminProductsSlice = createSlice({
  name: "adminProducts",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllProducts.pending, (state) => { state.isLoading = true; })
      .addCase(fetchAllProducts.fulfilled, (state, action) => { state.isLoading = false; state.productList = action.payload.data || []; })
      .addCase(fetchAllProducts.rejected, (state) => { state.isLoading = false; state.productList = []; });
  },
});
export default adminProductsSlice.reducer;