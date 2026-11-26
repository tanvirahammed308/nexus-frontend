
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import api from "@/lib/Axios";
import type { Order, UpdateOrderPayload } from "@/types/order";

interface OrdersState {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
}

interface UpdateOrderResponse {
  message: string;
  order: Order;
}

interface DeleteOrderResponse {
  message: string;
}

const initialState: OrdersState = {
  orders: [],
  isLoading: false,
  error: null,
};

// Helper for API errors
const getErrorMessage = (error: unknown): string => {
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

        if (typeof message === "string") return message;
        if (Array.isArray(message)) return message.join(", ");
      }
    }
  }

  return "Something went wrong. Please try again.";
};

// Fetch All Orders (Admin)
export const fetchOrders = createAsyncThunk<
  Order[],
  void,
  { rejectValue: string }
>("orders/fetchOrders", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<Order[]>("/orders");
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Fetch Logged-in User's Orders
export const fetchMyOrders = createAsyncThunk<
  Order[],
  void,
  { rejectValue: string }
>("orders/fetchMyOrders", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<Order[]>("/orders/my-orders");
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Update Order
export const updateOrder = createAsyncThunk<
  Order,
  UpdateOrderPayload,
  { rejectValue: string }
>("orders/updateOrder", async ({ id, ...data }, { rejectWithValue }) => {
  try {
    const response = await api.patch<UpdateOrderResponse>(
      `/orders/${id}`,
      data
    );

    return response.data.order;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Delete Order
export const deleteOrder = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("orders/deleteOrder", async (id, { rejectWithValue }) => {
  try {
    await api.delete<DeleteOrderResponse>(`/orders/${id}`);
    return id;
  } catch (error: unknown) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    clearOrderError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Orders
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch orders.";
      })

      // Fetch My Orders
      .addCase(fetchMyOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch your orders.";
      })

      // Update Order
      .addCase(updateOrder.fulfilled, (state, action) => {
        const index = state.orders.findIndex(
          (order) => order.id === action.payload.id
        );

        if (index !== -1) {
          state.orders[index] = action.payload;
        }
      })

      // Delete Order
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter(
          (order) => order.id !== action.payload
        );
      });
  },
});

export const { clearOrderError } = orderSlice.actions;

export default orderSlice.reducer;
