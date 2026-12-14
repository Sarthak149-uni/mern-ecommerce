import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api"),
  withCredentials: true,
});

const initialState = { isLoading: false, searchResults: [], activeRequestId: null };

export const getSearchResults = createAsyncThunk(
  "/shop/getSearchResults",
  async (keyword) => {
    const response = await api.get(`/shop/search/${encodeURIComponent(keyword)}`);
    return response.data;
  }
);

const searchSlice = createSlice({
  name: "searchSlice",
  initialState,
  reducers: {
    resetSearchResults: (state) => {
      state.isLoading = false;
      state.searchResults = [];
      state.activeRequestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSearchResults.pending, (state, action) => {
        state.isLoading = true;
        state.activeRequestId = action.meta.requestId;
      })
      .addCase(getSearchResults.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.searchResults = action.payload.data || [];
        state.activeRequestId = null;
      })
      .addCase(getSearchResults.rejected, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.searchResults = [];
        state.activeRequestId = null;
      });
  },
});

export const { resetSearchResults } = searchSlice.actions;
export default searchSlice.reducer;
