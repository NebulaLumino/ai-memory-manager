"use client";

import { useState, useEffect } from "react";

interface Memory {
  id: string;
  content: string;
  label: string;
  timestamp: string;
  score?: number;
}

const LABEL_COLORS: Record<string, string> = {
  identity: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  user: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  projects: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  tasks: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  ideas: "bg-pink-500/20 text-pink-300 border-pink-500/30",
  general: "bg-slate-500/20 text-slate-300 border-slate-500/30",
};

const EXAMPLE_QUERIES = [
  "What does Nova know about the user?",
  "What projects have been built?",
  "Who is Nova and who are they helping?",
  "What AI tools and skills are available?",
];

export default function Home() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newLabel, setNewLabel] = useState("general");
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"browse" | "search">("browse");
  const [searchDone, setSearchDone] = useState(false);

  const fetchMemories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/memories");
      const data = await res.json();
      setMemories(data.memories || []);
    } catch { setError("Failed to load memories."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMemories(); }, []);

  const addMemory = async () => {
    if (!newContent.trim()) return;
    setAdding(true);
    setError("");
    try {
      const res = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newContent, label: newLabel }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed."); return; }
      setMemories((p) => [data.memory, ...p]);
      setNewContent("");
    } catch { setError("Failed to add memory."); }
    finally { setAdding(false); }
  };

  const deleteMemory = async (id: string) => {
    try {
      await fetch("/api/memories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setMemories((p) => p.filter((m) => m.id !== id));
      setResults((p) => p.filter((m) => m.id !== id));
    } catch { setError("Failed to delete."); }
  };

  const doSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchDone(false);
    setError("");
    setActiveTab("search");
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Search failed."); return; }
      setResults(data.results || []);
      setSearchDone(true);
    } catch { setError("Search failed."); }
    finally { setSearching(false); }
  };

  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") doSearch(query);
  };

  const scoreColor = (score: number) => {
    if (score >= 8) return "text-emerald-300 bg-emerald-500/20";
    if (score >= 5) return "text-amber-300 bg-amber-500/20";
    return "text-slate-400 bg-slate-500/20";
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-2xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🧠</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Memory Manager</h1>
            <p className="text-xs text-slate-400">Semantic memory layer · Powered by DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
        {/* Search */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
          <h3 className="text-white font-bold text-sm">🔍 Semantic Search</h3>
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleSearchKey}
              placeholder="Ask about stored memories..."
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              onClick={() => doSearch(query)}
              disabled={searching || !query.trim()}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold transition-all"
            >
              {searching ? "..." : "Search"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_QUERIES.map((q) => (
              <button key={q} onClick={() => { setQuery(q); doSearch(q); }}
                className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 text-xs border border-white/10 transition-all">
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-white/10">
          {([["browse", "📂 Browse All"], ["search", "🔍 Search Results"]] as const).map(([tab, label]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === tab ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}>
              {label}
            </button>
          ))}
        </div>

        {error && <div className="bg-red-500/20 border border-red-500/40 rounded-xl px-4 py-2.5 text-red-300 text-xs">{error}</div>}

        {/* Browse */}
        {activeTab === "browse" && (
          <div className="space-y-3">
            {loading ? (
              <p className="text-slate-500 text-sm text-center py-8">Loading memories...</p>
            ) : memories.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">No memories yet. Add one below.</p>
            ) : (
              memories.map((m) => (
                <div key={m.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-3">
                  <div className="flex-1 space-y-2">
                    <p className="text-slate-200 text-sm leading-relaxed">{m.content}</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${LABEL_COLORS[m.label] || LABEL_COLORS.general}`}>{m.label}</span>
                      <span className="text-xs text-slate-600">{new Date(m.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button onClick={() => deleteMemory(m.id)} className="text-red-400/60 hover:text-red-300 text-xs self-start shrink-0">✕</button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Search Results */}
        {activeTab === "search" && (
          <div className="space-y-3">
            {searching ? (
              <div className="text-center py-10 space-y-3">
                <span className="text-4xl animate-pulse">🧠</span>
                <p className="text-slate-400 text-sm">Searching memories...</p>
              </div>
            ) : searchDone && results.length === 0 ? (
              <div className="text-center py-10">
                <span className="text-4xl">🤷</span>
                <p className="text-slate-400 text-sm mt-2">No relevant memories found.</p>
              </div>
            ) : results.map((r) => (
              <div key={r.id} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-slate-200 text-sm leading-relaxed flex-1">{r.content}</p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${scoreColor(r.score || 0)}`}>
                    {r.score}/10
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${LABEL_COLORS[r.label] || LABEL_COLORS.general}`}>{r.label}</span>
                  <span className="text-xs text-slate-600">{new Date(r.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Memory */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
          <h3 className="text-white font-bold text-sm">➕ Add New Memory</h3>
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="e.g. User prefers dark mode interfaces and minimal UI design..."
            rows={3}
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
          />
          <div className="flex gap-2 items-center">
            <select value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400">
              {Object.keys(LABEL_COLORS).map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <button onClick={addMemory} disabled={adding || !newContent.trim()}
              className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition-all">
              {adding ? "Adding..." : "Add Memory"}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600">AI Memory Manager · {new Date().getFullYear()} · DeepSeek Semantic Search</p>
      </div>
    </main>
  );
}
