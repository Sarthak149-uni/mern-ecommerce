import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// In production, call the same-origin Vercel /api rewrite so the auth cookie
// is first-party. Local development can still use VITE_API_URL.
const API_BASE_URL = import.meta.env.PROD
  ? "/api"
  : import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });

const initialState = { isAuthenticated: false, isLoading: true, user: null };

export const registerUser = createAsyncThunk("/auth/register", async (formData) => {
  const response = await api.post("/auth/register", formData);
  return response.data;
});
export const loginUser = createAsyncThunk("/auth/login", async (formData) => {
  const response = await api.post("/auth/login", formData);
  return response.data;
});
export const logoutUser = createAsyncThunk("/auth/logout", async () => {
  const response = await api.post("/auth/logout");
  return response.data;
});
export const checkAuth = createAsyncThunk("/auth/checkauth", async () => {
  const response = await api.get("/auth/check-auth", {
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" },
  });
  return response.data;
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => { state.isLoading = true; })
      .addCase(registerUser.fulfilled, (state) => { state.isLoading = false; state.user = null; state.isAuthenticated = false; })
      .addCase(registerUser.rejected, (state) => { state.isLoading = false; state.user = null; state.isAuthenticated = false; })
      .addCase(loginUser.pending, (state) => { state.isLoading = true; })
      .addCase(loginUser.fulfilled, (state, action) => { state.isLoading = false; state.user = action.payload.success ? action.payload.user : null; state.isAuthenticated = Boolean(action.payload.success); })
      .addCase(loginUser.rejected, (state) => { state.isLoading = false; state.user = null; state.isAuthenticated = false; })
      .addCase(checkAuth.pending, (state) => { state.isLoading = true; })
      .addCase(checkAuth.fulfilled, (state, action) => { state.isLoading = false; state.user = action.payload.success ? action.payload.user : null; state.isAuthenticated = Boolean(action.payload.success); })
      .addCase(checkAuth.rejected, (state) => { state.isLoading = false; state.user = null; state.isAuthenticated = false; })
      .addCase(logoutUser.fulfilled, (state) => { state.isLoading = false; state.user = null; state.isAuthenticated = false; });
  },
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;