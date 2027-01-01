"use client";
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  Search,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  BookOpen,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  X,
} from "lucide-react";
import { base_url } from "./utils";

// Cycling vibrant color themes for cards
const CARD_THEMES = [
  {
    border: "border-indigo-200 hover:border-indigo-400",
    badge: "bg-indigo-100 text-indigo-700",
    accentBar: "from-indigo-500 to-purple-500",
    answerBg: "bg-indigo-50/80 border-indigo-200",
    answerText: "text-indigo-900",
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    btnOutline: "border-indigo-200 text-indigo-700 hover:bg-indigo-50",
    iconColor: "text-indigo-500",
  },
  {
    border: "border-emerald-200 hover:border-emerald-400",
    badge: "bg-emerald-100 text-emerald-700",
    accentBar: "from-emerald-500 to-teal-500",
    answerBg: "bg-emerald-50/80 border-emerald-200",
    answerText: "text-emerald-900",
    btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    btnOutline: "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
    iconColor: "text-emerald-500",
  },
  {
    border: "border-rose-200 hover:border-rose-400",
    badge: "bg-rose-100 text-rose-700",
    accentBar: "from-rose-500 to-pink-500",
    answerBg: "bg-rose-50/80 border-rose-200",
    answerText: "text-rose-900",
    btn: "bg-rose-600 hover:bg-rose-700 text-white",
    btnOutline: "border-rose-200 text-rose-700 hover:bg-rose-50",
    iconColor: "text-rose-500",
  },
  {
    border: "border-amber-200 hover:border-amber-400",
    badge: "bg-amber-100 text-amber-800",
    accentBar: "from-amber-500 to-orange-500",
    answerBg: "bg-amber-50/80 border-amber-200",
    answerText: "text-amber-900",
    btn: "bg-amber-600 hover:bg-amber-700 text-white",
    btnOutline: "border-amber-200 text-amber-800 hover:bg-amber-50",
    iconColor: "text-amber-500",
  },
  {
    border: "border-cyan-200 hover:border-cyan-400",
    badge: "bg-cyan-100 text-cyan-700",
    accentBar: "from-cyan-500 to-blue-500",
    answerBg: "bg-cyan-50/80 border-cyan-200",
    answerText: "text-cyan-900",
    btn: "bg-cyan-600 hover:bg-cyan-700 text-white",
    btnOutline: "border-cyan-200 text-cyan-700 hover:bg-cyan-50",
    iconColor: "text-cyan-500",
  },
  {
    border: "border-violet-200 hover:border-violet-400",
    badge: "bg-violet-100 text-violet-700",
    accentBar: "from-violet-500 to-fuchsia-500",
    answerBg: "bg-violet-50/80 border-violet-200",
    answerText: "text-violet-900",
    btn: "bg-violet-600 hover:bg-violet-700 text-white",
    btnOutline: "border-violet-200 text-violet-700 hover:bg-violet-50",
    iconColor: "text-violet-500",
  },
];

const QuestionAndCompo = () => {
  const [allQna, setAllQna] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [revealedIds, setRevealedIds] = useState({});

  const fetchQuestion = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${base_url}/get/allquestions`);
      const data = response.data;
      if (data?.success && Array.isArray(data.questions)) {
        setAllQna(data.questions);
      } else {
        setAllQna([]);
      }
    } catch (err) {
      console.error("Error fetching questions:", err);
      setError("प्रश्न लोड करने में समस्या आई। कृपया पुनः प्रयास करें।");
      setAllQna([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestion();
  }, []);

  // Filter questions by search input
  const filteredQna = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allQna;
    return allQna.filter(
      (item) =>
        item.question?.toLowerCase().includes(query) ||
        item.answer?.toLowerCase().includes(query) ||
        item.details?.toLowerCase().includes(query)
    );
  }, [allQna, searchQuery]);

  // Toggle single answer
  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Toggle all answers at once
  const allRevealed =
    filteredQna.length > 0 && filteredQna.every((item) => revealedIds[item._id]);

  const handleToggleAll = () => {
    if (allRevealed) {
      setRevealedIds({});
    } else {
      const next = {};
      filteredQna.forEach((item) => {
        next[item._id] = true;
      });
      setRevealedIds(next);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-rose-50/40 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 sm:p-10 text-white shadow-xl">
          <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-yellow-300/20 blur-2xl" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-3.5 py-1 text-xs sm:text-sm font-medium mb-3">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>सामान्य ज्ञान (GK) प्रश्नोत्तरी</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                महत्वपूर्ण प्रश्न और उत्तर
              </h1>
              <p className="mt-2 text-indigo-100 text-sm sm:text-base max-w-xl">
                अपनी तैयारी को परखें! उत्तर और विस्तृत व्याख्या देखने के लिए किसी भी प्रश्न कार्ड पर क्लिक करें।
              </p>
            </div>

            <div className="flex items-center gap-3 self-start md:self-center">
              <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 px-5 py-3 text-center">
                <p className="text-2xl sm:text-3xl font-extrabold leading-none">
                  {allQna.length}
                </p>
                <p className="text-xs text-indigo-100 mt-1">कुल प्रश्न</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Action Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white/90 backdrop-blur-sm p-3 sm:p-4 rounded-2xl shadow-sm border border-slate-200/80">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="प्रश्न, उत्तर या विषय खोजें... (जैसे: गंगा, अनुच्छेद, इसरो)"
              className="w-full pl-11 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleAll}
              disabled={filteredQna.length === 0}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition active:scale-[0.98]"
            >
              {allRevealed ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  <span>सभी उत्तर छिपाएं</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  <span>सभी उत्तर दिखाएं</span>
                </>
              )}
            </button>

            <button
              onClick={fetchQuestion}
              disabled={loading}
              title="रीफ्रेश करें"
              className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm animate-pulse space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="h-6 w-20 bg-slate-200 rounded-full" />
                  <div className="h-5 w-5 bg-slate-200 rounded-full" />
                </div>
                <div className="h-5 bg-slate-200 rounded w-5/6" />
                <div className="h-5 bg-slate-200 rounded w-2/3" />
                <div className="h-10 bg-slate-100 rounded-xl w-full mt-4" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-rose-800">{error}</h3>
            <button
              onClick={fetchQuestion}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white font-medium hover:bg-rose-700 transition"
            >
              <RefreshCw className="w-4 h-4" />
              पुनः प्रयास करें
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredQna.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
            <HelpCircle className="w-14 h-14 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-700">
              कोई प्रश्न नहीं मिला
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              कृपया अपना सर्च शब्द बदलें या बाद में पुनः प्रयास करें।
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="mt-4 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-600 font-medium text-sm hover:bg-indigo-100 transition"
              >
                सर्च हटाएं
              </button>
            )}
          </div>
        )}

        {/* Q&A Cards Grid */}
        {!loading && !error && filteredQna.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredQna.map((item, index) => {
              const theme = CARD_THEMES[index % CARD_THEMES.length];
              const isRevealed = !!revealedIds[item._id];

              return (
                <div
                  key={item._id || index}
                  className={`group relative overflow-hidden bg-white rounded-2xl border ${theme.border} shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col`}
                >
                  {/* Top Gradient Accent Bar */}
                  <div
                    className={`h-1.5 w-full bg-gradient-to-r ${theme.accentBar}`}
                  />

                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    {/* Card Header */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${theme.badge}`}
                      >
                        प्रश्न #{index + 1}
                      </span>
                      <BookOpen className={`w-4 h-4 ${theme.iconColor} opacity-75`} />
                    </div>

                    {/* Question Text */}
                    <h2 className="text-base sm:text-lg font-semibold text-slate-800 leading-relaxed mb-5 flex-1">
                      {item.question}
                    </h2>

                    {/* Answer & Details Box (Conditional) */}
                    {isRevealed && (
                      <div
                        className={`mb-4 rounded-xl border p-4 ${theme.answerBg} space-y-2 transition-all duration-300`}
                      >
                        <div className="flex items-start gap-2">
                          <CheckCircle2
                            className={`w-5 h-5 mt-0.5 shrink-0 ${theme.iconColor}`}
                          />
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                              सही उत्तर
                            </p>
                            <p
                              className={`text-base font-bold ${theme.answerText}`}
                            >
                              {item.answer}
                            </p>
                          </div>
                        </div>

                        {item.details && (
                          <div className="pt-2 border-t border-black/5">
                            <p className="text-sm text-slate-700 leading-relaxed">
                              <span className="font-semibold text-slate-800">
                                व्याख्या:{" "}
                              </span>
                              {item.details}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Toggle Answer Button */}
                    <button
                      onClick={() => toggleReveal(item._id)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition active:scale-[0.98] ${
                        isRevealed
                          ? `border ${theme.btnOutline} bg-white`
                          : theme.btn
                      }`}
                    >
                      {isRevealed ? (
                        <>
                          <EyeOff className="w-4 h-4" />
                          <span>उत्तर छिपाएं</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" />
                          <span>उत्तर और व्याख्या देखें</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionAndCompo;
