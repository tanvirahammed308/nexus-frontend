
import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { AxiosError } from "axios";

import api from "@/lib/Axios";

import type {
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from "@/types/category";

interface ApiErrorResponse {
  message?: string | string[];
}

export interface CategoryState {
  categories: Category[];
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: CategoryState = {
  categories: [],
  loading: false,
  saving: false,
  error: null,
};

function getErrorMessage(error: unknown): string {
  const axiosError = error as AxiosError<ApiErrorResponse>;

  const message = axiosError.response?.data?.message;

  if (Array.isArray(message)) {
    return message.join(", ");
  }

  if (typeof message === "string") {
    return message;
  }

  return axiosError.message || "Something went wrong.";
}

// Get all categories
export const fetchCategories = createAsyncThunk<
  Category[],
  void,
  { rejectValue: string }
>("categories/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<Category[]>("/categories");
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Create category
export const createCategory = createAsyncThunk<
  Category,
  CreateCategoryPayload,
  { rejectValue: string }
>("categories/create", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post<Category>(
      "/categories",
      payload
    );

    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Update category
export const updateCategory = createAsyncThunk<
  Category,
  UpdateCategoryPayload,
  { rejectValue: string }
>("categories/update", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.patch<Category>(
      `/categories/${id}`,
      data
    );

    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Delete category
export const deleteCategory = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("categories/delete", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/categories/${id}`);
    return id;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    clearCategoryError(state) {
      state.error = null;
    },

    setCategories(state, action: PayloadAction<Category[]>) {
      state.categories = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch categories
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? "Failed to load categories.";
      })

      // Create category
      .addCase(createCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.saving = false;
        state.categories.unshift(action.payload);
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload ?? "Failed to create category.";
      })

      // Update category
      .addCase(updateCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.saving = false;

        const index = state.categories.findIndex(
          (category) => category.id === action.payload.id
        );

        if (index !== -1) {
          state.categories[index] = action.payload;
        }
      })
      .addCase(updateCategory.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload ?? "Failed to update category.";
      })

      // Delete category
      .addCase(deleteCategory.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.saving = false;

        state.categories = state.categories.filter(
          (category) => category.id !== action.payload
        );
      })
      .addCase(deleteCategory.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload ?? "Failed to delete category.";
      });
  },
});

export const { clearCategoryError, setCategories } =
  categorySlice.actions;

export default categorySlice.reducer;
