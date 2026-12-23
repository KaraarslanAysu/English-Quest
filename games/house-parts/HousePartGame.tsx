
"use client";

import { createPronunciationPlayer, pronunciationUnavailable } from "@/lib/pronunciation";
import GameImage from "@/components/game/GameImage";

import { useEffect, useLayoutEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import HouseScene from "./HouseScene";
import { shuffleItems } from "./shuffle-items";

type RoomId = "bedroom" | "bathroom" | "living" | "kitchen";

type GameItem = {
  id: string;
  name: string;
  image_url: string | null;
  room: RoomId;
  sort_order: number;
};

const rooms: {
  id: RoomId;
  name: string;
  label: string;
  color: string;
}[] = [
  { id: "bedroom", name: "bedroom", label: "Bedroom", color: "#D9B66F" },
  { id: "bathroom", name: "bathroom", label: "Bathroom", color: "#8DBCB0" },
  { id: "living", name: "living room", label: "Living Room", color: "#D99172" },
  { id: "kitchen", name: "kitchen", label: "Kitchen", color: "#91AD79" },
];


export default function HousePartsGame() {
  const [items, setItems] = useState<GameItem[]>([]);
  const [paletteItems, setPaletteItems] = useState<GameItem[]>([]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<RoomId | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<"neutral" | "correct" | "incorrect">("neutral");

  const [message, setMessage] = useState(
    "Let's furnish the house! Find the right room for every item."
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("game_items")
        .select("id, name, image_url, room, sort_order")
        .eq("game_slug", "house-parts")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (cancelled) return;

      if (error) {
        console.error(error);
        setError("Could not load game items.");
        setLoading(false);
        return;
      }

      const validRooms: RoomId[] = [
        "bedroom",
        "bathroom",
        "living",
        "kitchen",
      ];

      const validItems = (data ?? []).filter((item) =>
        validRooms.includes(item.room as RoomId)
      ) as GameItem[];

      setItems(validItems);
      setPaletteItems(shuffleItems(validItems));
      setLoading(false);
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, []);

  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [pronunciation] = useState(createPronunciationPlayer);
  // Stop pronunciation when the route is hidden or the game unmounts.
  useLayoutEffect(() => () => {
    pronunciation.stop();
  }, [pronunciation]);

  const remainingItems = items.filter(
    (item) => !placed.includes(item.id)
  );

  const isComplete =
    items.length > 0 && placed.length === items.length;

  const progress = items.length
    ? Math.round((placed.length / items.length) * 100)
    : 0;

  function speak(word: string) {
    void pronunciation.play(word, "en-US", 0.85).then(result => {
      if (result !== "cancelled") setAudioUnavailable(result === "unavailable");
    });
  }

  function placeItem(itemId: string, roomId: RoomId) {
    const item = items.find((entry) => entry.id === itemId);

    if (!item || placed.includes(itemId)) return;

    if (item.room === roomId) {
      setPlaced((current) => [...current, itemId]);
      setFeedback("correct");
      setSelected(null);
      setDraggedItem(null);

      const roomName = rooms.find(
        (room) => room.id === roomId
      )?.name;

      setMessage(
        `Wonderful! ${item.name} belongs in the ${roomName}.`
      );

      speak(item.name);
    } else {
      setMistakes((current) => current + 1);
      setFeedback("incorrect");

      setMessage(
        `Almost! Try another room for the ${item.name}.`
      );

      setSelected(null);
      setDraggedItem(null);
    }
  }

  function resetGame() {
    pronunciation.stop();
    setAudioUnavailable(false);
  // Only a new round changes the palette order; keep the scene order intact.
  setPaletteItems(shuffleItems(items));
  setPlaced([]);
  setSelected(null);
  setDraggedItem(null);
  setDragOver(null);
  setMistakes(0);
  setFeedback("neutral");
  setMessage("A fresh start! Let's furnish the house.");
}

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F1E7]">
        <p className="text-2xl font-semibold text-[#58745B]">
          Loading House Explorer... 🏡
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F1E7] p-6">
        <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
          <p className="mb-4 text-xl font-semibold text-[#425A46]">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="rounded-xl bg-[#6F9478] px-5 py-3 font-semibold text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="house-explorer-page min-h-screen bg-[#F5F1E7] px-4 py-7 text-[#39483B] sm:px-6">
      <div className="house-game mx-auto max-w-[1280px]">

        <header className="house-explorer-header mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="house-explorer-heading flex items-center gap-4">
            <div className="house-explorer-icon flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              🏡
            </div>

            <div>
              <p className="house-explorer-eyebrow text-sm font-medium uppercase tracking-[.2em] text-[#A77C4E]">
                EnglishQuest • Play & Learn
              </p>

              <h1 className="text-3xl font-semibold tracking-tight text-[#49664D] sm:text-4xl">
                House Explorer
              </h1>

              <p className="house-explorer-subtitle mt-1 text-sm font-normal text-[#8A8B73] sm:text-base">
                Let&apos;s find the perfect place for everything!
              </p>
            </div>
          </div>

          <button
            onClick={resetGame}
            className="house-explorer-restart rounded-2xl border border-[#DFD5C1] bg-white px-5 py-3 font-medium text-[#58745B] shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            ↻ Restart
          </button>
        </header>

        {audioUnavailable && <p className="mb-3 text-center text-sm text-[#49664D]" role="status">{pronunciationUnavailable("en-US")}</p>}
        <section className="house-explorer-progress mb-6 rounded-3xl border border-[#E8DECB] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
          <div className="house-explorer-progress-row mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="house-explorer-desktop-message min-w-0">
              <p className="font-semibold text-[#49664D]">
                Your house is coming together!
              </p>

              <p className="text-sm font-normal text-[#8A8B73]">
                {message}
              </p>
            </div>

            <span className="house-explorer-count rounded-full bg-[#E4EDDE] px-4 py-2 text-sm font-medium text-[#557A59]">
              {placed.length} / {items.length} items
            </span>

             <span className="house-explorer-stats rounded-full px-4 py-2 text-sm font-medium text-[#557A59]">
            <span className="house-explorer-stat rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-medium text-[#58745B] shadow-sm">
              ⭐ Correct: {placed.length}
            </span>

            <span className="house-explorer-stat rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-medium text-[#A77C4E] shadow-sm">
              💡 Tries: {placed.length + mistakes}
            </span>

            <span className="house-explorer-stat rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-medium text-[#C36F59] shadow-sm">
              ❌ Mistakes: {mistakes}
            </span>
             </span>
          </div>

          
          <div
            className="house-explorer-track h-3 overflow-hidden rounded-full bg-[#EAE4D6]"
            role="progressbar"
            aria-label="Items placed"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-[#91AD79] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <div className="game-scene grid items-stretch gap-5">
          
            <section className="palette-section">
            <div className="palette-box">
                <div className="palette-heading">
                <span>Furniture & objects</span>
                <span className="palette-count">
                    {remainingItems.length} left
                </span>
                </div>

                <div className="palette-grid">
                {paletteItems.map((item) => {
                    const isUsed = placed.includes(item.id);

                    return (
                    <div
                        key={item.id}
                        role="button"
                        tabIndex={isUsed ? -1 : 0}
                        aria-label={item.name}
                        aria-pressed={selected === item.id}
                        aria-disabled={isUsed}
                        onKeyDown={(event) => {
                          if (event.key !== "Enter" && event.key !== " ") return;
                          event.preventDefault();
                          if (!event.repeat && !isUsed) event.currentTarget.click();
                        }}
                        draggable={!isUsed}
                        onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", item.id);
                        setDraggedItem(item.id);
                        setSelected(item.id);
                        }}
                        onDragEnd={() => {
                        setDraggedItem(null);
                        setDragOver(null);
                        }}
                        onClick={() => {
                        if (isUsed) return;

                        setSelected(
                            selected === item.id ? null : item.id
                        );

                        setFeedback("neutral");
                        setMessage(`Now choose a room for ${item.name}.`);
                        speak(item.name);
                        }}
                        className={`palette-item ${isUsed ? "used" : ""} ${
                        selected === item.id ? "selected" : ""
                        }`}
                        title={item.name}
                    >
                        {item.image_url ? (
                        <GameImage
                            src={item.image_url}
                            width={128}
                            height={128}
                            sizes="(max-width: 960px) 25vw, 128px"
                            loading="eager"
                            alt={item.name}
                            draggable={false}
                        />
                        ) : (
                        <span className="text-4xl">📦</span>
                        )}

                        <span className="palette-item-name">
                        {item.name}
                        </span>
                    </div>
                    );
                })}
                </div>
            </div>
            </section>


          <section className="house-column min-w-0">
            <div className="rounded-[28px] border border-[#E8DECB] bg-[#FFFEFA] p-1 shadow-[0_16px_40px_rgba(87,100,70,.10)] sm:p-2">
              <HouseScene
                items={items}
                rooms={rooms}
                placed={placed}
                draggedItem={draggedItem}
                dragOver={dragOver}
                onDragOver={setDragOver}
                onDragLeave={() => setDragOver(null)}
                onDrop={placeItem}
                onRoomPronounce={speak}
                onRoomClick={(roomId) => {
                  if (selected) {
                    placeItem(selected, roomId);
                  }
                }}
              />
            </div>
          </section>
          <p className="house-mobile-feedback" role="status" data-feedback={feedback}>
            {selected || feedback !== "neutral" ? message : "Tap an item, then choose a room."}
          </p>
        </div>

{isComplete && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-title"
      className="house-explorer-completion w-full max-w-md rounded-[28px] border border-[#E8DECB] bg-[#FFFEFA] p-8 text-center shadow-2xl"
    >
      <div className="text-6xl">🎉🏡✨</div>

      <h2
        id="completion-title"
        className="mt-3 text-3xl font-semibold text-[#49664D]"
      >
        Amazing work!
      </h2>

      <p className="mt-2 font-normal text-[#8A8B73]">
        You found the perfect room for every item!
      </p>

      <button
        onClick={resetGame}
        className="mt-5 rounded-2xl bg-[#6F9478] px-7 py-3 font-semibold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#587D61]"
      >
        Play again
      </button>
    </div>
  </div>
)}

      </div>
    </main>
  );
}
