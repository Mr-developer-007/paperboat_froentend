
"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  CalendarDays,
  User,
  BookOpen,
  Image as ImageIcon,
  Loader2,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import Link from "next/link";
import { base_url } from "@/components/utils";

const Page = () => {
  const { id } = useParams();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  const getNote = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${base_url}/get/notes/${id}`);

      if (response.data?.success) {
        setNote(response.data.notes);
      }
    } catch (error) {
      console.error("Error fetching note:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) getNote();
  }, [id]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Share note
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: note.title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied successfully");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(window.location.href);
          alert("Link copied successfully");
        } catch {
          console.error("Unable to copy link");
        }
      }
    }
  };

  // Navigate images
  const goToPrevious = () => {
    setSelectedImage((prev) => Math.max(0, prev - 1));
  };

  const goToNext = () => {
    setSelectedImage((prev) =>
      Math.min(note.imgs.length - 1, prev + 1)
    );
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (selectedImage === null || !note?.imgs?.length) return;

      if (event.key === "ArrowLeft") {
        setSelectedImage((prev) => Math.max(0, prev - 1));
      }

      if (event.key === "ArrowRight") {
        setSelectedImage((prev) =>
          Math.min(note.imgs.length - 1, prev + 1)
        );
      }

      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImage, note]);

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-blue-700"
            size={38}
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading notes...
          </p>
        </div>
      </div>
    );
  }

  // Not found
  if (!note) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <BookOpen size={55} className="text-slate-300" />

        <h2 className="mt-4 text-xl font-bold text-slate-800">
          Note Not Found
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          The requested note may have been deleted or is unavailable.
        </p>

        <Link
          href="/notes"
          className="mt-5 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Notes
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* HEADER */}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">

          <Link
            href="/notes"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
          >
            <ArrowLeft size={19} />
            Back to Notes
          </Link>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            <Share2 size={16} />
            <span className="hidden sm:block">Share Note</span>
            <span className="sm:hidden">Share</span>
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 md:px-8 md:py-10">

        {/* NOTE TITLE */}

        <div className="mb-7">

          <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
            <BookOpen size={16} />
            Study Notes
          </div>

          <h1 className="max-w-5xl text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl md:text-4xl">
            {note.title}
          </h1>

          {/* META */}

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-slate-200 pb-6">

            <div className="flex items-center gap-2.5">

              {note.user?.image ? (
                <img
                  src={note.user.image}
                  alt={note.user.name || "Author"}
                  className="h-10 w-10 rounded-full border object-cover"
                  draggable={false}
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <User size={19} />
                </div>
              )}

              <div>
                <p className="text-xs text-slate-400">Published by</p>

                <Link
                  href={
                    note.user?.username
                      ? `/writer/${note.user.username}`
                      : "/notes"
                  }
                  className="text-sm font-bold text-slate-800 hover:text-blue-700"
                >
                  {note.user?.name || "Anonymous"}
                </Link>
              </div>

            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarDays size={17} className="text-blue-600" />
              {formatDate(note.createdAt)}
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Eye size={17} className="text-blue-600" />
              {note.view || 0} Views
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ImageIcon size={17} className="text-blue-600" />
              {note.imgs?.length || 0} Pages
            </div>

          </div>
        </div>

        {/* THUMBNAIL */}

        {note.thumbnail && (
          <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <img
              src={note.thumbnail}
              alt={note.title}
              className="max-h-[520px] w-full object-contain"
              draggable={false}
            />
          </div>
        )}

        {/* NOTE CONTENT HEADING */}

        <div className="mb-6 flex items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-extrabold text-slate-900 md:text-2xl">
              Complete Notes
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Read all pages of these study notes below.
            </p>
          </div>

          <span className="shrink-0 rounded-xl bg-blue-100 px-3 py-2 text-xs font-bold text-blue-700">
            {note.imgs?.length || 0} Pages
          </span>

        </div>

        {/* IMAGES */}

        {note.imgs?.length > 0 ? (

          <div className="space-y-6">

            {note.imgs.map((image, index) => (

              <div
                key={`${image}-${index}`}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >

                {/* IMAGE HEADER */}

                <div className="flex items-center justify-between border-b bg-slate-50 px-4 py-3">

                  <div className="flex items-center gap-2">

                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-xs font-bold text-white">
                      {index + 1}
                    </span>

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Page {index + 1}
                      </p>

                      <p className="text-[11px] text-slate-400">
                        Study Material
                      </p>
                    </div>

                  </div>

                  <span className="rounded-lg bg-blue-100 px-3 py-2 text-xs font-bold text-blue-700">
                    {index + 1} / {note.imgs.length}
                  </span>

                </div>

                {/* IMAGE WITH VISIBLE ARROWS */}

                <div className="relative bg-slate-100 p-2 sm:p-4">

                  {/* PREVIOUS BUTTON */}

                  <button
                    onClick={() =>
                      setSelectedImage(Math.max(0, index - 1))
                    }
                    disabled={index === 0}
                    aria-label="Previous page"
                    className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-slate-900/80 text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-30 sm:left-6"
                  >
                    <ChevronLeft size={25} />
                  </button>

                  {/* IMAGE */}

                  <img
                    src={image}
                    alt={`${note.title} - Page ${index + 1}`}
                    loading="lazy"
                    onClick={() => setSelectedImage(index)}
                    className="mx-auto h-auto w-full cursor-zoom-in rounded-lg object-contain"
                    draggable={false}
                  />

                  {/* NEXT BUTTON */}

                  <button
                    onClick={() =>
                      setSelectedImage(
                        Math.min(note.imgs.length - 1, index + 1)
                      )
                    }
                    disabled={index === note.imgs.length - 1}
                    aria-label="Next page"
                    className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-slate-900/80 text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-30 sm:right-6"
                  >
                    <ChevronRight size={25} />
                  </button>

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed bg-white py-16 text-center">
            <ImageIcon size={40} className="mx-auto text-slate-300" />

            <p className="mt-3 font-semibold text-slate-600">
              No note images available
            </p>
          </div>

        )}

        {/* FOOTER */}

        <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center">

          <BookOpen size={30} className="mx-auto text-blue-700" />

          <h3 className="mt-3 text-lg font-bold text-slate-900">
            End of Notes
          </h3>

          <p className="mt-2 text-sm text-slate-600">
            You have reached the end of this study material.
          </p>

          <Link
            href="/notes"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
          >
            <ArrowLeft size={17} />
            Explore More Notes
          </Link>

        </div>

      </main>

      {/* IMAGE LIGHTBOX */}

      {selectedImage !== null && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3"
          onClick={() => setSelectedImage(null)}
        >

          {/* CLOSE BUTTON */}

          <button
            onClick={() => setSelectedImage(null)}
            aria-label="Close image"
            className="absolute right-5 top-5 z-20 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
          >
            <X size={24} />
          </button>

          {/* PREVIOUS */}

          <button
            onClick={(event) => {
              event.stopPropagation();
              goToPrevious();
            }}
            disabled={selectedImage === 0}
            aria-label="Previous image"
            className="absolute left-2 z-20 rounded-full bg-white/15 p-3 text-white transition hover:bg-blue-700 disabled:opacity-30 sm:left-6"
          >
            <ChevronLeft size={28} />
          </button>

          {/* IMAGE */}

          <div
            className="flex h-full w-full flex-col items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >

            <img
              src={note.imgs[selectedImage]}
              alt={`Page ${selectedImage + 1}`}
              draggable={false}
              className="max-h-[85vh] max-w-full select-none object-contain"
            />

            <p className="mt-4 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white">
              Page {selectedImage + 1} / {note.imgs.length}
            </p>

          </div>

          {/* NEXT */}

          <button
            onClick={(event) => {
              event.stopPropagation();
              goToNext();
            }}
            disabled={selectedImage === note.imgs.length - 1}
            aria-label="Next image"
            className="absolute right-2 z-20 rounded-full bg-white/15 p-3 text-white transition hover:bg-blue-700 disabled:opacity-30 sm:right-6"
          >
            <ChevronRight size={28} />
          </button>

        </div>

      )}

    </div>
  );
};

export default Page;
