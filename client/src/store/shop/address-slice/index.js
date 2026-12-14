import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api"), withCredentials: true });
const initialState = { isLoading: false, addressList: [] };

export const addNewAddress = createAsyncThunk("/addresses/addNewAddress", async (formData) => (await api.post("/shop/address/add", formData)).data);
export const fetchAllAddresses = createAsyncThunk("/addresses/fetchAllAddresses", async (userId) => (await api.get(`/shop/address/get/${userId}`)).data);
export const editaAddress = createAsyncThunk("/addresses/editaAddress", async ({ userId, addressId, formData }) => (await api.put(`/shop/address/update/${userId}/${addressId}`, formData)).data);
export const deleteAddress = createAsyncThunk("/addresses/deleteAddress", async ({ userId, addressId }) => (await api.delete(`/shop/address/delete/${userId}/${addressId}`)).data);

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addNewAddress.pending, (state) => { state.isLoading = true; })
      .addCase(addNewAddress.fulfilled, (state) => { state.isLoading = false; })
      .addCase(addNewAddress.rejected, (state) => { state.isLoading = false; })
      .addCase(fetchAllAddresses.pending, (state) => { state.isLoading = true; })
      .addCase(fetchAllAddresses.fulfilled, (state, action) => { state.isLoading = false; state.addressList = action.payload.data || []; })
      .addCase(fetchAllAddresses.rejected, (state) => { state.isLoading = false; state.addressList = []; });
  },
});
export default addressSlice.reducer;