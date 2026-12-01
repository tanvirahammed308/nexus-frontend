
"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiX,
  FiTag,
  FiRefreshCw,
  FiArrowLeft,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  fetchCategories,
  deleteCategory,
} from "@/lib/features/categories/categorySlice";

import type { Category } from "@/types/category";

import Alert from "@/components/ui/Alert";
import AdminGuard from "@/components/auth/AdminGuard";
import CategoryForm from "@/components/admin/categories/CategoryForm";

type AlertType = "success" | "error";

interface AlertState {
  type: AlertType;
  message: string;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "string") {
    return error;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    const message = error.message;

    if (typeof message === "string") {
      return message;
    }

    if (Array.isArray(message)) {
      return message.join(", ");
    }
  }

  return "Something went wrong. Please try again.";
}

function AdminCategoriesContent() {
  const dispatch = useAppDispatch();

  const {
    categories,
    loading,
    saving,
    error,
  } = useAppSelector((state) => state.categories);

  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [categoryToDelete, setCategoryToDelete] =
    useState<Category | null>(null);

  const [alert, setAlert] = useState<AlertState | null>(null);

  // Fetch categories
  useEffect(() => {
    void dispatch(fetchCategories());
  }, [dispatch]);

  // Filter categories
  const filteredCategories = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    if (!searchValue) {
      return categories;
    }

    return categories.filter((category) => {
      return (
        category.name.toLowerCase().includes(searchValue) ||
        category.slug.toLowerCase().includes(searchValue) ||
        (category.description ?? "")
          .toLowerCase()
          .includes(searchValue)
      );
    });
  }, [categories, search]);

  // Show alert
  function showAlert(type: AlertType, message: string) {
    setAlert({ type, message });
  }

  // Open create form
  function openCreateForm() {
    setEditingCategory(null);
    setIsFormOpen(true);
  }

  // Open edit form
  function openEditForm(category: Category) {
    setEditingCategory(category);
    setIsFormOpen(true);
  }

  // Close form
  function closeForm() {
    if (saving) return;

    setIsFormOpen(false);
    setEditingCategory(null);
  }

  // Form success
  function handleFormSuccess() {
    const wasEditing = Boolean(editingCategory);

    setIsFormOpen(false);
    setEditingCategory(null);

    showAlert(
      "success",
      wasEditing
        ? "Category updated successfully."
        : "Category created successfully."
    );
  }

  // Delete category
  async function handleDelete() {
    if (!categoryToDelete || saving) return;

    try {
      await dispatch(
        deleteCategory(categoryToDelete.id)
      ).unwrap();

      setCategoryToDelete(null);

      showAlert(
        "success",
        "Category deleted successfully."
      );
    } catch (deleteError: unknown) {
      showAlert(
        "error",
        getErrorMessage(deleteError)
      );
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">

      {/* Alert */}
      {alert && (
        <div className="fixed right-4 top-4 z-[200] w-[calc(100%-2rem)] max-w-md">
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        </div>
      )}

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            {/* Back to Dashboard */}
            <Link
              href="/admin/dashboard"
              className="mb-4 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-[#2B426A] transition hover:border-[#01A6E4] hover:bg-sky-50 hover:text-[#01A6E4]"
            >
              <FiArrowLeft size={17} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-[#2B426A] sm:text-3xl">
              Categories
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your product categories
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 font-semibold text-white transition hover:bg-[#028ec5]"
          >
            <FiPlus size={20} />
            Add Category
          </button>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

          {/* Total Categories */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Total Categories
                </p>

                <p className="mt-2 text-3xl font-bold text-[#2B426A]">
                  {categories.length}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-[#01A6E4]">
                <FiTag size={24} />
              </div>
            </div>
          </div>

          {/* Search Results */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Search Results
                </p>

                <p className="mt-2 text-3xl font-bold text-[#2B426A]">
                  {filteredCategories.length}
                </p>
              </div>

              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-500">
                <FiSearch size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Category Table */}
        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

          {/* Search and Refresh */}
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="relative w-full sm:max-w-md">
              <FiSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search categories..."
                className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              type="button"
              onClick={() => dispatch(fetchCategories())}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <FiRefreshCw
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Loading */}
          {loading && categories.length === 0 ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="text-center">
                <FiRefreshCw
                  className="mx-auto animate-spin text-[#01A6E4]"
                  size={30}
                />

                <p className="mt-3 text-sm text-gray-500">
                  Loading categories...
                </p>
              </div>
            </div>
          ) : error && categories.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-red-500">
                {error}
              </p>

              <button
                type="button"
                onClick={() => dispatch(fetchCategories())}
                className="mt-4 rounded-lg bg-[#01A6E4] px-4 py-2 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="p-10 text-center">
              <FiTag
                className="mx-auto text-gray-300"
                size={40}
              />

              <h3 className="mt-3 font-semibold text-gray-700">
                No categories found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {search
                  ? "Try another search term."
                  : "Create your first category."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[700px] text-left">

                  <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-6 py-4">
                        Category
                      </th>

                      <th className="px-6 py-4">
                        Slug
                      </th>

                      <th className="px-6 py-4">
                        Description
                      </th>

                      <th className="px-6 py-4">
                        Created
                      </th>

                      <th className="px-6 py-4 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredCategories.map((category) => (
                      <tr
                        key={category.id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#01A6E4]">
                              <FiTag size={18} />
                            </div>

                            <span className="font-semibold text-gray-800">
                              {category.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                            {category.slug}
                          </span>
                        </td>

                        <td className="max-w-xs px-6 py-4 text-sm text-gray-500">
                          <p className="truncate">
                            {category.description || "No description"}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                          {new Date(
                            category.createdAt
                          ).toLocaleDateString()}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openEditForm(category)
                              }
                              aria-label={`Edit ${category.name}`}
                              className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                            >
                              <FiEdit2 size={18} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setCategoryToDelete(category)
                              }
                              aria-label={`Delete ${category.name}`}
                              className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <FiTrash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-gray-100 md:hidden">
                {filteredCategories.map((category) => (
                  <div
                    key={category.id}
                    className="p-4"
                  >
                    <div className="flex items-start justify-between gap-3">

                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#01A6E4]">
                          <FiTag size={18} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="break-words font-semibold text-gray-800">
                            {category.name}
                          </h3>

                          <p className="mt-1 break-all text-xs text-gray-500">
                            {category.slug}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            openEditForm(category)
                          }
                          aria-label={`Edit ${category.name}`}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <FiEdit2 size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setCategoryToDelete(category)
                          }
                          aria-label={`Delete ${category.name}`}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <FiTrash2 size={17} />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-gray-500">
                      {category.description || "No description"}
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      Created:{" "}
                      {new Date(
                        category.createdAt
                      ).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Footer */}
          <div className="border-t border-gray-100 px-4 py-3 text-sm text-gray-500">
            Showing {filteredCategories.length} of{" "}
            {categories.length} categories
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-xl font-bold text-[#2B426A]">
                {editingCategory
                  ? "Edit Category"
                  : "Add New Category"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Reusable Category Form */}
            <div className="p-6">
              <CategoryForm
                category={editingCategory}
                onSuccess={handleFormSuccess}
                onCancel={closeForm}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {categoryToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <FiTrash2 size={25} />
            </div>

            <h2 className="mt-4 text-center text-xl font-bold text-gray-800">
              Delete Category?
            </h2>

            <p className="mt-2 text-center text-sm text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-700">
                {categoryToDelete.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setCategoryToDelete(null)}
                disabled={saving}
                className="flex-1 rounded-lg border border-gray-200 px-4 py-3 font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && (
                  <FiRefreshCw className="animate-spin" />
                )}

                {saving ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <AdminGuard>
      <AdminCategoriesContent />
    </AdminGuard>
  );
}
