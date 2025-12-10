"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";

const DICT = [
  { word: "array", meaning: "Kumpulan elemen yang terurut." },
  { word: "function", meaning: "Blok kode yang dapat dipanggil dengan nama." },
  { word: "variable", meaning: "Tempat menyimpan nilai data." },
  { word: "loop", meaning: "Struktur untuk mengulangi eksekusi kode." },
  { word: "react", meaning: "Library UI dari Facebook untuk membangun antarmuka." },
];

export default function DictionaryPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<any[]>([]);

  const localResults = DICT.filter((d) => d.word.includes(query.toLowerCase()));

  async function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setResults([]);
    try {
      const res = await fetch(`/api/dictionary/lookup?word=${encodeURIComponent(q)}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || "Word not found");
        return;
      }
      setResults(json.data || []);
    } catch (err: any) {
      setError(err?.message ?? "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-white py-12">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <Search className="w-6 h-6 text-gray-700" />
            <h1 className="text-lg font-bold">Dictionary</h1>
          </div>

          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari kata..." className="flex-1 px-4 py-2 rounded-full bg-gray-100 focus:outline-none" />
            <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded-full">
              {loading ? "Searching..." : "Search Online"}
            </button>
          </form>

          <div className="space-y-3">
            {error ? (
              <p className="text-red-500">{error}</p>
            ) : loading ? (
              <p className="text-gray-500">Loading...</p>
            ) : results.length > 0 ? (
              results.map((entry: any, i: number) => (
                <div key={`${entry.word}-${i}`} className="p-3 border rounded-lg">
                  <div className="font-semibold text-lg">{entry.word}</div>
                  {entry.phonetics && entry.phonetics[0]?.text && (
                    <div className="text-sm text-gray-500">{entry.phonetics[0].text}</div>
                  )}
                  <div className="mt-2 space-y-2">
                    {entry.meanings?.map((m: any, mi: number) => (
                      <div key={mi}>
                        <div className="font-medium text-sm">{m.partOfSpeech}</div>
                        <ul className="list-disc ml-5 text-sm text-gray-700">
                          {m.definitions?.map((d: any, di: number) => (
                            <li key={di} className="mb-1">
                              <div>{d.definition}</div>
                              {d.example && <div className="text-xs text-gray-500">"{d.example}"</div>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : query.trim() === "" ? (
              <p className="text-gray-500">Ketik kata lalu tekan "Search Online" untuk mencari definisi.</p>
            ) : localResults.length === 0 ? (
              <p className="text-gray-500">Tidak ada hasil</p>
            ) : (
              localResults.map((r) => (
                <div key={r.word} className="p-3 border rounded-lg">
                  <div className="font-semibold">{r.word}</div>
                  <div className="text-sm text-gray-600">{r.meaning}</div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
