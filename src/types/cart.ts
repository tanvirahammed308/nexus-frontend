export interface CartItem {
  productId: string;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
  stock: number;
}

export interface AddToCartPayload {
  productId: string;
  name: string;
  image: string | null;
  price: number;
  stock: number;
  quantity?: number;
}

export interface UpdateCartQuantityPayload {
  productId: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}