"use client";

import React, { useState, useEffect } from "react";
import { ImageUp, X, Plus, Trash2, Upload, Loader2, Pencil, ArrowUp, ArrowDown } from "lucide-react";
import { editor_url } from "@/components/utils";
import { toast } from "react-toastify";
import axios from "axios";
import RichEditor from "../compo/RichEditor";

const EMPTY_ARTICLE = { title: "", description: "", tags: [], status: "draft", readingTime: 0, category: "", sections: [], featuredImage: null };
const EMPTY_SECTION = { title: "", description: "", image: null };

const INPUT = "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10";
const CARD = "space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6";
const ICON_BTN = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30";

// Styles for editor HTML (works without the typography plugin)
const HTML_STYLES = [
  "break-words text-[15px] leading-7 text-slate-700",
  "[&_h1]:mt-5 [&_h1]:mb-2 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:text-lg [&_h3]:font-semibold",
  "[&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6",
  "[&_a]:text-blue-700 [&_a]:underline [&_img]:my-3 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg",
  "[&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:italic",
  "[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:p-4 [&_pre]:text-sm [&_pre]:text-slate-100",
  "overflow-x-auto [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-slate-300 [&_td]:p-2 [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-100 [&_th]:p-2 [&_th]:text-left",
].join(" ");

const hasContent = (html) => /<(img|table|iframe|video|hr)\b/i.test(html) || html.replace(/<[^>]*>|&nbsp;/g, "").trim() !== "";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function ImagePicker({ file, onChange, label, height = "h-48" }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!file) return setUrl(null);
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  const pick = (e) => {
    const picked = e.target.files?.[0];
    e.target.value = ""; // allows choosing the same file again
    if (!picked) return;
    if (!picked.type.startsWith("image/")) return toast.error("Please select an image file");
    onChange(picked);
  };

  if (file) {
    return (
      <div className="relative">
        {url && <img src={url} alt={file.name} className={`w-full rounded-lg object-cover ${height}`} />}
        <button type="button" onClick={() => onChange(null)} aria-label="Remove image" className="absolute right-2 top-2 rounded-md bg-black/70 p-1.5 text-white">
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <label className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 text-sm font-medium text-slate-600 hover:border-blue-500 ${height}`}>
      <ImageUp size={22} />
      {label}
      <input type="file" accept="image/*" onChange={pick} className="sr-only" />
    </label>
  );
}

export default function ArticleForm() {
  const [article, setArticle] = useState(EMPTY_ARTICLE);
  const [section, setSection] = useState(EMPTY_SECTION);
  const [editIndex, setEditIndex] = useState(null);
  const [editorKey, setEditorKey] = useState(0); // remounts the editor to load or clear it
  const [tag, setTag] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const update = (key, value) => setArticle((prev) => ({ ...prev, [key]: value }));
  const updateSection = (key, value) => setSection((prev) => ({ ...prev, [key]: value }));
  const editing = editIndex !== null;
  const draftPending = editing || section.title.trim() || hasContent(section.description) || section.image;

  const clearSection = () => {
    setSection(EMPTY_SECTION);
    setEditIndex(null);
    setEditorKey((k) => k + 1);
  };

  const saveSection = () => {
    if (!section.title.trim() && !hasContent(section.description) && !section.image) {
      return toast.warning("Add a title, content or image first");
    }
    update("sections", editing
      ? article.sections.map((s, i) => (i === editIndex ? section : s))
      : [...article.sections, section]);
    clearSection();
  };

  const editSection = (i) => {
    if (draftPending) return toast.warning("Save or cancel the current section first");
    setSection(article.sections[i]);
    setEditIndex(i);
    setEditorKey((k) => k + 1);
  };

  const moveSection = (from, to) => {
    const list = [...article.sections];
    [list[from], list[to]] = [list[to], list[from]];
    update("sections", list);
  };

  const addTag = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const value = tag.trim();
    if (!value) return;
    if (article.tags.some((t) => t.toLowerCase() === value.toLowerCase())) return toast.info("Tag already added");
    update("tags", [...article.tags, value]);
    setTag("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    if (![article.title, article.description, article.category].every((v) => v.trim())) {
      return toast.error("Title, description and category are required");
    }
    if (draftPending) return toast.warning("Save or cancel the section you are writing first");

    const formData = new FormData();
    ["title", "description", "category", "readingTime", "status"].forEach((key) => formData.append(key, String(article[key])));
    formData.append("tags", JSON.stringify(article.tags));
    if (article.featuredImage) formData.append("featuredImage", article.featuredImage);

    let imageNumber = 0;
    formData.append("sections", JSON.stringify(article.sections.map(({ title, description, image }) => ({
      title, description, countImg: image ? imageNumber++ : null,
    }))));
    article.sections.forEach((s) => s.image && formData.append("sectionImages", s.image));

    try {
      setIsLoading(true);
      await axios.post(`${editor_url}/article/create`, formData);
      toast.success("Article created");
      setArticle(EMPTY_ARTICLE);
      setTag("");
      clearSection();
    } catch (error) {
      console.error("Error creating article:", error);
      toast.error(error?.response?.data?.message || "Failed to create article");
    } finally {
      setIsLoading(false);
    }
  };

  // Stops Enter in a text box from publishing the article by accident
  const blockEnter = (e) => e.key === "Enter" && e.target.tagName === "INPUT" && e.preventDefault();

  return (
    <form onSubmit={handleSubmit} onKeyDown={blockEnter} className="min-h-screen bg-slate-50">
      <header className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Create article</h1>
      </header>

      <fieldset disabled={isLoading} className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0 space-y-6">
          <div className={CARD}>
            <Field label="Title *">
              <input className={INPUT} value={article.title} onChange={(e) => update("title", e.target.value)} />
            </Field>
            <Field label="Short description *">
              <textarea rows={3} className={INPUT} value={article.description} onChange={(e) => update("description", e.target.value)} />
            </Field>
          </div>

          {article.sections.map((s, i) => (
            <article key={i} className={`${CARD} ${editIndex === i ? "ring-2 ring-blue-500" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 break-words text-lg font-bold text-slate-900">{s.title || `Section ${i + 1}`}</h2>
                <div className="flex shrink-0">
                  <button type="button" className={ICON_BTN} aria-label="Move up" disabled={editing || i === 0} onClick={() => moveSection(i, i - 1)}><ArrowUp size={16} /></button>
                  <button type="button" className={ICON_BTN} aria-label="Move down" disabled={editing || i === article.sections.length - 1} onClick={() => moveSection(i, i + 1)}><ArrowDown size={16} /></button>
                  <button type="button" className={ICON_BTN} aria-label="Edit section" disabled={editing} onClick={() => editSection(i)}><Pencil size={16} /></button>
                  <button type="button" className={ICON_BTN} aria-label="Delete section" disabled={editing} onClick={() => update("sections", article.sections.filter((_, n) => n !== i))}><Trash2 size={16} /></button>
                </div>
              </div>
              {s.image && <p className="text-xs text-slate-500">Image: {s.image.name}</p>}
              <div className={HTML_STYLES} dangerouslySetInnerHTML={{ __html: s.description }} />
            </article>
          ))}

          <div className={CARD}>
            <h2 className="font-bold text-slate-900">{editing ? `Edit section ${editIndex + 1}` : "Add a section"}</h2>
            <input className={INPUT} placeholder="Section title" aria-label="Section title" value={section.title} onChange={(e) => updateSection("title", e.target.value)} />
            <RichEditor key={editorKey} content={section.description} setContent={(html) => updateSection("description", html)} />
            <ImagePicker file={section.image} onChange={(f) => updateSection("image", f)} label="Add section image (optional)" height="h-32" />
            <div className="flex gap-2">
              <button type="button" onClick={saveSection} className="flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">
                <Plus size={16} /> {editing ? "Save section" : "Add section"}
              </button>
              {draftPending && <button type="button" onClick={clearSection} className="rounded-lg px-4 text-sm font-semibold text-slate-600">Cancel</button>}
            </div>
          </div>
        </main>

        <aside className="space-y-6 lg:sticky lg:top-20">
          <div className={CARD}>
            <Field label="Status">
              <select className={INPUT} value={article.status} onChange={(e) => update("status", e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </Field>
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {isLoading ? "Uploading..." : article.status === "draft" ? "Save draft" : "Publish article"}
            </button>
          </div>

          <div className={CARD}>
            <Field label="Category *">
              <input className={INPUT} value={article.category} onChange={(e) => update("category", e.target.value)} />
            </Field>
            <Field label="Reading time (minutes)">
              <input type="number" min="0" className={INPUT} value={article.readingTime} onChange={(e) => update("readingTime", Number(e.target.value))} />
            </Field>
            <Field label="Tags">
              <input className={INPUT} placeholder="Type and press Enter" value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={addTag} />
            </Field>
            <div className="flex flex-wrap gap-2">
              {article.tags.map((t) => (
                <button type="button" key={t} aria-label={`Remove tag ${t}`} onClick={() => update("tags", article.tags.filter((x) => x !== t))} className="flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {t} <X size={12} />
                </button>
              ))}
            </div>
          </div>

          <div className={CARD}>
            <h2 className="text-sm font-semibold text-slate-700">Featured image</h2>
            <ImagePicker file={article.featuredImage} onChange={(f) => update("featuredImage", f)} label="Upload image" />
          </div>
        </aside>
      </fieldset>
    </form>
  );
}