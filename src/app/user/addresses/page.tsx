
"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  FiMapPin,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheck,
  FiX,
  FiLoader,
  FiAlertTriangle,
  FiArrowLeft,
} from "react-icons/fi";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";

import {
  fetchAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "@/lib/features/addresses/addressSlice";

import type {
  Address,
  AddressPayload,
} from "@/types/address";

import Alert from "@/components/ui/Alert";
import AuthGuard from "@/components/auth/AuthGuard";

type AlertVariant = "success" | "error" | "warning" | "info";

type AlertState = {
  type: AlertVariant;
  message: string;
};

const initialFormData: AddressPayload = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Bangladesh",
  isDefault: false,
};

export default function AddressesPage() {
  const dispatch = useAppDispatch();

  const { addresses, loading, saving } = useAppSelector(
    (state) => state.addresses,
  );

  const [formData, setFormData] =
    useState<AddressPayload>(initialFormData);

  const [editingAddress, setEditingAddress] =
    useState<Address | null>(null);

  const [showForm, setShowForm] = useState(false);

  const [alert, setAlert] = useState<AlertState | null>(null);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [deleteConfirmId, setDeleteConfirmId] =
    useState<number | null>(null);

  // Automatically hide alert
  useEffect(() => {
    if (!alert) return;

    const timer = setTimeout(() => {
      setAlert(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [alert]);

  // Fetch addresses
  useEffect(() => {
    dispatch(fetchAddresses())
      .unwrap()
      .catch((error: unknown) => {
        setAlert({
          type: "error",
          message:
            typeof error === "string"
              ? error
              : "Failed to load addresses.",
        });
      });
  }, [dispatch]);

  // Handle input changes
  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    if (
      event.target instanceof HTMLInputElement &&
      event.target.type === "checkbox"
    ) {
      const checked = event.target.checked;

      setFormData((previous) => ({
        ...previous,
        [name]: checked,
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open add form
  const handleAddAddress = () => {
    setEditingAddress(null);
    setFormData({ ...initialFormData });
    setShowForm(true);
  };

  // Open edit form
  const handleEditAddress = (address: Address) => {
    setEditingAddress(address);

    setFormData({
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 ?? "",
      city: address.city,
      state: address.state ?? "",
      postalCode: address.postalCode ?? "",
      country: address.country,
      isDefault: address.isDefault,
    });

    setShowForm(true);
  };

  // Close form
  const handleCancelForm = () => {
    setShowForm(false);
    setEditingAddress(null);
    setFormData({ ...initialFormData });
  };

  // Create or update address
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    try {
      if (editingAddress) {
        await dispatch(
          updateAddress({
            id: editingAddress.id,
            data: formData,
          }),
        ).unwrap();

        setAlert({
          type: "success",
          message: "Address updated successfully!",
        });
      } else {
        await dispatch(createAddress(formData)).unwrap();

        setAlert({
          type: "success",
          message: "Address added successfully!",
        });
      }

      handleCancelForm();
    } catch (error: unknown) {
      setAlert({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : "Something went wrong. Please try again.",
      });
    }
  };

  // Delete address
  const handleDeleteAddress = async (id: number) => {
    if (deletingId !== null) return;

    setDeletingId(id);

    try {
      await dispatch(deleteAddress(id)).unwrap();

      setDeleteConfirmId(null);

      setAlert({
        type: "success",
        message: "Address deleted successfully!",
      });
    } catch (error: unknown) {
      setAlert({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : "Failed to delete address. Please try again.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  // Close delete modal
  const handleCloseDeleteModal = () => {
    if (deletingId !== null) return;

    setDeleteConfirmId(null);
  };

  return (
    <AuthGuard>
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-5 sm:px-6 lg:px-8">
        {/* Custom Alert */}
        {alert && (
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert(null)}
          />
        )}

        {/* Back to Dashboard */}
        <div>
          <Link
            href="/user/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#2B426A] shadow-sm transition hover:border-[#01A6E4] hover:bg-[#01A6E4]/5 hover:text-[#01A6E4]"
          >
            <FiArrowLeft className="text-lg" />
            Back to Dashboard
          </Link>
        </div>

        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#2B426A] sm:text-3xl">
              My Addresses
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your shipping and delivery addresses.
            </p>
          </div>

          {!showForm && (
            <button
              type="button"
              onClick={handleAddAddress}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#028fc4] sm:w-auto"
            >
              <FiPlus className="text-lg" />
              Add New Address
            </button>
          )}
        </div>

        {/* Address Form */}
        {showForm && (
          <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#2B426A] sm:text-xl">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </h2>

              <button
                type="button"
                onClick={handleCancelForm}
                aria-label="Close address form"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              >
                <FiX className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Full Name *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Phone Number *
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="01XXXXXXXXX"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>

                {/* Address Line 1 */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="addressLine1"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Address Line 1 *
                  </label>

                  <input
                    id="addressLine1"
                    name="addressLine1"
                    type="text"
                    value={formData.addressLine1}
                    onChange={handleChange}
                    required
                    placeholder="House, road, area"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>

                {/* Address Line 2 */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="addressLine2"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Address Line 2
                  </label>

                  <textarea
                    id="addressLine2"
                    name="addressLine2"
                    value={formData.addressLine2 ?? ""}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Apartment, landmark (optional)"
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>

                {/* City */}
                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    City *
                  </label>

                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    placeholder="Enter city"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>

                {/* State */}
                <div>
                  <label
                    htmlFor="state"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    State / Division
                  </label>

                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={formData.state ?? ""}
                    onChange={handleChange}
                    placeholder="Enter division"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>

                {/* Postal Code */}
                <div>
                  <label
                    htmlFor="postalCode"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Postal Code
                  </label>

                  <input
                    id="postalCode"
                    name="postalCode"
                    type="text"
                    value={formData.postalCode ?? ""}
                    onChange={handleChange}
                    placeholder="Enter postal code"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>

                {/* Country */}
                <div>
                  <label
                    htmlFor="country"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Country *
                  </label>

                  <input
                    id="country"
                    name="country"
                    type="text"
                    value={formData.country}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-[#01A6E4] focus:ring-2 focus:ring-[#01A6E4]/20"
                  />
                </div>
              </div>

              {/* Default Address */}
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#01A6E4]"
                />

                <span className="text-sm font-medium text-gray-700">
                  Set as default shipping address
                </span>
              </label>

              {/* Form Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancelForm}
                  disabled={saving}
                  className="w-full rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#028fc4] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {saving ? (
                    <>
                      <FiLoader className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiCheck />
                      {editingAddress ? "Update Address" : "Save Address"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Address List */}
        <div>
          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <FiLoader className="animate-spin text-3xl text-[#01A6E4]" />
            </div>
          ) : addresses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
              <FiMapPin className="mx-auto mb-4 text-4xl text-gray-300" />

              <h3 className="text-lg font-semibold text-[#2B426A]">
                No addresses found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Add an address to make your checkout easier.
              </p>

              {!showForm && (
                <button
                  type="button"
                  onClick={handleAddAddress}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#01A6E4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#028fc4]"
                >
                  <FiPlus />
                  Add Address
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className="flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                >
                  {/* Address Header */}
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#01A6E4]/10 text-[#01A6E4]">
                        <FiMapPin className="text-xl" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="break-words font-semibold text-[#2B426A]">
                          {address.fullName}
                        </h3>

                        <p className="mt-1 break-all text-sm text-gray-500">
                          {address.phone}
                        </p>
                      </div>
                    </div>

                    {address.isDefault && (
                      <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Default
                      </span>
                    )}
                  </div>

                  {/* Address Details */}
                  <div className="flex-1 space-y-1.5 text-sm leading-6 text-gray-600">
                    <p className="break-words">
                      {address.addressLine1}
                    </p>

                    {address.addressLine2 && (
                      <p className="break-words">
                        {address.addressLine2}
                      </p>
                    )}

                    <p className="break-words">
                      {[
                        address.city,
                        address.state,
                        address.postalCode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>

                    <p className="break-words">
                      {address.country}
                    </p>
                  </div>

                  {/* Address Actions */}
                  <div className="mt-5 flex flex-col gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => handleEditAddress(address)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#01A6E4] px-4 py-2.5 text-sm font-semibold text-[#01A6E4] transition hover:bg-[#01A6E4]/5"
                    >
                      <FiEdit2 />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(address.id)}
                      disabled={deletingId !== null}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <FiTrash2 />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Custom Delete Confirmation Modal */}
        {deleteConfirmId !== null && (
          <div
            className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 px-4 py-6"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseDeleteModal();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-modal-title"
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                <FiAlertTriangle className="text-xl" />
              </div>

              <h2
                id="delete-modal-title"
                className="text-lg font-bold text-[#2B426A]"
              >
                Delete Address?
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to delete this address?
                This action cannot be undone.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseDeleteModal}
                  disabled={deletingId !== null}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteAddress(deleteConfirmId)}
                  disabled={deletingId !== null}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingId === deleteConfirmId ? (
                    <>
                      <FiLoader className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <FiTrash2 />
                      Yes, Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
