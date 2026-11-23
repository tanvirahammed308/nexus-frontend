import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/Axios";
import type {
  Product,
  UpdateProductPayload,
} from "@/types/product";

interface ProductState {
  products: Product[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

interface CreateProductResponse {
  message: string;
  product: Product;
}

interface UpdateProductResponse {
  message: string;
  updatedProduct: Product;
}

interface DeleteProductResponse {
  message: string;
  deletedProduct: Product;
}

const initialState: ProductState = {
  products: [],
  isLoading: false,
  isSaving: false,
  error: null,
};

// Fetch all products
export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  { rejectValue: string }
>("products/fetchProducts", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<Product[]>("/products");
    return response.data;
  } catch {
    return rejectWithValue("Failed to fetch products.");
  }
});

// Create product
export const createProduct = createAsyncThunk<
  Product,
  FormData,
  { rejectValue: string }
>("products/createProduct", async (formData, { rejectWithValue }) => {
  try {
    const response = await api.post<CreateProductResponse>(
      "/products",
      formData
    );

    return response.data.product;
  } catch {
    return rejectWithValue("Failed to create product.");
  }
});

// Update product
export const updateProduct = createAsyncThunk<
  Product,
  UpdateProductPayload,
  { rejectValue: string }
>("products/updateProduct", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await api.patch<UpdateProductResponse>(
      `/products/${id}`,
      data
    );

    return response.data.updatedProduct;
  } catch {
    return rejectWithValue("Failed to update product.");
  }
});

// Delete product
export const deleteProduct = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>("products/deleteProduct", async (id, { rejectWithValue }) => {
  try {
    await api.delete<DeleteProductResponse>(`/products/${id}`);
    return id;
  } catch {
    return rejectWithValue("Failed to delete product.");
  }
});

const productSlice = createSlice({
  name: "products",
  initialState,

  reducers: {
    clearProductError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Fetch products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Something went wrong.";
      })

      // Create product
      .addCase(createProduct.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.isSaving = false;
        state.products.unshift(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? "Failed to create product.";
      })

      // Update product
      .addCase(updateProduct.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.isSaving = false;

        const index = state.products.findIndex(
          (product) => product.id === action.payload.id
        );

        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload ?? "Failed to update product.";
      })

      // Delete product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(
          (product) => product.id !== action.payload
        );
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to delete product.";
      });
  },
});

export const { clearProductError } = productSlice.actions;

export default productSlice.reducer;