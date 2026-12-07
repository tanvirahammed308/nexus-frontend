
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  createdAt: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  stock: number;
  image: File | null;
}

export interface UpdateProductPayload {
  id: number;
  data: FormData;
}
