
"use client";

import axios from "axios";
import { useSearchParams, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import {
  FileText,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import { base_url } from "./utils";
import PaperCard from "./PaperCard";

const PaperSection = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [papers, setPapers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = 10;

  // Fetch Papers
  const fetchPapers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const queryString = searchParams.toString();

      const response = await axios.get(
        `${base_url}/get/papers?${queryString}`
      );

      if (response.data.success) {
        setPapers(response.data.papers || []);
        setTotal(response.data.total || 0);
        setTotalPages(response.data.totalPages || 0);
      } else {
        setError("Unable to load papers.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong while loading papers.");
    } finally {
      setIsLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchPapers();
  }, [fetchPapers]);

  // Change Page
  const changePage = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;

    const params = new URLSearchParams(searchParams.toString());

    params.set("page", String(newPage));

    router.push(`?${params.toString()}`, { scroll: false });

    document.getElementById("paper-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Page Numbers
  const getPageNumbers = () => {
    const pages = [];

    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  // Loading
  if (isLoading) {
    return (
      <div className="w-full p-4 md:p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
          <div className="h-8 w-24 bg-gray-200 rounded-full animate-pulse" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 9 }).map((_, index) => (
            <div
              key={index}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden"
            >
              <div className="h-52 bg-gray-200 animate-pulse" />

              <div className="p-5 space-y-4">
                <div className="h-5 bg-gray-200 rounded animate-pulse" />
                <div className="h-5 w-3/4 bg-gray-200 rounded animate-pulse" />

                <div className="space-y-3 pt-3">
                  <div className="h-4 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="w-full flex justify-center p-8">
        <div className="max-w-lg w-full bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold text-red-600 mb-2">
            Failed to Load Papers
          </h3>

          <p className="text-red-500 mb-6">{error}</p>

          <button
            onClick={fetchPapers}
            className="inline-flex items-center gap-2 px-5 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
          >
            <RefreshCw size={18} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      id="paper-section"
      className="w-full p-4 md:p-6 bg-white"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            Available Papers
          </h2>

          <p className="text-gray-500 mt-1">
            Browse previous exam papers
          </p>
        </div>

        <div className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-full font-semibold">
          {total} Results
        </div>
      </div>

      {/* Empty State */}
      {papers.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-center px-4">
          <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
            <FileText size={48} className="text-gray-400" />
          </div>

          <h3 className="mt-6 text-2xl font-bold text-gray-800">
            No Papers Found
          </h3>

          <p className="mt-2 text-gray-500 max-w-md">
            We couldn't find any papers matching your current filters.
            Try different search options.
          </p>
        </div>
      ) : (
        <>
          {/* Papers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {papers.map((paper) => (
              <PaperCard paper={paper} key={paper._id} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex flex-col items-center gap-5">

              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-800">
                  {(page - 1) * limit + 1}
                </span>
                {" - "}
                <span className="font-semibold text-gray-800">
                  {Math.min(page * limit, total)}
                </span>
                {" of "}
                <span className="font-semibold text-gray-800">
                  {total}
                </span>
                {" papers"}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2">

                {/* First Page */}
                <button
                  onClick={() => changePage(1)}
                  disabled={page === 1}
                  aria-label="First page"
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronsLeft size={18} />
                </button>

                {/* Previous */}
                <button
                  onClick={() => changePage(page - 1)}
                  disabled={page === 1}
                  aria-label="Previous page"
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft size={18} />
                </button>

                {/* Page Numbers */}
                {getPageNumbers().map((pageNumber) => (
                  <button
                    key={pageNumber}
                    onClick={() => changePage(pageNumber)}
                    aria-current={pageNumber === page ? "page" : undefined}
                    className={`min-w-10 h-10 px-3 rounded-lg border font-semibold transition ${
                      pageNumber === page
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}

                {/* Next */}
                <button
                  onClick={() => changePage(page + 1)}
                  disabled={page >= totalPages}
                  aria-label="Next page"
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight size={18} />
                </button>

                {/* Last Page */}
                <button
                  onClick={() => changePage(totalPages)}
                  disabled={page >= totalPages}
                  aria-label="Last page"
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronsRight size={18} />
                </button>

              </div>

              <p className="text-xs text-gray-400">
                Page {page} of {totalPages}
              </p>

            </div>
          )}
        </>
      )}
    </section>
  );
};

export default PaperSection;
