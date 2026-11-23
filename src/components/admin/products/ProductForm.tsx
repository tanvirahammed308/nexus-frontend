
"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";

import {
  FiUploadCloud,
  FiImage,
  FiX,
  FiPackage,
  FiLoader,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  createProduct,
  updateProduct,
  clearProductError,
} from "@/lib/features/products/productSlice";

import Alert from "@/components/ui/Alert";

import type { Product } from "@/types/product";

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
}

export default function ProductForm({
  product,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const dispatch = useAppDispatch();

  const { isSaving, error } = useAppSelector(
    (state) => state.products
  );

  const [formData, setFormData] = useState<ProductFormValues>({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product ? String(product.price) : "",
    stock: product ? String(product.stock) : "",
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const [preview, setPreview] = useState<string | null>(
    product?.image ?? null
  );

  const [validationError, setValidationError] = useState("");

  // Cleanup blob preview URLs
  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Handle input changes
  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Handle image selection
  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setValidationError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setValidationError("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setValidationError("");
    setSelectedImage(file);

    const imageUrl = URL.createObjectURL(file);
    setPreview((previous) => {
      if (previous?.startsWith("blob:")) {
        URL.revokeObjectURL(previous);
      }

      return imageUrl;
    });
  }

  // Remove newly selected image
  function handleRemoveImage() {
    setSelectedImage(null);

    setPreview(product?.image ?? null);

    const fileInput = document.getElementById(
      "product-image"
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }
  }

  // Validate form
  function validateForm(): boolean {
    if (formData.name.trim().length < 3) {
      setValidationError("Product name must be at least 3 characters.");
      return false;
    }

    if (formData.description.trim().length < 10) {
      setValidationError(
        "Description must be at least 10 characters."
      );
      return false;
    }

    const price = Number(formData.price);
    const stock = Number(formData.stock);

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
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setValidationError("Please enter a valid stock quantity.");
      return false;
    }

    return true;
  }

  // Submit Product
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setValidationError("");
    dispatch(clearProductError());

    if (!validateForm()) return;

    const data = new FormData();

    data.append("name", formData.name.trim());
    data.append("description", formData.description.trim());
    data.append("price", String(Number(formData.price)));
    data.append("stock", String(Number(formData.stock)));

    if (selectedImage) {
      data.append("image", selectedImage);
    }

    try {
      if (product) {
        await dispatch(
          updateProduct({
            id: product.id,
            data,
          })
        ).unwrap();
      } else {
        await dispatch(createProduct(data)).unwrap();
      }

      onSuccess();
    } catch {
      // Redux error is displayed below.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error Alerts */}
      {validationError && (
        <Alert
          type="warning"
          message={validationError}
          onClose={() => setValidationError("")}
        />
      )}

      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => dispatch(clearProductError())}
        />
      )}

      {/* Image Upload Section */}
      <div>
        <label className="mb-3 block text-sm font-semibold text-[#2B426A]">
          Product Image
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Image Preview */}
          <div className="relative flex min-h-52 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-gray-50">
            {preview ? (
              <>
                <Image
                  src={preview}
                  alt="Product preview"
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-contain p-3"
                />

                <div className="absolute right-3 top-3 z-10">
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="rounded-full bg-red-500 p-2 text-white shadow-md transition hover:bg-red-600"
                    aria-label="Remove selected image"
                  >
                    <FiX size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-3 p-6 text-center">
                <div className="rounded-full bg-sky-100 p-4 text-[#01A6E4]">
                  <FiImage size={30} />
                </div>

                <div>
                  <p className="font-medium text-[#2B426A]">
                    Image Preview
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Your image will appear here
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Upload Area */}
          <label
            htmlFor="product-image"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 p-6 text-center transition hover:border-[#01A6E4] hover:bg-sky-50"
          >
            <div className="mb-3 rounded-full bg-white p-4 text-[#01A6E4] shadow-sm">
              <FiUploadCloud size={30} />
            </div>

            <p className="font-semibold text-[#2B426A]">
              Click to upload image
            </p>

            <p className="mt-2 text-xs text-gray-500">
              JPG, PNG or WEBP
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Maximum file size: 5MB
            </p>

            {selectedImage && (
              <p className="mt-3 max-w-full truncate text-xs font-medium text-[#01A6E4]">
                {selectedImage.name}
              </p>
            )}

            <input
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Product Name */}
      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-semibold text-[#2B426A]"
        >
          Product Name *
        </label>

        <input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter product name"
          required
          minLength={3}
          className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100"
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm font-semibold text-[#2B426A]"
        >
          Description *
        </label>

        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Write a detailed product description..."
          required
          minLength={10}
          rows={4}
          className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100"
        />
      </div>

      {/* Price and Stock */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="price"
            className="mb-2 block text-sm font-semibold text-[#2B426A]"
          >
            Price  *
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium text-gray-500">
              
            </span>

            <input
              id="price"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
              placeholder="0.00"
              required
              min="0"
              step="0.01"
              className="w-full rounded-lg border border-gray-200 py-3 pl-9 pr-4 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="stock"
            className="mb-2 block text-sm font-semibold text-[#2B426A]"
          >
            Stock Quantity *
          </label>

          <div className="relative">
            <FiPackage className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              id="stock"
              name="stock"
              type="number"
              value={formData.stock}
              onChange={handleChange}
              placeholder="0"
              required
              min="0"
              step="1"
              className="w-full rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSaving}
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
