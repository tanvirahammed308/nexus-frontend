
import {
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import axios from "axios";

import api from "@/lib/Axios";

import type {
  Address,
  AddressPayload,
  AddressState,
} from "@/types/address";

// Initial state
const initialState: AddressState = {
  addresses: [],
  loading: false,
  saving: false,
  error: null,
};

// Error handler
const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  return "Something went wrong";
};

// Fetch all addresses
export const fetchAddresses = createAsyncThunk<
  Address[],
  void,
  { rejectValue: string }
>(
  "addresses/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<Address[]>("/addresses");

      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

// Create address
export const createAddress = createAsyncThunk<
  Address,
  AddressPayload,
  { rejectValue: string }
>(
  "addresses/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post<Address>(
        "/addresses",
        payload,
      );

      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

// Update address
export const updateAddress = createAsyncThunk<
  Address,
  {
    id: number;
    data: Partial<AddressPayload>;
  },
  { rejectValue: string }
>(
  "addresses/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.patch<Address>(
        `/addresses/${id}`,
        data,
      );

      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

// Delete address
export const deleteAddress = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>(
  "addresses/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/addresses/${id}`);

      return id;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

// Address slice
const addressSlice = createSlice({
  name: "addresses",
  initialState,
  reducers: {
    clearAddressError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchAddresses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.loading = false;
        state.addresses = action.payload;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? "Failed to load addresses";
      })

      // Create
      .addCase(createAddress.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        state.saving = false;

        if (action.payload.isDefault) {
          state.addresses = state.addresses.map(
            (address) => ({
              ...address,
              isDefault: false,
            }),
          );
        }

        state.addresses.unshift(action.payload);
      })
      .addCase(createAddress.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload ?? "Failed to create address";
      })

      // Update
      .addCase(updateAddress.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.saving = false;

        if (action.payload.isDefault) {
          state.addresses = state.addresses.map(
            (address) => ({
              ...address,
              isDefault: false,
            }),
          );
        }

        state.addresses = state.addresses.map(
          (address) =>
            address.id === action.payload.id
              ? action.payload
              : address,
        );
      })
      .addCase(updateAddress.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload ?? "Failed to update address";
      })

      // Delete
      .addCase(deleteAddress.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.saving = false;

        state.addresses = state.addresses.filter(
          (address) => address.id !== action.payload,
        );
      })
      .addCase(deleteAddress.rejected, (state, action) => {
        state.saving = false;
        state.error =
          action.payload ?? "Failed to delete address";
      });
  },
});

export const { clearAddressError } = addressSlice.actions;

export default addressSlice.reducer;
