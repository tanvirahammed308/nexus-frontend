
import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import api from "@/lib/Axios";
import type { User, UpdateUserPayload } from "@/types/user";

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

interface UserState {
  users: User[];
  isLoading: boolean;
  error: string | null;
  passwordLoading: boolean;
  passwordError: string | null;
}

const initialState: UserState = {
  users: [],
  isLoading: false,
  error: null,
  passwordLoading: false,
  passwordError: null,
};

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = error.response;

    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data
      ) {
        const message = data.message;

        if (typeof message === "string") {
          return message;
        }

        if (
          Array.isArray(message) &&
          message.every((item) => typeof item === "string")
        ) {
          return message.join(", ");
        }
      }
    }
  }

  return "Something went wrong.";
}

// GET ALL USERS
export const fetchUsers = createAsyncThunk<
  User[],
  void,
  { rejectValue: string }
>(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<User[]>("/users");
      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

// UPDATE USER
export const updateUser = createAsyncThunk<
  User,
  UpdateUserPayload,
  { rejectValue: string }
>(
  "users/updateUser",
  async ({ id, ...data }, { rejectWithValue }) => {
    try {
      const response = await api.patch<{
        message: string;
        updatedUser: User;
      }>(`/users/${id}`, data);

      return response.data.updatedUser;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

// DELETE USER
export const deleteUser = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "users/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/users/${id}`);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

// CHANGE PASSWORD
export const changePassword = createAsyncThunk<
  void,
  ChangePasswordPayload,
  { rejectValue: string }
>(
  "users/changePassword",
  async (payload, { rejectWithValue }) => {
    try {
      await api.patch(
        "/users/change-password",
        payload,
      );
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const userSlice = createSlice({
  name: "users",
  initialState,

  reducers: {
    clearUserError: (state) => {
      state.error = null;
    },

    clearPasswordError: (state) => {
      state.passwordError = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch users
      .addCase(fetchUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.payload ?? "Failed to fetch users.";
      })

      // Update user
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex(
          (user) => user.id === action.payload.id,
        );

        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })

      // Delete user
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter(
          (user) => user.id !== action.payload,
        );
      })

      // Change password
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
          action.payload ?? "Failed to change password.";
      });
  },
});

export const {
  clearUserError,
  clearPasswordError,
} = userSlice.actions;

export default userSlice.reducer;
