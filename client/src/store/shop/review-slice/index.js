import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api", withCredentials: true });
const initialState = { isLoading: false, reviews: [] };

export const addReview = createAsyncThunk("/order/addReview", async (formdata) => (await api.post("/shop/review/add", formdata)).data);
export const getReviews = createAsyncThunk("/order/getReviews", async (id) => (await api.get(`/shop/review/${id}`)).data);

const reviewSlice = createSlice({
  name: "reviewSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getReviews.pending, (state) => { state.isLoading = true; })
      .addCase(getReviews.fulfilled, (state, action) => { state.isLoading = false; state.reviews = action.payload.data || []; })
      .addCase(getReviews.rejected, (state) => { state.isLoading = false; state.reviews = []; });
  },
});
export default reviewSlice.reducer;