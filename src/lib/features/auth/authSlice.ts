
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";

import api from "@/lib/Axios";

export type UserRole = "USER" | "ADMIN";

export type AuthUser = {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

type AuthState = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  passwordLoading: boolean;
  passwordError: string | null;
};

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  passwordLoading: false,
  passwordError: null,
};

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    return message ?? error.message;
  }

  return "Something went wrong";
};

// Change Password
export const changePassword = createAsyncThunk<
  void,
  ChangePasswordPayload,
  { rejectValue: string }
>(
  "auth/changePassword",
  async (payload, { rejectWithValue }) => {
    try {
      await api.patch("/auth/change-password", payload);
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    setCredentials: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
    },

    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.passwordLoading = false;
      state.passwordError = null;
    },

    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    clearPasswordError: (state) => {
      state.passwordError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(changePassword.pending, (state) => {
        state.passwordLoading = true;
        state.passwordError = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.passwordLoading = false;
        state.passwordError = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.passwordLoading = false;
        state.passwordError =
          action.payload ?? "Failed to change password";
      });
  },
});

export const {
  setCredentials,
  logout,
  setAuthLoading,
  clearPasswordError,
} = authSlice.actions;

export default authSlice.reducer;
