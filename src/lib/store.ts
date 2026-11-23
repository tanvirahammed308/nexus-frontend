import { configureStore } from "@reduxjs/toolkit";

import authReducer from "@/lib/features/auth/authSlice";
import productReducer from "@/lib/features/products/productSlice";
import userReducer from "@/lib/features/users/userSlice";
import orderReducer from "@/lib/features/orders/orderSlice";


export const makeStore = () => {
  return configureStore({
    reducer: {
      auth: authReducer,
      products: productReducer,
       users: userReducer,
        orders: orderReducer,
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;

export type RootState = ReturnType<AppStore["getState"]>;

export type AppDispatch = AppStore["dispatch"];