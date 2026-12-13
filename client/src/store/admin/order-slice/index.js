import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.PROD ? "/api" : import.meta.env.VITE_API_URL || "http://localhost:5000/api", withCredentials: true });
const initialState = { orderList: [], orderDetails: null, isLoading: false };

export const getAllOrdersForAdmin = createAsyncThunk("/order/getAllOrdersForAdmin", async () => (await api.get("/admin/orders/get")).data);
export const getOrderDetailsForAdmin = createAsyncThunk("/order/getOrderDetailsForAdmin", async (id) => (await api.get(`/admin/orders/details/${id}`)).data);
export const updateOrderStatus = createAsyncThunk("/order/updateOrderStatus", async ({ id, orderStatus }) => (await api.put(`/admin/orders/update/${id}`, { orderStatus })).data);

const adminOrderSlice = createSlice({
  name: "adminOrderSlice",
  initialState,
  reducers: { resetOrderDetails: (state) => { state.orderDetails = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(getAllOrdersForAdmin.pending, (state) => { state.isLoading = true; })
      .addCase(getAllOrdersForAdmin.fulfilled, (state, action) => { state.isLoading = false; state.orderList = action.payload.data || []; })
      .addCase(getAllOrdersForAdmin.rejected, (state) => { state.isLoading = false; state.orderList = []; })
      .addCase(getOrderDetailsForAdmin.pending, (state) => { state.isLoading = true; })
      .addCase(getOrderDetailsForAdmin.fulfilled, (state, action) => { state.isLoading = false; state.orderDetails = action.payload.data; })
      .addCase(getOrderDetailsForAdmin.rejected, (state) => { state.isLoading = false; state.orderDetails = null; });
  },
});
export const { resetOrderDetails } = adminOrderSlice.actions;
export default adminOrderSlice.reducer;