
import {
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import axios from "axios";

import api from "@/lib/Axios";

export interface WishlistProduct {
  id: number;
  name: string;
  price: number;
  image?: string | null;
  description?: string | null;
}

export interface WishlistItem {
  id: number;
  userId: number;
  productId: number;
  product: WishlistProduct;
  createdAt: string;
}

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: WishlistState = {
  items: [],
  loading: false,
  saving: false,
  error: null,
};

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  return "Something went wrong";
};

// Fetch wishlist
export const fetchWishlist = createAsyncThunk<
  WishlistItem[],
  void,
  { rejectValue: string }
>("wishlist/fetch", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<WishlistItem[]>("/wishlist");
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Add product
export const addToWishlist = createAsyncThunk<
  WishlistItem,
  number,
  { rejectValue: string }
>("wishlist/add", async (productId, { rejectWithValue }) => {
  try {
    const response = await api.post<WishlistItem>(
      "/wishlist",
      { productId },
    );

    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Remove product
export const removeFromWishlist = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("wishlist/remove", async (productId, { rejectWithValue }) => {
  try {
    await api.delete(`/wishlist/${productId}`);
    return productId;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlistError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to load wishlist";
      })

      // Add
      .addCase(addToWishlist.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(addToWishlist.fulfilled, (state, action) => {
        state.saving = false;

        const alreadyExists = state.items.some(
          (item) => item.productId === action.payload.productId,
        );

        if (!alreadyExists) {
          state.items.unshift(action.payload);
        }
      })
      .addCase(addToWishlist.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? "Failed to add wishlist item";
      })

      // Remove
      .addCase(removeFromWishlist.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.filter(
          (item) => item.productId !== action.payload,
        );
      })
      .addCase(removeFromWishlist.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? "Failed to remove wishlist item";
      });
  },
});

export const { clearWishlistError } = wishlistSlice.actions;
export default wishlistSlice.reducer;
