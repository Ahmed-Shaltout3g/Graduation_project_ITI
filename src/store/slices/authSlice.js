// store/slices/authSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api.js";

// API endpoints
// const API_URL = "https://ecommerce.routemisr.com/api/v1/auth";
const API_URL = import.meta.env.VITE_HOST_BACKEND_URL;

// Register thunk
export const registerUser = createAsyncThunk(
    "auth/register",
    async (userData, { rejectWithValue }) => {
        try {
            console.log("shaltout");
            
            const response = await axios.post(`${API_URL}/users/`, userData);
            console.log(response);
            localStorage.setItem("FirstName", response.data.first_name);
            return response.data;
            
        } catch (error) {
            console.log("error");
            console.log(error);
            return rejectWithValue(error);

export const registerUser = createAsyncThunk("auth/registerUser", async (userData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/auth/users/", userData);
    return response.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return rejectWithValue(err.response.data);
    } else {
      return rejectWithValue({ detail: err.message });
    }
  }
});

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => true);

// --- Slice ---
const initialState = {
  user: null,
  token: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentUser: (state, action) => {
      state.user = action.payload.user || null;
      state.token = action.payload.token || null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Login ---
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.access;
        state.user = action.payload.user || null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || { detail: "Login failed" };
      })

      // --- Register ---
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || { detail: "Registration failed" };
      })

      // --- Logout ---
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.error = null;
      });
  },
});

export const { clearError, setCurrentUser } = authSlice.actions;
export default authSlice.reducer;
