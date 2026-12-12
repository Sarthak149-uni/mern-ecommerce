import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api", withCredentials: true });
const initialState = { isLoading: false, searchResults: [] };

export const getSearchResults = createAsyncThunk("/order/getSearchResults", async (keyword) => (await api.get(`/shop/search/${encodeURIComponent(keyword)}`)).data);

const searchSlice = createSlice({
  name: "searchSlice",
  initialState,
  reducers: { resetSearchResults: (state) => { state.searchResults = []; } },
  extraReducers: (builder) => {
    builder
      .addCase(getSearchResults.pending, (state) => { state.isLoading = true; })
      .addCase(getSearchResults.fulfilled, (state, action) => { state.isLoading = false; state.searchResults = action.payload.data || []; })
      .addCase(getSearchResults.rejected, (state) => { state.isLoading = false; state.searchResults = []; });
  },
});
export const { resetSearchResults } = searchSlice.actions;
export default searchSlice.reducer;