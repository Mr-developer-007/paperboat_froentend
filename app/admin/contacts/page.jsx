
"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  MailOpen,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  User,
  MessageSquare,
  Inbox,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { AdminUrl } from "../compo/admin-utils";

const Page = () => {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <Contact />
    </Suspense>
  );
};

const Contact = () => {
  const router = useRouter();
  const queries = useSearchParams();

  const [contacts, setContacts] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [page, setPage] = useState(Number(queries.get("page")) || 1);
  const [limit, setLimit] = useState(Number(queries.get("limit")) || 25);
  const [read, setRead] = useState(queries.get("read") || "all");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchContact = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      params.set("page", String(page));
      params.set("limit", String(limit));

      if (read !== "all") {
        params.set("read", read);
      }

      const response = await axios.get(
        `${AdminUrl}/contact/all?${params.toString()}`
      );

      if (response.data.success) {
        setContacts(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      setError("Unable to fetch contacts. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, limit, read]);

  useEffect(() => {
    fetchContact();
  }, [fetchContact]);

  useEffect(() => {
    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("limit", String(limit));

    if (read !== "all") {
      params.set("read", read);
    }

    router.replace(`?${params.toString()}`, { scroll: false });
  }, [page, limit, read, router]);

  // Mark as read
  const markAsRead = async (id) => {
    try {
      setUpdatingId(id);

      const response = await axios.patch(
        `${AdminUrl}/contact/read/${id}`
      );

      if (response.data.success) {
        fetchContact();
      }
    } catch (error) {
      alert("Unable to update contact status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredContacts = contacts.filter((contact) => {
    const value = search.toLowerCase();

    return (
      contact.name.toLowerCase().includes(value) ||
      contact.email.toLowerCase().includes(value) ||
      contact.subject.toLowerCase().includes(value) ||
      contact.message.toLowerCase().includes(value)
    );
  });

  const unreadCount = contacts.filter((item) => !item.read).length;
  const readCount = contacts.filter((item) => item.read).length;

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">

      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Contact Messages
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and respond to customer inquiries.
          </p>
        </div>

        <button
          onClick={fetchContact}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2.5 text-sm hover:bg-gray-100"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border bg-white p-5">
          <div className="flex justify-between">
            <p className="text-sm text-gray-500">Total Messages</p>
            <Inbox className="text-blue-600" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {pagination?.total ?? 0}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex justify-between">
            <p className="text-sm text-gray-500">Unread</p>
            <Mail className="text-orange-500" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {read === "false" ? pagination?.total ?? 0 : unreadCount}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex justify-between">
            <p className="text-sm text-gray-500">Read</p>
            <CheckCircle2 className="text-green-600" size={22} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {read === "true" ? pagination?.total ?? 0 : readCount}
          </h2>
        </div>

      </div>

      {/* Filters */}
      <div className="mb-5 rounded-xl border bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex flex-wrap gap-2">
            {[
              { label: "All Messages", value: "all" },
              { label: "Unread", value: "false" },
              { label: "Read", value: "true" },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => {
                  setRead(item.value);
                  setPage(1);
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium ${
                  read === item.value
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search contacts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

        </div>
      </div>

      {/* Contact List */}
      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="border-b px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Messages ({filteredContacts.length})
          </h2>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center gap-2 text-gray-500">
            <Loader2 className="animate-spin" size={22} />
            Loading contacts...
          </div>
        ) : error ? (
          <div className="flex min-h-60 flex-col items-center justify-center gap-3 text-red-500">
            <AlertCircle size={30} />
            <p>{error}</p>
            <button
              onClick={fetchContact}
              className="rounded-lg bg-gray-900 px-4 py-2 text-white"
            >
              Retry
            </button>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center text-gray-400">
            <Inbox size={40} className="mb-3" />
            <p className="font-medium text-gray-600">No messages found</p>
          </div>
        ) : (
          <div className="divide-y">

            {filteredContacts.map((contact) => (
              <div
                key={contact._id}
                className={`p-5 hover:bg-gray-50 ${
                  !contact.read ? "bg-blue-50/40" : ""
                }`}
              >
                <div className="flex flex-col gap-4 md:flex-row md:justify-between">

                  <div className="min-w-0 flex-1">

                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-2 font-semibold">
                        <User size={16} className="text-gray-400" />
                        {contact.name}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          contact.read
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {contact.read ? "Read" : "Unread"}
                      </span>
                    </div>

                    <div className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center gap-2 hover:text-blue-600"
                      >
                        <Mail size={15} />
                        {contact.email}
                      </a>

                      <span className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDate(contact.createdAt)}
                      </span>
                    </div>

                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-800">
                      <MessageSquare size={16} className="text-gray-400" />
                      {contact.subject}
                    </h3>

                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                      {contact.message}
                    </p>

                  </div>

                  {!contact.read && (
                    <div className="shrink-0">
                      <button
                        onClick={() => markAsRead(contact._id)}
                        disabled={updatingId === contact._id}
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {updatingId === contact._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <MailOpen size={16} />
                        )}
                        Mark as Read
                      </button>
                    </div>
                  )}

                </div>
              </div>
            ))}

          </div>
        )}

        {/* Pagination */}
        {!loading && pagination && pagination.total > 0 && (
          <div className="flex flex-col gap-4 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3 text-sm text-gray-500">
              <span>Rows per page</span>

              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border px-2 py-2"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>

              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-gray-100 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-gray-100 disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Page;
