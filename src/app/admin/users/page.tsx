
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  FiSearch,
  FiTrash2,
  FiEdit,
  FiRefreshCw,
  FiUsers,
  FiX,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/lib/store";

import {
  fetchUsers,
  updateUser,
  deleteUser,
} from "@/lib/features/users/userSlice";

import type { User } from "@/types/user";
import Alert from "@/components/ui/Alert";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertState {
  type: AlertVariant;
  message: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  // Redux Auth State
  const {
    user: admin,
    isAuthenticated,
    isLoading: authLoading,
  } = useSelector((state: RootState) => state.auth);

  // Redux Users State
  const { users, isLoading, error } = useSelector(
    (state: RootState) => state.users
  );

  // Local States
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [alert, setAlert] = useState<AlertState | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(5);

  // Custom Alert
  const showAlert = (type: AlertVariant, message: string) => {
    setAlert({ type, message });
  };

  // Automatically close alert
  useEffect(() => {
    if (!alert) return;

    const timer = setTimeout(() => {
      setAlert(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [alert]);

  // Admin Protection and Initial User Loading
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !admin) {
      router.replace("/login");
      return;
    }

    if (admin.role !== "ADMIN") {
      router.replace("/");
      return;
    }

    void dispatch(fetchUsers());
  }, [authLoading, isAuthenticated, admin, dispatch, router]);

  // Search Users
  const filteredUsers = users.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      item.name.toLowerCase().includes(query) ||
      item.email.toLowerCase().includes(query) ||
      String(item.id).includes(query)
    );
  });

  // Pagination Calculation
  const totalUsers = filteredUsers.length;
  const totalPages = Math.ceil(totalUsers / usersPerPage);

  const activePage =
    totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * usersPerPage;
  const endIndex = startIndex + usersPerPage;

  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  const pageWindowStart = Math.max(
    1,
    Math.min(activePage - 2, totalPages - 4)
  );

  const pageWindowEnd = Math.min(totalPages, pageWindowStart + 4);

  const pageNumbers = Array.from(
    { length: Math.max(0, pageWindowEnd - pageWindowStart + 1) },
    (_, index) => pageWindowStart + index
  );

  // Open Edit Modal
  const handleEdit = (item: User) => {
    setSelectedUser(item);
    setName(item.name);
    setEmail(item.email);
  };

  // Update User
  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedUser) return;

    if (!name.trim() || !email.trim()) {
      showAlert("warning", "Name and email are required.");
      return;
    }

    setSaving(true);

    try {
      await dispatch(
        updateUser({
          id: selectedUser.id,
          name: name.trim(),
          email: email.trim(),
        })
      ).unwrap();

      setSelectedUser(null);
      showAlert("success", "User updated successfully!");
    } catch (error: unknown) {
      console.error("User update failed:", error);

      showAlert(
        "error",
        typeof error === "string" ? error : "Failed to update user."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open Delete Confirmation Modal
  const handleDelete = (item: User) => {
    setUserToDelete(item);
  };

  // Confirm and Delete User
  const confirmDelete = async () => {
    if (!userToDelete || deleting) return;

    setDeleting(true);

    try {
      await dispatch(deleteUser(userToDelete.id)).unwrap();

      setUserToDelete(null);
      showAlert("success", "User deleted successfully!");
    } catch (error: unknown) {
      console.error("User delete failed:", error);

      setUserToDelete(null);

      showAlert(
        "error",
        typeof error === "string" ? error : "Failed to delete user."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Refresh Users
  const handleRefresh = async () => {
    try {
      await dispatch(fetchUsers()).unwrap();

      setCurrentPage(1);
      showAlert("success", "Users refreshed successfully!");
    } catch (error: unknown) {
      console.error("User refresh failed:", error);

      showAlert(
        "error",
        typeof error === "string" ? error : "Failed to refresh users."
      );
    }
  };

  // Loading and Authorization
  if (
    authLoading ||
    !isAuthenticated ||
    !admin ||
    admin.role !== "ADMIN"
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#01A6E4]" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F7FB] p-4 sm:p-8">
      {/* Custom Alert */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#2B426A]">
            Manage Users
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View, search, update and manage your customers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#2B426A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203653] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiRefreshCw className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Users</p>

              <h2 className="mt-2 text-3xl font-bold text-[#2B426A]">
                {users.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-4 text-[#01A6E4]">
              <FiUsers size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Registered Users</p>

          <h2 className="mt-2 text-3xl font-bold text-[#2B426A]">
            {users.length}
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Users returned by the backend
          </p>
        </div>
      </div>

      {/* Users Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Table Header */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#2B426A]">
              All Users
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {filteredUsers.length} users found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search users..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#01A6E4]"
            />
          </div>
        </div>

        {/* Redux Fetch Error */}
        {error && (
          <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">User ID</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    Loading users...
                  </td>
                </tr>
              ) : currentUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                currentUsers.map((item) => (
                  <tr key={item.id} className="transition hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-[#01A6E4]">
                          {item.name.charAt(0).toUpperCase()}
                        </div>

                        <span className="font-semibold text-[#2B426A]">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.email}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      #{item.id}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString("en-GB")}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                        >
                          <FiEdit size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          aria-label={`Delete ${item.name}`}
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        >
                          <FiTrash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!isLoading && filteredUsers.length > 0 && (
          <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <span>
                Showing{" "}
                <strong className="text-[#2B426A]">
                  {startIndex + 1}
                </strong>{" "}
                to{" "}
                <strong className="text-[#2B426A]">
                  {Math.min(endIndex, totalUsers)}
                </strong>{" "}
                of{" "}
                <strong className="text-[#2B426A]">
                  {totalUsers}
                </strong>{" "}
                users
              </span>

              <select
                value={usersPerPage}
                onChange={(event) => {
                  setUsersPerPage(Number(event.target.value));
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm outline-none focus:border-[#01A6E4]"
                aria-label="Users per page"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((previous) => Math.max(1, previous - 1))
                }
                disabled={activePage === 1}
                aria-label="Previous page"
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronLeft size={18} />
              </button>

              {pageWindowStart > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(1)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    1
                  </button>

                  {pageWindowStart > 2 && (
                    <span className="px-1 text-gray-400">...</span>
                  )}
                </>
              )}

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={activePage === page ? "page" : undefined}
                  className={`rounded-lg border px-3 py-2 text-sm transition ${
                    activePage === page
                      ? "border-[#01A6E4] bg-[#01A6E4] font-semibold text-white"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              {pageWindowEnd < totalPages && (
                <>
                  {pageWindowEnd < totalPages - 1 && (
                    <span className="px-1 text-gray-400">...</span>
                  )}

                  <button
                    type="button"
                    onClick={() => setCurrentPage(totalPages)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    {totalPages}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((previous) =>
                    Math.min(totalPages, previous + 1)
                  )
                }
                disabled={activePage === totalPages}
                aria-label="Next page"
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Edit User Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleUpdate}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#2B426A]">
                Edit User
              </h2>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                aria-label="Close modal"
              >
                <FiX size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-medium text-gray-600">
              Name
            </label>

            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mb-5 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#01A6E4]"
            />

            <label className="mb-2 block text-sm font-medium text-gray-600">
              Email
            </label>

            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mb-6 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#01A6E4]"
            />

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                disabled={saving}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-[#01A6E4] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#008FC5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <FiTrash2 size={26} />
            </div>

            <h2 className="mt-4 text-center text-xl font-bold text-[#2B426A]">
              Delete User?
            </h2>

            <p className="mt-2 text-center text-sm text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-700">
                {userToDelete.name}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={deleting}
                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
