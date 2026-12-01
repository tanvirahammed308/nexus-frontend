import { configureStore } from "@reduxjs/toolkit";

import authReducer from "@/lib/features/auth/authSlice";
import productReducer from "@/lib/features/products/productSlice";
import userReducer from "@/lib/features/users/userSlice";
import orderReducer from "@/lib/features/orders/orderSlice";
import addressReducer from "@/lib/features/addresses/addressSlice";
import wishlistReducer from "@/lib/features/wishlist/wishlistSlice";
import categoryReducer from "@/lib/features/categories/categorySlice";
import cartReducer from "@/lib/features/cart/cartSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      products: productReducer,
      users: userReducer,
      orders: orderReducer,
      addresses: addressReducer,
      wishlist: wishlistReducer,
      categories: categoryReducer,
      cart: cartReducer,
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;

export type RootState = ReturnType<AppStore["getState"]>;

export type AppDispatch = AppStore["dispatch"];
