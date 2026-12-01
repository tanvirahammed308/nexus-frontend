
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  CartItem,
  CartState,
  AddToCartPayload,
  UpdateCartQuantityPayload,
} from "@/types/cart";

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Restore cart from localStorage
    hydrateCart: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },

    addToCart: (
      state,
      action: PayloadAction<AddToCartPayload>,
    ) => {
      const product = action.payload;
      const quantity = product.quantity ?? 1;

      if (product.stock <= 0 || quantity < 1) {
        return;
      }

      const existingItem = state.items.find(
        (item) => item.productId === product.productId,
      );

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;

        if (newQuantity <= existingItem.stock) {
          existingItem.quantity = newQuantity;
        }

        return;
      }

      if (quantity <= product.stock) {
        const newItem: CartItem = {
          productId: product.productId,
          name: product.name,
          image: product.image,
          price: product.price,
          stock: product.stock,
          quantity,
        };

        state.items.push(newItem);
      }
    },

    removeFromCart: (
      state,
      action: PayloadAction<string>,
    ) => {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload,
      );
    },

    updateCartQuantity: (
      state,
      action: PayloadAction<UpdateCartQuantityPayload>,
    ) => {
      const item = state.items.find(
        (cartItem) =>
          cartItem.productId === action.payload.productId,
      );

      if (
        item &&
        action.payload.quantity >= 1 &&
        action.payload.quantity <= item.stock
      ) {
        item.quantity = action.payload.quantity;
      }
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  hydrateCart,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
