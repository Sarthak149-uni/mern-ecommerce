import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api", withCredentials: true });
const initialState = { approvalURL: null, isLoading: false, orderId: null, orderList: [], orderDetails: null };

export const createNewOrder = createAsyncThunk("/order/createNewOrder", async (orderData) => (await api.post("/shop/order/create", orderData)).data);
export const capturePayment = createAsyncThunk("/order/capturePayment", async ({ paymentId, payerId, orderId }) => (await api.post("/shop/order/capture", { paymentId, payerId, orderId })).data);
export const getAllOrdersByUserId = createAsyncThunk("/order/getAllOrdersByUserId", async (userId) => (await api.get(`/shop/order/list/${userId}`)).data);
export const getOrderDetails = createAsyncThunk("/order/getOrderDetails", async (id) => (await api.get(`/shop/order/details/${id}`)).data);

const shoppingOrderSlice = createSlice({
  name: "shoppingOrderSlice",
  initialState,
  reducers: {
    resetOrderDetails: (state) => { state.orderDetails = null; },
    resetCheckout: (state) => { state.approvalURL = null; state.orderId = null; state.isLoading = false; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createNewOrder.pending, (state) => { state.isLoading = true; state.approvalURL = null; state.orderId = null; })
      .addCase(createNewOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.approvalURL = action.payload.approvalURL;
        state.orderId = action.payload.orderId;
        if (action.payload.orderId) sessionStorage.setItem("currentOrderId", JSON.stringify(action.payload.orderId));
      })
      .addCase(createNewOrder.rejected, (state) => { state.isLoading = false; state.approvalURL = null; state.orderId = null; })
      .addCase(getAllOrdersByUserId.pending, (state) => { state.isLoading = true; })
      .addCase(getAllOrdersByUserId.fulfilled, (state, action) => { state.isLoading = false; state.orderList = action.payload.data || []; })
      .addCase(getAllOrdersByUserId.rejected, (state) => { state.isLoading = false; state.orderList = []; })
      .addCase(getOrderDetails.pending, (state) => { state.isLoading = true; })
      .addCase(getOrderDetails.fulfilled, (state, action) => { state.isLoading = false; state.orderDetails = action.payload.data; })
      .addCase(getOrderDetails.rejected, (state) => { state.isLoading = false; state.orderDetails = null; });
  },
});
export const { resetOrderDetails, resetCheckout } = shoppingOrderSlice.actions;
export default shoppingOrderSlice.reducer;