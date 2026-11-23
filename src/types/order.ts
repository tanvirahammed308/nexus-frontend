
export interface Order {
  id: number;
  total: number;
  status: string;
  shippingAddress: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateOrderPayload {
  id: number;
  status?: string;
  total?: number;
  shippingAddress?: string | null;
}
