
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ChangeEvent } from "react";

import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiX,
  FiPackage,
  FiChevronLeft,
  FiChevronRight,
  FiArrowLeft,
  FiSearch,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  fetchProducts,
  deleteProduct,
  clearProductError,
} from "@/lib/features/products/productSlice";

import ProductForm from "@/components/admin/products/ProductForm";
import AdminGuard from "@/components/auth/AdminGuard";
import Alert from "@/components/ui/Alert";

import type { Product } from "@/types/product";

// -------------------- Product Image --------------------

function ProductImage({
  src,
  alt,
}: {
  src: string | null | undefined;
  alt: string;
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-gray-100 text-gray-400">
        <FiPackage size={22} />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={48}
      height={48}
      unoptimized
      onError={() => setHasError(true)}
      className="h-12 w-12 shrink-0 rounded-lg border bg-gray-50 object-cover"
    />
  );
}

// -------------------- Products Page Content --------------------

function ProductsPageContent() {
  const dispatch = useAppDispatch();

  const { products, isLoading, error } = useAppSelector(
    (state) => state.products
  );

  // Product modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  // Alert state
  const [success, setSuccess] = useState("");

  // Delete modal states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Search state
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // -------------------- Fetch Products --------------------

  useEffect(() => {
    void dispatch(fetchProducts());
  }, [dispatch]);

  // -------------------- Search Products --------------------

  const filteredProducts = useMemo(() => {
    const searchValue = searchTerm.trim().toLowerCase();

    if (!searchValue) {
      return products;
    }

    return products.filter((product) => {
      const searchableValues = [
        product.name,
        product.description,
        String(product.price),
        String(product.stock),
      ];

      return searchableValues.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(searchValue)
      );
    });
  }, [products, searchTerm]);

  // -------------------- Pagination --------------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * itemsPerPage;

    return filteredProducts.slice(
      startIndex,
      startIndex + itemsPerPage
    );
  }, [filteredProducts, safeCurrentPage, itemsPerPage]);

  const startItem =
    filteredProducts.length === 0
      ? 0
      : (safeCurrentPage - 1) * itemsPerPage + 1;

  const endItem = Math.min(
    safeCurrentPage * itemsPerPage,
    filteredProducts.length
  );

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, index) => index + 1),
    [totalPages]
  );

  // -------------------- Search Handler --------------------

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  }

  function handleClearSearch() {
    setSearchTerm("");
    setCurrentPage(1);
  }

  // -------------------- Add Product --------------------

  function handleAddProduct() {
    dispatch(clearProductError());
    setEditingProduct(null);
    setSuccess("");
    setIsModalOpen(true);
  }

  // -------------------- Edit Product --------------------

  function handleEditProduct(product: Product) {
    dispatch(clearProductError());
    setEditingProduct(product);
    setSuccess("");
    setIsModalOpen(true);
  }

  // -------------------- Close Product Modal --------------------

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingProduct(null);
    dispatch(clearProductError());
  }

  // -------------------- Form Success --------------------

  function handleFormSuccess() {
    setIsModalOpen(false);
    setEditingProduct(null);

    setSuccess(
      editingProduct
        ? "Product updated successfully!"
        : "Product created successfully!"
    );

    setCurrentPage(1);

    void dispatch(fetchProducts());
  }

  // -------------------- Delete Product --------------------

  function handleDeleteProduct(product: Product) {
    setSuccess("");
    dispatch(clearProductError());

    setSelectedProduct(product);
    setIsDeleteModalOpen(true);
  }

  // Close Delete Modal
  function handleCloseDeleteModal() {
    if (isDeleting) return;

    setIsDeleteModalOpen(false);
    setSelectedProduct(null);
  }

  // Confirm Delete
  async function confirmDeleteProduct() {
    if (!selectedProduct || isDeleting) return;

    setIsDeleting(true);
    setSuccess("");
    dispatch(clearProductError());

    try {
      await dispatch(deleteProduct(selectedProduct.id)).unwrap();

      setIsDeleteModalOpen(false);
      setSelectedProduct(null);
      setSuccess("Product deleted successfully!");
    } catch {
      setIsDeleteModalOpen(false);
      setSelectedProduct(null);
    } finally {
      setIsDeleting(false);
    }
  }

  // -------------------- Refresh Products --------------------

  async function handleRefresh() {
    setSuccess("");
    dispatch(clearProductError());

    try {
      await dispatch(fetchProducts()).unwrap();
      setCurrentPage(1);
    } catch {
      // Error handled by Redux state
    }
  }

  // -------------------- Items Per Page --------------------

  function handleItemsPerPageChange(
    event: ChangeEvent<HTMLSelectElement>
  ) {
    setItemsPerPage(Number(event.target.value));
    setCurrentPage(1);
  }

  // -------------------- Pagination Controls --------------------

  function handlePreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function handleNextPage() {
    setCurrentPage((page) =>
      Math.min(totalPages, page + 1)
    );
  }

  // -------------------- UI --------------------

  return (
    <div className="min-h-screen space-y-6 p-4 md:p-8">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          {/* Back to Dashboard */}
          <Link
            href="/admin/dashboard"
            className="mb-4 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:bg-sky-50 hover:text-[#01A6E4]"
          >
            <FiArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold text-[#2B426A] md:text-3xl">
            Products Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your products, prices, stock and images.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-lg border px-4 py-3 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <FiRefreshCw
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleAddProduct}
            className="flex items-center gap-2 rounded-lg bg-[#01A6E4] px-4 py-3 font-medium text-white hover:opacity-90"
          >
            <FiPlus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* Success Alert */}
      {success && (
        <Alert
          type="success"
          message={success}
          onClose={() => setSuccess("")}
        />
      )}

      {/* Error Alert */}
      {error && !isModalOpen && (
        <Alert
          type="error"
          message={error}
          onClose={() => dispatch(clearProductError())}
        />
      )}

      {/* Product Count */}
      <div className="flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm">
        <div className="rounded-lg bg-sky-100 p-3 text-[#01A6E4]">
          <FiPackage size={25} />
        </div>

        <div>
          <p className="text-sm text-gray-500">
            Total Products
          </p>

          <h2 className="text-2xl font-bold text-[#2B426A]">
            {products.length}
          </h2>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

        {/* Table Header */}
        <div className="flex flex-col gap-4 border-b p-5 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <h2 className="text-lg font-semibold text-[#2B426A]">
              All Products
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Showing {startItem}-{endItem} of {filteredProducts.length} products
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <FiSearch
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-red-500"
                >
                  <FiX size={18} />
                </button>
              )}
            </div>

            {/* Items Per Page */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <label htmlFor="itemsPerPage">
                Show:
              </label>

              <select
                id="itemsPerPage"
                value={itemsPerPage}
                onChange={handleItemsPerPageChange}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-[#01A6E4]"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

          </div>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />
          </div>
        ) : products.length === 0 ? (

          /* Empty State */
          <div className="flex min-h-60 flex-col items-center justify-center gap-3 text-gray-500">
            <FiPackage size={40} />

            <p>No products found.</p>

            <button
              type="button"
              onClick={handleAddProduct}
              className="font-medium text-[#01A6E4]"
            >
              Add your first product
            </button>
          </div>

        ) : filteredProducts.length === 0 ? (

          /* Search Empty State */
          <div className="flex min-h-60 flex-col items-center justify-center gap-3 px-4 text-center text-gray-500">
            <FiSearch size={40} />

            <h3 className="text-lg font-semibold text-[#2B426A]">
              No matching products found
            </h3>

            <p className="text-sm">
              No products match &quot;{searchTerm}&quot;.
            </p>

            <button
              type="button"
              onClick={handleClearSearch}
              className="rounded-lg bg-[#01A6E4] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2B426A]"
            >
              Clear Search
            </button>
          </div>

        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-187.5 text-left">

                <thead className="bg-gray-50 text-sm text-gray-600">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {paginatedProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-50"
                    >

                      {/* Product Information */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">

                          <ProductImage
                            src={product.image}
                            alt={product.name}
                          />

                          <div className="min-w-0">
                            <p className="font-medium text-[#2B426A]">
                              {product.name}
                            </p>

                            <p className="max-w-62.5 truncate text-xs text-gray-500">
                              {product.description}
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-5 py-4 font-medium">
                        {Number(product.price).toLocaleString("en-BD")}
                      </td>

                      {/* Stock */}
                      <td className="px-5 py-4">
                        {product.stock}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        {product.stock > 0 ? (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            In Stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
                            Out of Stock
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-3">

                          <button
                            type="button"
                            onClick={() => handleEditProduct(product)}
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                            className="rounded-lg bg-sky-50 p-2 text-[#01A6E4] hover:bg-sky-100"
                          >
                            <FiEdit2 size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                          >
                            <FiTrash2 size={17} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t px-5 py-4">

              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-[#2B426A]">
                  {startItem}-{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#2B426A]">
                  {filteredProducts.length}
                </span>{" "}
                products
              </p>

              <div className="flex flex-wrap items-center gap-2">

                {/* Previous */}
                <button
                  type="button"
                  onClick={handlePreviousPage}
                  disabled={safeCurrentPage === 1}
                  className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiChevronLeft size={16} />
                  Previous
                </button>

                {/* Page Numbers */}
                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    aria-label={`Go to page ${page}`}
                    aria-current={
                      safeCurrentPage === page ? "page" : undefined
                    }
                    className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ${
                      safeCurrentPage === page
                        ? "bg-[#01A6E4] text-white"
                        : "border text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {/* Next */}
                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={safeCurrentPage === totalPages}
                  className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <FiChevronRight size={16} />
                </button>

              </div>
            </div>
          </>
        )}
      </div>

      {/* Product Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b p-5">
              <h2 className="text-xl font-bold text-[#2B426A]">
                {editingProduct
                  ? "Edit Product"
                  : "Add New Product"}
              </h2>

              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close modal"
              >
                <FiX size={22} />
              </button>
            </div>

            {/* Product Form */}
            <div className="p-5">
              <ProductForm
                key={editingProduct?.id ?? "new"}
                product={editingProduct}
                onSuccess={handleFormSuccess}
                onCancel={handleCloseModal}
              />
            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            {/* Delete Icon */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <FiTrash2 className="text-3xl text-red-600" />
            </div>

            {/* Confirmation Text */}
            <h2 className="mt-5 text-center text-xl font-bold text-[#2B426A]">
              Delete Product?
            </h2>

            <p className="mt-2 text-center text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#2B426A]">
                {selectedProduct.name}
              </span>
              ? This action cannot be undone.
            </p>

            {/* Buttons */}
            <div className="mt-7 flex justify-center gap-3">

              <button
                type="button"
                onClick={handleCloseDeleteModal}
                disabled={isDeleting}
                className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void confirmDeleteProduct()}
                disabled={isDeleting}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <FiTrash2 size={16} />
                    Yes, Delete
                  </>
                )}
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// -------------------- Admin Protected Page --------------------

export default function AdminProductsPage() {
  return (
    <AdminGuard>
      <ProductsPageContent />
    </AdminGuard>
  );
}
