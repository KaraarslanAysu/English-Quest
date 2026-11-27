
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TestSupabasePage() {
  const [wordCount, setWordCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function testConnection() {
      const { count, error } = await supabase
        .from("words")
        .select("*", { count: "exact", head: true });

      if (error) {
        setError(error.message);
        return;
      }

      setWordCount(count);
    }

    testConnection();
  }, []);

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl p-8 shadow-sm text-center max-w-md w-full">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">
          Supabase Connection Test
        </h1>

        {error ? (
          <p className="text-red-500">Connection error: {error}</p>
        ) : wordCount === null ? (
          <p className="text-slate-500">Connecting...</p>
        ) : (
          <div>
            <p className="text-green-600 font-semibold text-lg">
              Connection successful!
            </p>
            <p className="text-slate-600 mt-2">
              Total words in database: {wordCount}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
