import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.PROD ? "/api" : import.meta.env.VITE_API_URL || "http://localhost:5000/api", withCredentials: true });
const initialState = { isLoading: false, featureImageList: [] };

export const getFeatureImages = createAsyncThunk("/order/getFeatureImages", async () => (await api.get("/common/feature/get")).data);
export const addFeatureImage = createAsyncThunk("/order/addFeatureImage", async (image) => (await api.post("/common/feature/add", { image })).data);

const commonSlice = createSlice({
  name: "commonSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getFeatureImages.pending, (state) => { state.isLoading = true; })
      .addCase(getFeatureImages.fulfilled, (state, action) => { state.isLoading = false; state.featureImageList = action.payload.data || []; })
      .addCase(getFeatureImages.rejected, (state) => { state.isLoading = false; state.featureImageList = []; });
  },
});
export default commonSlice.reducer;