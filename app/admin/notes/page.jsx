
"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AdminUrl } from "../compo/admin-utils";

import {
  FileText,
  Image as ImageIcon,
  Upload,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  X,
  Save,
  Loader2,
  User,
  CalendarDays,
  RefreshCw,
  Users,
  BookOpen,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

axios.defaults.withCredentials = true;

const initialForm = {
  title: "",
  user: "",
  thumbnail: null,
  images: [],
};

const Page = () => {
  const [noteData, setNoteData] = useState(initialForm);

  const [notes, setNotes] = useState([]);
  const [usersList, setUsersList] = useState([]);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  // SEARCH AND PAGINATION
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [pagination, setPagination] = useState({
    totalNotes: 0,
    currentPage: 1,
    totalPages: 0,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [editingNote, setEditingNote] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // ==========================================
  // FETCH USERS
  // ==========================================

  const fetchUser = async () => {
    try {
      const response = await axios.get(
        `${AdminUrl}/notes/users/get`
      );

      if (response.data?.success) {
        setUsersList(response.data.users || []);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error fetching users");
    }
  };

  // ==========================================
  // FETCH NOTES WITH SEARCH AND PAGINATION
  // ==========================================

  const fetchNotes = async (currentPage = page, searchValue = search) => {
    try {
      setFetching(true);

      const response = await axios.get(
        `${AdminUrl}/notes/get`,
        {
          params: {
            page: currentPage,
            limit,
            search: searchValue.trim(),
          },
        }
      );

      if (response.data?.success) {
        setNotes(response.data.notes || []);

        setPagination(
          response.data.pagination || {
            totalNotes: 0,
            currentPage: currentPage,
            totalPages: 0,
            limit,
            hasNextPage: false,
            hasPrevPage: false,
          }
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Error fetching notes");
    } finally {
      setFetching(false);
    }
  };

  // ==========================================
  // INITIAL USERS FETCH
  // ==========================================

  useEffect(() => {
    fetchUser();
  }, []);

  // ==========================================
  // NOTES FETCH WITH DEBOUNCE
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes(page, search);
    }, 400);

    return () => clearTimeout(timer);
  }, [page, search]);

  // ==========================================
  // SEARCH
  // ==========================================

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // ==========================================
  // PAGINATION
  // ==========================================

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) {
      return;
    }

    setPage(newPage);
  };

  // ==========================================
  // MANUAL REFRESH
  // ==========================================

  const handleRefresh = () => {
    fetchNotes(page, search);
  };

  // ==========================================
  // FILE HANDLER
  // ==========================================

  const handleFileChange = (e, type) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    if (type === "thumbnail") {
      const file = files[0];

      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid thumbnail");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error("Thumbnail must be less than 5MB");
        return;
      }

      setNoteData((prev) => ({
        ...prev,
        thumbnail: file,
      }));

      e.target.value = "";
      return;
    }

    const validImages = files.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 10 * 1024 * 1024
    );

    if (validImages.length !== files.length) {
      toast.error("Some images are invalid or exceed 10MB");
    }

    setNoteData((prev) => ({
      ...prev,
      images: [...prev.images, ...validImages],
    }));

    e.target.value = "";
  };

  // ==========================================
  // CREATE NOTE
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!noteData.title.trim()) {
      toast.error("Please enter note title");
      return;
    }

    if (!noteData.user) {
      toast.error("Please select user");
      return;
    }

    if (!noteData.thumbnail) {
      toast.error("Please select thumbnail");
      return;
    }

    if (!noteData.images.length) {
      toast.error("Please select at least one note image");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("title", noteData.title.trim());
      formData.append("user", noteData.user);
      formData.append("thumbnail", noteData.thumbnail);

      noteData.images.forEach((image) => {
        formData.append("images", image);
      });

      const response = await axios.post(
        `${AdminUrl}/notes/create`,
        formData
      );

      if (response.data?.success) {
        toast.success(
          response.data.message || "Note added successfully"
        );

        setNoteData(initialForm);

        // Refresh first page after creating a note
        setPage(1);

        await fetchNotes(1, search);
      } else {
        toast.error(
          response.data?.message || "Failed to create note"
        );
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETE NOTE
  // ==========================================

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleting(true);

      const response = await axios.delete(
        `${AdminUrl}/notes/delete/${deleteId}`
      );

      if (response.data?.success) {
        toast.success("Note deleted successfully");

        setDeleteId(null);

        const nextPage =
          notes.length === 1 && page > 1
            ? page - 1
            : page;

        setPage(nextPage);

        await fetchNotes(nextPage, search);
      } else {
        toast.error(
          response.data?.message || "Failed to delete note"
        );
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          "Error deleting note"
      );
    } finally {
      setDeleting(false);
    }
  };

  // ==========================================
  // EDIT
  // ==========================================

  const openEdit = (note) => {
    setEditingNote(note);
    setShowEditModal(true);
  };

  // ==========================================
  // DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // PAGINATION NUMBERS
  // ==========================================

  const getPageNumbers = () => {
    const total = pagination.totalPages;

    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages = new Set([
      1,
      total,
      page - 1,
      page,
      page + 1,
    ]);

    return [...pages]
      .filter((p) => p >= 1 && p <= total)
      .sort((a, b) => a - b);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 lg:p-8">

      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#153497] text-white shadow-lg">
              <BookOpen size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Notes Management
              </h1>

              <p className="text-sm text-slate-500">
                Create and manage study notes
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={fetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={fetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* STATISTICS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <StatCard
            icon={<FileText size={20} />}
            title="Total Notes"
            value={pagination.totalNotes}
          />

          <StatCard
            icon={<Users size={20} />}
            title="Users"
            value={usersList.length}
          />

          <StatCard
            icon={<Eye size={20} />}
            title="Total Views (Current Page)"
            value={notes.reduce(
              (total, item) => total + (item.view || 0),
              0
            )}
          />

        </div>

        {/* CREATE NOTE */}

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">

          <div className="border-b px-5 py-4 md:px-6">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#153497]">
                <Plus size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Add New Note
                </h2>

                <p className="text-xs text-slate-500">
                  Upload thumbnail and multiple note images
                </p>
              </div>

            </div>

          </div>

          <form
            onSubmit={handleSubmit}
            className="p-5 md:p-6"
          >

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

              {/* TITLE */}

              <div className="lg:col-span-2">

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Note Title
                </label>

                <div className="relative">

                  <FileText
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={noteData.title}
                    placeholder="Enter note title..."
                    onChange={(e) =>
                      setNoteData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#153497] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                </div>

              </div>

              {/* USER */}

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  User
                </label>

                <div className="relative">

                  <User
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    value={noteData.user}
                    onChange={(e) =>
                      setNoteData((prev) => ({
                        ...prev,
                        user: e.target.value,
                      }))
                    }
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#153497] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  >

                    <option value="" disabled>
                      -- Select User --
                    </option>

                    {usersList.map((item) => (
                      <option
                        key={item._id}
                        value={item._id}
                      >
                        {item.name}
                      </option>
                    ))}

                  </select>

                </div>

              </div>

              {/* THUMBNAIL */}

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Thumbnail
                </label>

                <label className="group flex min-h-[115px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 transition hover:border-[#153497] hover:bg-blue-50/40">

                  <ImageIcon
                    size={27}
                    className="mb-2 text-slate-400"
                  />

                  <span className="max-w-full truncate text-sm font-medium text-slate-600">
                    {noteData.thumbnail
                      ? noteData.thumbnail.name
                      : "Choose thumbnail"}
                  </span>

                  <span className="mt-1 text-xs text-slate-400">
                    JPG, PNG, WEBP • Max 5MB
                  </span>

                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(e, "thumbnail")
                    }
                  />

                </label>

                {noteData.thumbnail && (
                  <img
                    src={URL.createObjectURL(noteData.thumbnail)}
                    alt="Thumbnail preview"
                    className="mt-3 h-28 w-full rounded-xl object-cover"
                  />
                )}

              </div>

              {/* MULTIPLE IMAGES */}

              <div className="lg:col-span-2">

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Note Images
                </label>

                <label className="group flex min-h-[130px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 transition hover:border-[#153497] hover:bg-blue-50/40">

                  <Upload
                    size={28}
                    className="mb-2 text-slate-400"
                  />

                  <span className="text-sm font-semibold text-slate-700">
                    Select Multiple Images
                  </span>

                  <span className="mt-1 text-xs text-slate-400">
                    JPG, PNG, WEBP • Max 10MB each
                  </span>

                  <input
                    type="file"
                    hidden
                    multiple
                    accept="image/*"
                    onChange={(e) =>
                      handleFileChange(e, "images")
                    }
                  />

                </label>

                {noteData.images.length > 0 && (

                  <div className="mt-4">

                    <div className="mb-3 flex items-center justify-between">

                      <p className="text-sm font-semibold text-slate-700">
                        Selected Images
                      </p>

                      <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {noteData.images.length} Images
                      </span>

                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">

                      {noteData.images.map((image, index) => (

                        <div
                          key={`${image.name}-${index}`}
                          className="group relative overflow-hidden rounded-xl border"
                        >

                          <img
                            src={URL.createObjectURL(image)}
                            alt={image.name}
                            className="h-28 w-full object-cover"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              setNoteData((prev) => ({
                                ...prev,
                                images: prev.images.filter(
                                  (_, i) => i !== index
                                ),
                              }))
                            }
                            className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white"
                          >
                            <X size={14} />
                          </button>

                          <p className="truncate px-2 py-1 text-xs text-slate-500">
                            {image.name}
                          </p>

                        </div>

                      ))}

                    </div>

                  </div>

                )}

              </div>

            </div>

            {/* SUBMIT */}

            <div className="mt-6 flex justify-end">

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-w-[150px] items-center justify-center gap-2 rounded-xl bg-[#153497] px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#102878] disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={18} />
                    Add Note
                  </>
                )}

              </button>

            </div>

          </form>

        </div>

        {/* NOTES TABLE */}

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">

          {/* SEARCH HEADER */}

          <div className="flex flex-col gap-4 border-b p-5 md:flex-row md:items-center md:justify-between md:px-6">

            <div>

              <h2 className="font-semibold text-slate-900">
                All Notes
              </h2>

              <p className="text-sm text-slate-500">
                {pagination.totalNotes} notes found
              </p>

            </div>

            <div className="relative w-full md:w-80">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search notes by title..."
                className="w-full rounded-xl border bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#153497] focus:bg-white"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                >
                  <X size={16} />
                </button>
              )}

            </div>

          </div>

          {/* DESKTOP TABLE */}

          <div className="hidden overflow-x-auto lg:block">

            <table className="w-full">

              <thead>
                <tr className="border-b bg-slate-50">

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500">
                    Note
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500">
                    User
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500">
                    Images
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500">
                    Views
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500">
                    Created
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-bold uppercase text-slate-500">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {fetching ? (

                  <tr>
                    <td colSpan="6">
                      <LoadingState />
                    </td>
                  </tr>

                ) : notes.length === 0 ? (

                  <tr>
                    <td colSpan="6">
                      <EmptyState />
                    </td>
                  </tr>

                ) : (

                  notes.map((note) => (

                    <tr
                      key={note._id}
                      className="group transition hover:bg-slate-50"
                    >

                      <td className="px-6 py-4">

                        <div className="flex min-w-[260px] items-center gap-4">

                          <div className="h-16 w-20 flex-shrink-0 overflow-hidden rounded-xl border bg-slate-100">

                            {note.thumbnail ? (
                              <img
                                src={note.thumbnail}
                                alt={note.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <ImageIcon className="text-slate-400" />
                              </div>
                            )}

                          </div>

                          <div className="min-w-0">

                            <h3 className="truncate font-semibold text-slate-900">
                              {note.title}
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                              Study Notes
                            </p>

                          </div>

                        </div>

                      </td>

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-2">

                          <User size={16} className="text-slate-400" />

                          <span className="text-sm text-slate-700">
                            {note.user?.name || "User"}
                          </span>

                        </div>

                      </td>

                      <td className="px-6 py-4">

                        <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                          {note.imgs?.length || 0} Images
                        </span>

                      </td>

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Eye size={16} />
                          {note.view || 0}
                        </div>

                      </td>

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <CalendarDays size={15} />
                          {formatDate(note.createdAt)}
                        </div>

                      </td>

                      <td className="px-6 py-4">

                        <div className="flex justify-end gap-2">

                          <button
                            type="button"
                            onClick={() => openEdit(note)}
                            title="Edit"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border text-slate-500 hover:bg-blue-50 hover:text-[#153497]"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteId(note._id)}
                            title="Delete"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

          {/* MOBILE LIST */}

          <div className="divide-y divide-slate-100 lg:hidden">

            {fetching ? (

              <LoadingState />

            ) : notes.length === 0 ? (

              <EmptyState />

            ) : (

              notes.map((note) => (

                <div
                  key={note._id}
                  className="p-4 sm:p-5"
                >

                  <div className="flex gap-4">

                    <div className="h-20 w-24 flex-shrink-0 overflow-hidden rounded-xl border bg-slate-100">

                      {note.thumbnail ? (
                        <img
                          src={note.thumbnail}
                          alt={note.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ImageIcon className="text-slate-400" />
                        </div>
                      )}

                    </div>

                    <div className="min-w-0 flex-1">

                      <h3 className="font-semibold text-slate-900">
                        {note.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">

                        <span className="flex items-center gap-1">
                          <User size={13} />
                          {note.user?.name || "User"}
                        </span>

                        <span className="flex items-center gap-1">
                          <ImageIcon size={13} />
                          {note.imgs?.length || 0} Images
                        </span>

                        <span className="flex items-center gap-1">
                          <Eye size={13} />
                          {note.view || 0}
                        </span>

                      </div>

                      <p className="mt-2 text-xs text-slate-400">
                        {formatDate(note.createdAt)}
                      </p>

                    </div>

                  </div>

                  <div className="mt-4 flex gap-2">

                    <button
                      type="button"
                      onClick={() => openEdit(note)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-sm font-semibold text-[#153497]"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteId(note._id)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

              ))

            )}

          </div>

          {/* PAGINATION */}

          {!fetching && pagination.totalNotes > 0 && (

            <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

              <p className="text-sm text-slate-500">

                Showing{" "}

                <span className="font-semibold text-slate-800">
                  {(page - 1) * limit + 1}
                </span>

                {" - "}

                <span className="font-semibold text-slate-800">
                  {Math.min(
                    page * limit,
                    pagination.totalNotes
                  )}
                </span>

                {" of "}

                <span className="font-semibold text-slate-800">
                  {pagination.totalNotes}
                </span>

                {" notes"}

              </p>

              <div className="flex flex-wrap items-center justify-center gap-2">

                {/* PREVIOUS */}

                <button
                  type="button"
                  disabled={!pagination.hasPrevPage || fetching}
                  onClick={() => handlePageChange(page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                {/* PAGE NUMBERS */}

                <div className="flex items-center gap-1">

                  {getPageNumbers().map((p, index, arr) => (

                    <React.Fragment key={p}>

                      {index > 0 && arr[index - 1] !== p - 1 && (
                        <span className="px-1 text-slate-400">
                          ...
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handlePageChange(p)}
                        className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                          page === p
                            ? "bg-[#153497] text-white"
                            : "border text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {p}
                      </button>

                    </React.Fragment>

                  ))}

                </div>

                {/* NEXT */}

                <button
                  type="button"
                  disabled={!pagination.hasNextPage || fetching}
                  onClick={() => handlePageChange(page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>

              </div>

            </div>

          )}

        </div>

      </div>

      {/* EDIT MODAL */}

      {showEditModal && editingNote && (

        <EditModal
          note={editingNote}
          users={usersList}
          onClose={() => {
            setShowEditModal(false);
            setEditingNote(null);
          }}
          onUpdated={() => {
            setShowEditModal(false);
            setEditingNote(null);
            fetchNotes(page, search);
          }}
        />

      )}

      {/* DELETE MODAL */}

      {deleteId && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="p-6">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertTriangle size={25} />
              </div>

              <div className="mt-4 text-center">

                <h3 className="text-lg font-bold text-slate-900">
                  Delete Note?
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  This action cannot be undone. The note, thumbnail
                  and all its images may be permanently deleted.
                </p>

              </div>

              <div className="mt-6 flex gap-3">

                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteId(null)}
                  className="flex-1 rounded-xl border px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >

                  {deleting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={17} />
                      Delete
                    </>
                  )}

                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};


// ==========================================
// STAT CARD
// ==========================================

const StatCard = ({ icon, title, value }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <div>

          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {value}
          </p>

        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#153497]">
          {icon}
        </div>

      </div>

    </div>
  );
};


// ==========================================
// LOADING
// ==========================================

const LoadingState = () => {
  return (
    <div className="flex min-h-[220px] items-center justify-center">
      <Loader2
        size={30}
        className="animate-spin text-[#153497]"
      />
    </div>
  );
};


// ==========================================
// EMPTY
// ==========================================

const EmptyState = () => {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center px-5 text-center">

      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <FileText size={25} />
      </div>

      <h3 className="mt-4 font-semibold text-slate-800">
        No notes found
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Create a new note or try another search.
      </p>

    </div>
  );
};


// ==========================================
// EDIT MODAL
// ==========================================

const EditModal = ({ note, users, onClose, onUpdated }) => {

  const [form, setForm] = useState({
    title: note.title || "",
    user: note.user?._id || "",
    newThumbnail: null,
    newImages: [],
    deleteImages: [],
  });

  const [saving, setSaving] = useState(false);

  // FILE HANDLER

  const handleFile = (e, type) => {
    const files = Array.from(e.target.files || []);

    if (!files.length) return;

    if (type === "newThumbnail") {

      const file = files[0];

      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid thumbnail");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error("Thumbnail must be less than 5MB");
        return;
      }

      setForm((prev) => ({
        ...prev,
        newThumbnail: file,
      }));

      e.target.value = "";
      return;
    }

    const validImages = files.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 10 * 1024 * 1024
    );

    if (validImages.length !== files.length) {
      toast.error("Some images are invalid or exceed 10MB");
    }

    setForm((prev) => ({
      ...prev,
      newImages: [...prev.newImages, ...validImages],
    }));

    e.target.value = "";
  };

  // REMOVE EXISTING IMAGE

  const removeOldImage = (image) => {
    setForm((prev) => ({
      ...prev,
      deleteImages: [...prev.deleteImages, image],
    }));
  };

  // REMOVE NEW IMAGE

  const removeNewImage = (index) => {
    setForm((prev) => ({
      ...prev,
      newImages: prev.newImages.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // UPDATE NOTE

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.user) {
      toast.error("Title and user are required");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("title", form.title.trim());
      formData.append("user", form.user);

      if (form.newThumbnail) {
        formData.append("thumbnail", form.newThumbnail);
      }

      form.newImages.forEach((image) => {
        formData.append("images", image);
      });

      formData.append(
        "deleteimage",
        JSON.stringify(form.deleteImages)
      );

      const response = await axios.put(
        `${AdminUrl}/notes/update/${note._id}`,
        formData
      );

      if (response.data?.success) {

        toast.success(
          response.data.message || "Note updated successfully"
        );

        onUpdated(response.data.note);

      } else {

        toast.error(
          response.data?.message || "Failed to update note"
        );

      }

    } catch (error) {

      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          "Error updating note"
      );

    } finally {
      setSaving(false);
    }
  };

  const remainingImages = (note.imgs || []).filter(
    (image) => !form.deleteImages.includes(image)
  );

  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 md:px-6">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#153497]">
              <Pencil size={19} />
            </div>

            <div>

              <h2 className="font-semibold text-slate-900">
                Edit Note
              </h2>

              <p className="text-xs text-slate-500">
                Manage note information and images
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>

        </div>

        {/* FORM */}

        <form
          onSubmit={handleUpdate}
          className="space-y-5 p-5 md:p-6"
        >

          {/* TITLE */}

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Note Title
            </label>

            <input
              type="text"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#153497] focus:bg-white"
            />

          </div>

          {/* USER */}

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              User
            </label>

            <select
              value={form.user}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  user: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#153497]"
            >

              <option value="" disabled>
                -- Select User --
              </option>

              {users.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}

            </select>

          </div>

          {/* CURRENT THUMBNAIL */}

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Current Thumbnail
            </label>

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-3">

              {form.newThumbnail ? (

                <img
                  src={URL.createObjectURL(form.newThumbnail)}
                  alt="New thumbnail"
                  className="h-28 w-40 rounded-lg object-cover"
                />

              ) : note.thumbnail ? (

                <img
                  src={note.thumbnail}
                  alt={note.title}
                  className="h-28 w-40 rounded-lg object-cover"
                />

              ) : (

                <div className="flex h-28 w-40 items-center justify-center rounded-lg bg-slate-100">
                  <ImageIcon className="text-slate-400" />
                </div>

              )}

              <label className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">

                Replace Thumbnail

                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) =>
                    handleFile(e, "newThumbnail")
                  }
                />

              </label>

            </div>

          </div>

          {/* EXISTING IMAGES */}

          <div>

            <div className="mb-3 flex items-center justify-between">

              <label className="text-sm font-semibold text-slate-700">
                Existing Note Images
              </label>

              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {remainingImages.length} Images
              </span>

            </div>

            {remainingImages.length > 0 ? (

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">

                {remainingImages.map((image) => (

                  <div
                    key={image}
                    className="group relative overflow-hidden rounded-xl border"
                  >

                    <img
                      src={image}
                      alt="Note"
                      className="h-32 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeOldImage(image)}
                      className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white shadow"
                      title="Remove image"
                    >
                      <Trash2 size={15} />
                    </button>

                  </div>

                ))}

              </div>

            ) : (

              <div className="rounded-xl border border-dashed p-8 text-center">

                <ImageIcon
                  size={28}
                  className="mx-auto text-slate-400"
                />

                <p className="mt-2 text-sm text-slate-500">
                  No existing images
                </p>

              </div>

            )}

            {form.deleteImages.length > 0 && (
              <p className="mt-2 text-xs text-red-600">
                {form.deleteImages.length} image(s) will be deleted after saving.
              </p>
            )}

          </div>

          {/* ADD NEW IMAGES */}

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Add More Images
            </label>

            <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 transition hover:border-[#153497] hover:bg-blue-50/40">

              <Upload
                size={27}
                className="mb-2 text-slate-400"
              />

              <span className="text-sm font-semibold text-slate-700">
                Select Multiple Images
              </span>

              <span className="mt-1 text-xs text-slate-400">
                JPG, PNG, WEBP • Max 10MB each
              </span>

              <input
                type="file"
                hidden
                multiple
                accept="image/*"
                onChange={(e) => handleFile(e, "newImages")}
              />

            </label>

            {form.newImages.length > 0 && (

              <div className="mt-4">

                <p className="mb-3 text-sm font-semibold text-slate-700">
                  New Images ({form.newImages.length})
                </p>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">

                  {form.newImages.map((image, index) => (

                    <div
                      key={`${image.name}-${index}`}
                      className="relative overflow-hidden rounded-xl border"
                    >

                      <img
                        src={URL.createObjectURL(image)}
                        alt={image.name}
                        className="h-32 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeNewImage(index)}
                        className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white"
                      >
                        <X size={15} />
                      </button>

                      <p className="truncate px-2 py-1 text-xs text-slate-500">
                        {image.name}
                      </p>

                    </div>

                  ))}

                </div>

              </div>

            )}

          </div>

          {/* BUTTONS */}

          <div className="flex gap-3 border-t border-slate-100 pt-5">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#153497] px-4 py-3 text-sm font-semibold text-white hover:bg-[#102878] disabled:opacity-60"
            >

              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>

  );
};

export default Page;
