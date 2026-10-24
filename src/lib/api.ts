import api from "./Axios";



export interface Product {
  id: number | string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  image?: string | null;
  category?: string | { name?: string } | null;
}

export async function getProducts(): Promise<Product[]> {
  const response = await api.get<
    Product[] | { data: Product[] }
  >("/products");

  const result: unknown = response.data;

  if (Array.isArray(result)) {
    return result as Product[];
  }

  if (
    result &&
    typeof result === "object" &&
    "data" in result &&
    Array.isArray(result.data)
  ) {
    return result.data as Product[];
  }

  return [];
}
