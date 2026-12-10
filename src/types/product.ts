
export interface ProductCategory {
  id: number;
  name: string;
  slug?: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  categoryId: number | null;
  category?: ProductCategory | null;
  createdAt: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  stock: number;
  image: File | null;
  categoryId: number | null;
}

export interface UpdateProductPayload {
  id: number;
  data: FormData;
}
