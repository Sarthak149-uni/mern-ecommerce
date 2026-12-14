import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api"),
  withCredentials: true,
});

const initialState = {
  isLoading: false,
  wishlist: [],
  wishlistIds: [],
  recentlyViewed: [],
  recommendations: [],
  error: null,
};

export const fetchPersonalization = createAsyncThunk(
  "shopPersonalization/fetch",
  async () => {
    const response = await api.get("/shop/personalization");
    return response.data.data;
  }
);

export const toggleWishlist = createAsyncThunk(
  "shopPersonalization/toggleWishlist",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shop/personalization/wishlist/${productId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to update your wishlist.");
    }
  }
);

export const trackRecentlyViewed = createAsyncThunk(
  "shopPersonalization/trackRecentlyViewed",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/shop/personalization/recently-viewed/${productId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to save browsing activity.");
    }
  }
);

const personalizationSlice = createSlice({
  name: "shopPersonalization",
  initialState,
  reducers: {
    clearPersonalization: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPersonalization.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPersonalization.fulfilled, (state, action) => {
        state.isLoading = false;
        state.wishlist = action.payload.wishlist || [];
        state.wishlistIds = action.payload.wishlistIds || [];
        state.recentlyViewed = action.payload.recentlyViewed || [];
        state.recommendations = action.payload.recommendations || [];
      })
      .addCase(fetchPersonalization.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Unable to load shopping preferences.";
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        const { productId, wishlisted } = action.payload;
        state.wishlistIds = wishlisted
          ? [...new Set([...state.wishlistIds, productId])]
          : state.wishlistIds.filter((id) => id !== productId);
        if (!wishlisted) state.wishlist = state.wishlist.filter((product) => String(product._id) !== productId);
      })
      .addCase(trackRecentlyViewed.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearPersonalization } = personalizationSlice.actions;
export default personalizationSlice.reducer;
