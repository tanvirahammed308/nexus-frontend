
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import Image from "next/image";

import {
  FiPackage,
  FiTag,
  FiX,
  FiLoader,
  FiImage,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  createProduct,
  updateProduct,
  clearProductError,
} from "@/lib/features/products/productSlice";

import { fetchCategories } from "@/lib/features/categories/categorySlice";

import Alert from "@/components/ui/Alert";

import type { Product } from "@/types/product";

// -------------------- Types --------------------

interface ProductFormProps {
  product?: Product | null;
  onSuccess: () => void;
  onCancel: () => void;
}

interface ProductFormValues {
  name: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
}

type ProductWithCategory = Product;

// -------------------- Helpers --------------------

function getInitialForm(
  product?: Product | null,
): ProductFormValues {
  const productData = product as
    | ProductWithCategory
    | null
    | undefined;

  return {
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: String(product?.price ?? ""),
    stock: String(product?.stock ?? ""),
    categoryId: String(
      productData?.categoryId ??
        productData?.category?.id ??
        "",
    ),
  };
}

// -------------------- Product Form --------------------

export default function ProductForm({
  product,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const dispatch = useAppDispatch();

  // -------------------- Redux State --------------------

  const { isSaving, error } = useAppSelector(
    (state) => state.products,
  );

  const {
    categories,
    loading: categoriesLoading,
  } = useAppSelector((state) => state.categories);

  // -------------------- Local State --------------------

  const [formData, setFormData] = useState<ProductFormValues>(
    () => getInitialForm(product),
  );

  const [image, setImage] = useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState(
    product?.image ?? "",
  );

  const [validationError, setValidationError] = useState("");

  // -------------------- Fetch Categories --------------------

  useEffect(() => {
    void dispatch(fetchCategories());
  }, [dispatch]);

  // -------------------- Image Preview Cleanup --------------------

  useEffect(() => {
    if (!imagePreview.startsWith("blob:")) {
      return;
    }

    return () => {
      URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // -------------------- Input Change --------------------

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError("");
  }

  // -------------------- Image Selection --------------------

  function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setValidationError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setValidationError("Image size cannot exceed 5MB.");
      event.target.value = "";
      return;
    }

    setValidationError("");
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  // -------------------- Remove Selected Image --------------------

  function handleRemoveImage() {
    setImage(null);
    setImagePreview("");
  }

  // -------------------- Validation --------------------

  function validateForm(): boolean {
    const name = formData.name.trim();
    const price = Number(formData.price);
    const stock = Number(formData.stock);
    const categoryId = Number(formData.categoryId);

    if (name.length < 2) {
      setValidationError(
        "Product name must be at least 2 characters.",
      );
      return false;
    }

    if (!formData.categoryId) {
      setValidationError("Please select a product category.");
      return false;
    }

    if (
      !Number.isSafeInteger(categoryId) ||
      categoryId <= 0 ||
      !categories.some(
        (category) => Number(category.id) === categoryId,
      )
    ) {
      setValidationError(
        "Please select a valid product category.",
      );
      return false;
    }

    if (
      formData.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setValidationError("Please enter a valid product price.");
      return false;
    }

    if (
      formData.stock.trim() === "" ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      setValidationError("Please enter a valid stock quantity.");
      return false;
    }

    if (!product && !image) {
      setValidationError("Please select a product image.");
      return false;
    }

    return true;
  }

  // -------------------- Submit Product --------------------

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    setValidationError("");
    dispatch(clearProductError());

    if (!validateForm()) {
      return;
    }

    const data = new FormData();

    data.append("name", formData.name.trim());
    data.append("description", formData.description.trim());
    data.append("price", String(Number(formData.price)));
    data.append("stock", String(Number(formData.stock)));

    // Send the selected category ID.
    data.append(
      "categoryId",
      String(Number(formData.categoryId)),
    );

    if (image) {
      data.append("image", image);
    }

    try {
      if (product) {
        await dispatch(
          updateProduct({
            id: product.id,
            data,
          }),
        ).unwrap();
      } else {
        await dispatch(createProduct(data)).unwrap();
      }

      onSuccess();
    } catch {
      // Redux error is displayed in the form.
    }
  }

  // -------------------- UI --------------------

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Validation Error */}

      {validationError && (
        <Alert
          type="error"
          message={validationError}
          onClose={() => setValidationError("")}
        />
      )}

      {/* API Error */}

      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => dispatch(clearProductError())}
        />
      )}

      {/* Product Image */}

      <div>
        <label className="mb-2 block text-sm font-semibold text-[#2B426A]">
          Product Image {!product && "*"}
        </label>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 p-5 transition hover:bg-sky-50">
          {imagePreview ? (
            <div className="relative h-40 w-full max-w-xs overflow-hidden rounded-lg">
              <Image
                src={imagePreview}
                alt="Product preview"
                fill
                unoptimized
                sizes="320px"
                className="object-contain"
              />
            </div>
          ) : (
            <>
              <FiImage
                size={38}
                className="text-[#01A6E4]"
              />

              <p className="mt-2 text-sm font-medium text-[#2B426A]">
                Click to upload product image
              </p>

              <p className="mt-1 text-xs text-gray-400">
                PNG, JPG, WEBP (Max 5MB)
              </p>
            </>
          )}

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleImageChange}
            disabled={isSaving}
            className="hidden"
          />
        </label>

        {imagePreview && (
          <button
            type="button"
            onClick={handleRemoveImage}
            disabled={isSaving}
            className="mt-2 flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 disabled:opacity-50"
          >
            <FiX size={14} />
            Remove image preview
          </button>
        )}
      </div>

      {/* Product Name */}

      <div>
        <label
          htmlFor="product-name"
          className="mb-2 block text-sm font-semibold text-[#2B426A]"
        >
          Product Name *
        </label>

        <input
          id="product-name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter product name"
          required
          minLength={2}
          disabled={isSaving}
          className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
        />
      </div>

      {/* Category Dropdown */}

      <div>
        <label
          htmlFor="product-category"
          className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#2B426A]"
        >
          <FiTag />
          Product Category *
        </label>

        <select
          id="product-category"
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
          required
          disabled={isSaving || categoriesLoading}
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
        >
          <option value="">
            {categoriesLoading
              ? "Loading categories..."
              : "Select a category"}
          </option>

          {categories.map((category) => (
            <option
              key={category.id}
              value={String(category.id)}
            >
              {category.name}
            </option>
          ))}
        </select>

        {!categoriesLoading && categories.length === 0 && (
          <p className="mt-2 text-xs text-red-500">
            No categories found. Please create a category first.
          </p>
        )}
      </div>

      {/* Product Description */}

      <div>
        <label
          htmlFor="product-description"
          className="mb-2 block text-sm font-semibold text-[#2B426A]"
        >
          Description
        </label>

        <textarea
          id="product-description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Write product description..."
          rows={4}
          disabled={isSaving}
          className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
        />
      </div>

      {/* Price and Stock */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="product-price"
            className="mb-2 block text-sm font-semibold text-[#2B426A]"
          >
            Price *
          </label>

          <input
            id="product-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            placeholder="0.00"
            required
            disabled={isSaving}
            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
          />
        </div>

        <div>
          <label
            htmlFor="product-stock"
            className="mb-2 block text-sm font-semibold text-[#2B426A]"
          >
            Stock *
          </label>

          <input
            id="product-stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={formData.stock}
            onChange={handleChange}
            placeholder="0"
            required
            disabled={isSaving}
            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
          />
        </div>
      </div>

      {/* Action Buttons */}

      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <FiX size={17} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            isSaving ||
            categoriesLoading ||
            categories.length === 0
          }
          className="flex items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#008fc7] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? (
            <>
              <FiLoader className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <FiPackage size={17} />
              {product ? "Update Product" : "Create Product"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
