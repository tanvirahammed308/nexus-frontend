
"use client";

import { useState, type FormEvent } from "react";

import {
  FiTag,
  FiX,
  FiLoader,
  FiLink,
  FiAlignLeft,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  createCategory,
  updateCategory,
  clearCategoryError,
} from "@/lib/features/categories/categorySlice";

import Alert from "@/components/ui/Alert";

import type { Category } from "@/types/category";

interface CategoryFormProps {
  category?: Category | null;
  onSuccess: () => void;
  onCancel: () => void;
}

interface CategoryFormValues {
  name: string;
  slug: string;
  description: string;
}

const initialForm: CategoryFormValues = {
  name: "",
  slug: "",
  description: "",
};

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function CategoryForm(props: CategoryFormProps) {
  const formKey = props.category
    ? `edit-${props.category.id}`
    : "create-category";

  return <CategoryFormFields key={formKey} {...props} />;
}

function CategoryFormFields({
  category,
  onSuccess,
  onCancel,
}: CategoryFormProps) {
  const dispatch = useAppDispatch();

  const { saving, error } = useAppSelector(
    (state) => state.categories
  );

  const [formData, setFormData] = useState<CategoryFormValues>(() => ({
    name: category?.name ?? initialForm.name,
    slug: category?.slug ?? initialForm.slug,
    description: category?.description ?? initialForm.description,
  }));

  const [isSlugManuallyEdited, setIsSlugManuallyEdited] =
    useState(Boolean(category));

  const [validationError, setValidationError] = useState("");

  function handleNameChange(value: string) {
    setFormData((previous) => ({
      ...previous,
      name: value,
      slug: isSlugManuallyEdited
        ? previous.slug
        : createSlug(value),
    }));
  }

  function handleSlugChange(value: string) {
    setIsSlugManuallyEdited(true);

    setFormData((previous) => ({
      ...previous,
      slug: createSlug(value),
    }));
  }

  function handleDescriptionChange(value: string) {
    setFormData((previous) => ({
      ...previous,
      description: value,
    }));
  }

  function validateForm(): boolean {
    if (formData.name.trim().length < 2) {
      setValidationError(
        "Category name must be at least 2 characters."
      );
      return false;
    }

    if (!formData.slug.trim()) {
      setValidationError("Category slug is required.");
      return false;
    }

    if (formData.slug.length > 100) {
      setValidationError(
        "Category slug cannot exceed 100 characters."
      );
      return false;
    }

    if (formData.description.trim().length > 500) {
      setValidationError(
        "Description cannot exceed 500 characters."
      );
      return false;
    }

    return true;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    setValidationError("");
    dispatch(clearCategoryError());

    if (!validateForm()) return;

    const data = {
      name: formData.name.trim(),
      slug: formData.slug.trim(),
      description: formData.description.trim() || undefined,
    };

    try {
      if (category) {
        await dispatch(
          updateCategory({
            id: category.id,
            data,
          })
        ).unwrap();
      } else {
        await dispatch(createCategory(data)).unwrap();
      }

      onSuccess();
    } catch {
      // Redux error is displayed below.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {validationError && (
        <Alert
          type="error"
          message={validationError}
          onClose={() => setValidationError("")}
        />
      )}

      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => dispatch(clearCategoryError())}
        />
      )}

      {/* Category Icon */}
      <div>
        <label className="mb-3 block text-sm font-semibold text-[#2B426A]">
          Category
        </label>

        <div className="flex items-center gap-4 rounded-xl border border-dashed border-sky-200 bg-sky-50/50 p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white text-[#01A6E4] shadow-sm">
            <FiTag size={30} />
          </div>

          <div>
            <p className="font-semibold text-[#2B426A]">
              Product Category
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Organize your products into categories.
            </p>
          </div>
        </div>
      </div>

      {/* Category Name */}
      <div>
        <label
          htmlFor="category-name"
          className="mb-2 block text-sm font-semibold text-[#2B426A]"
        >
          Category Name *
        </label>

        <input
          id="category-name"
          name="name"
          type="text"
          value={formData.name}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="Enter category name"
          required
          minLength={2}
          maxLength={100}
          disabled={saving}
          className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
        />
      </div>

      {/* Category Slug */}
      <div>
        <label
          htmlFor="category-slug"
          className="mb-2 block text-sm font-semibold text-[#2B426A]"
        >
          Category Slug *
        </label>

        <div className="relative">
          <FiLink className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

          <input
            id="category-slug"
            name="slug"
            type="text"
            value={formData.slug}
            onChange={(event) => handleSlugChange(event.target.value)}
            placeholder="example: electronics"
            required
            maxLength={100}
            disabled={saving}
            className="w-full rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
          />
        </div>

        <p className="mt-1 text-xs text-gray-400">
          Automatically generated from category name.
        </p>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="category-description"
          className="mb-2 block text-sm font-semibold text-[#2B426A]"
        >
          Description
        </label>

        <div className="relative">
          <FiAlignLeft className="absolute left-4 top-4 text-gray-400" />

          <textarea
            id="category-description"
            name="description"
            value={formData.description}
            onChange={(event) =>
              handleDescriptionChange(event.target.value)
            }
            placeholder="Write a short category description..."
            maxLength={500}
            rows={4}
            disabled={saving}
            className="w-full resize-none rounded-lg border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#01A6E4] focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
          />
        </div>

        <p className="mt-1 text-right text-xs text-gray-400">
          {formData.description.length}/500
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <FiX size={17} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#008fc7] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <>
              <FiLoader className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <FiTag size={17} />
              {category ? "Update Category" : "Create Category"}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
