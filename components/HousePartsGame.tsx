"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type RoomId = "bedroom" | "bathroom" | "living" | "kitchen";

type GameItem = {
  id: string;
  name: string;
  image_url: string | null;
  room: RoomId;
  sort_order: number;
};

const rooms: { id: RoomId; name: string; label: string; color: string }[] = [
  { id: "bedroom", name: "bedroom", label: "Bedroom", color: "#D9B66F" },
  { id: "bathroom", name: "bathroom", label: "Bathroom", color: "#8DBCB0" },
  { id: "living", name: "living room", label: "Living Room", color: "#D99172" },
  { id: "kitchen", name: "kitchen", label: "Kitchen", color: "#91AD79" },
];

const itemPositions: Record<string, { left: string; top: string; width: string }> = {
  Toilet: { left: "7%", top: "5%", width: "19%" },
  Shower: { left: "30%", top: "4%", width: "27%" },
  "Desk lamp": { left: "69%", top: "4%", width: "19%" },
  Television: { left: "43%", top: "21%", width: "31%" },
  Wardrobe: { left: "5%", top: "30%", width: "26%" },
  Plant: { left: "77%", top: "29%", width: "18%" },
  Mirror: { left: "34%", top: "38%", width: "19%" },
  Bed: { left: "5%", top: "52%", width: "39%" },
  Sofa: { left: "55%", top: "49%", width: "39%" },
  Sink: { left: "5%", top: "79%", width: "19%" },
  Fridge: { left: "34%", top: "76%", width: "26%" },
  Oven: { left: "69%", top: "77%", width: "25%" },
};

export default function HousePartsGame() {
  const [items, setItems] = useState<GameItem[]>([]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<RoomId | null>(null);
  const [mistakes, setMistakes] = useState(0);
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

      const validRooms: RoomId[] = ["bedroom", "bathroom", "living", "kitchen"];
      const validItems = (data ?? []).filter((item) =>
        validRooms.includes(item.room as RoomId)
      ) as GameItem[];

      setItems(validItems);
      setLoading(false);
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, []);

  const remainingItems = items.filter((item) => !placed.includes(item.id));
  const isComplete = items.length > 0 && placed.length === items.length;
  const progress = items.length
    ? Math.round((placed.length / items.length) * 100)
    : 0;

  function speak(word: string) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.85;

    window.speechSynthesis.speak(utterance);
  }

  function placeItem(itemId: string, roomId: RoomId) {
    const item = items.find((entry) => entry.id === itemId);

    if (!item || placed.includes(itemId)) return;

    if (item.room === roomId) {
      setPlaced((current) => [...current, itemId]);
      setSelected(null);
      setDraggedItem(null);

      const roomName = rooms.find((room) => room.id === roomId)?.name;

      setMessage(`Wonderful! ${item.name} belongs in the ${roomName}.`);
      speak(item.name);
    } else {
      setMistakes((current) => current + 1);
      setMessage(`Almost! Try another room for the ${item.name}.`);
      setSelected(null);
      setDraggedItem(null);
    }
  }

  function resetGame() {
    setPlaced([]);
    setSelected(null);
    setDraggedItem(null);
    setDragOver(null);
    setMistakes(0);
    setMessage("A fresh start! Let's furnish the house.");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F1E7]">
        <p className="text-2xl font-black text-[#58745B]">
          Loading House Explorer... 🏡
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F1E7] p-6">
        <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
          <p className="mb-4 text-xl font-black text-[#425A46]">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl bg-[#6F9478] px-5 py-3 font-black text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F1E7] px-4 py-7 text-[#39483B] sm:px-6">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap");

        .house-game {
          font-family: "Nunito", sans-serif;
        }

        .palette-box {
          position: relative;
          width: 100%;
          aspect-ratio: 375 / 605;
          background: linear-gradient(145deg, #fffdf7, #f1eadb);
          border: 2px solid #e5dac5;
          border-radius: 25px;
          box-shadow: 0 12px 30px rgba(63, 105, 83, 0.10);
          overflow: hidden;
        }

        .palette-item {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: grab;
          transition: transform 0.18s ease, filter 0.18s ease;
        }

        .palette-item:hover {
          transform: scale(1.08) rotate(-2deg);
          filter: drop-shadow(0 5px 5px rgba(60, 70, 50, 0.18));
          z-index: 15;
        }

        .palette-item:active {
          cursor: grabbing;
        }

        .palette-item.used {
          opacity: 0.16;
          pointer-events: none;
          filter: grayscale(1);
        }

        .palette-item img {
          width: 100%;
          height: auto;
          max-height: 125px;
          object-fit: contain;
          pointer-events: none;
        }

        .house-overlay {
          position: relative;
          width: 100%;
        }

        .house-svg {
          display: block;
          width: 100%;
          height: auto;
        }

        .drop-zone {
          position: absolute;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          justify-content: space-evenly;
          align-content: flex-end;
          gap: 5px;
          padding: 34px 9px 12px;
          border-radius: 15px;
          transition: background-color 0.2s, outline 0.2s;
        }

        .drop-zone.drag-over {
          background: rgba(255, 255, 255, 0.55);
          outline: 3px dashed #6F9478;
        }

        .dz-bedroom {
          left: 7%;
          top: 20%;
          width: 41%;
          height: 34%;
        }

        .dz-bathroom {
          left: 52%;
          top: 20%;
          width: 41%;
          height: 34%;
        }

        .dz-living {
          left: 7%;
          top: 59%;
          width: 41%;
          height: 34%;
        }

        .dz-kitchen {
          left: 52%;
          top: 59%;
          width: 41%;
          height: 34%;
        }

        .placed-item {
          width: 30%;
          max-height: 100px;
          object-fit: contain;
          filter: drop-shadow(0 3px 4px rgba(50, 60, 40, 0.15));
          pointer-events: none;
        }

        @media (max-width: 960px) {
          .game-scene {
            grid-template-columns: 1fr !important;
          }

          .palette-box {
            max-width: 460px;
            margin: 0 auto;
          }

          .house-column {
            max-width: 760px;
            margin: 0 auto;
            width: 100%;
          }
        }
      `}</style>

      <div className="house-game mx-auto max-w-[1280px]">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              🏡
            </div>

            <div>
              <p className="text-sm font-black uppercase tracking-[.2em] text-[#A77C4E]">
                EnglishQuest • Play & Learn
              </p>

              <h1 className="text-3xl font-black tracking-tight text-[#49664D] sm:text-4xl">
                House Explorer
              </h1>

              <p className="mt-1 text-sm font-bold text-[#8A8B73] sm:text-base">
                Let's find the perfect place for everything!
              </p>
            </div>
          </div>

          <button
            onClick={resetGame}
            className="rounded-2xl border border-[#DFD5C1] bg-white px-5 py-3 font-black text-[#58745B] shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            ↻ Restart
          </button>
        </header>

        <section className="mb-6 rounded-3xl border border-[#E8DECB] bg-[#FFFEFA] p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-black text-[#49664D]">
                Your house is coming together!
              </p>

              <p className="text-sm font-bold text-[#8A8B73]">{message}</p>
            </div>

            <span className="rounded-full bg-[#E4EDDE] px-4 py-2 text-sm font-black text-[#557A59]">
              {placed.length} / {items.length} items
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[#EAE4D6]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D9B66F] via-[#D99172] to-[#6F9478] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <div
          className="game-scene grid items-start gap-7"
          style={{
            gridTemplateColumns: "minmax(280px, 360px) minmax(0, 1fr)",
          }}
        >
          <section>
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <h2 className="text-xl font-black text-[#49664D]">
                  Pick an item
                </h2>

                <p className="text-sm font-bold text-[#8A8B73]">
                  Choose something for your house
                </p>
              </div>

              <span className="rounded-full bg-[#E4EDDE] px-3 py-2 text-sm font-black text-[#557A59]">
                {remainingItems.length} left
              </span>
            </div>

            <div className="palette-box">
              <div className="absolute inset-x-0 top-0 h-12 border-b border-[#E8DECB] bg-white/70" />

              <div className="absolute left-4 top-3 z-10 text-xs font-black uppercase tracking-[.18em] text-[#A77C4E]">
                Furniture & objects
              </div>

              <div className="absolute bottom-4 right-4 z-10 rounded-full bg-[#F5E7C7] px-3 py-1 text-xs font-black text-[#A77C4E]">
                {remainingItems.length} to place
              </div>

              {items.map((item) => {
                const position = itemPositions[item.name] ?? {
                  left: "38%",
                  top: "40%",
                  width: "22%",
                };

                const isUsed = placed.includes(item.id);

                return (
                  <div
                    key={item.id}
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

                      setSelected(selected === item.id ? null : item.id);
                      setMessage(`Now choose a room for ${item.name}.`);
                      speak(item.name);
                    }}
                    className={`palette-item ${isUsed ? "used" : ""} ${
                      selected === item.id
                        ? "rounded-xl outline outline-2 outline-[#6F9478] outline-offset-2"
                        : ""
                    }`}
                    style={position}
                    title={item.name}
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        draggable={false}
                      />
                    ) : (
                      <span className="text-5xl">📦</span>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="mt-3 text-center text-sm font-bold text-[#8A8B73]">
              Drag an item or tap it, then choose a room.
            </p>
          </section>

          <section className="house-column min-w-0">
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <h2 className="text-xl font-black text-[#49664D]">
                  Your little home
                </h2>

                <p className="text-sm font-bold text-[#8A8B73]">
                  Four rooms, one happy house
                </p>
              </div>

              <div className="px-3 py-2 text-xs font-black text-[#6F9478] ">
                <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#58745B] shadow-sm">
            ⭐ Correct: {placed.length}
          </span>

          <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#A77C4E] shadow-sm">
            💡 Tries: {placed.length + mistakes}
          </span>

          <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#C36F59] shadow-sm">
            ❌ Mistakes: {mistakes}
          </span>
              </div>
            </div>

            <div className="rounded-[28px] border border-[#E8DECB] bg-[#FFFEFA] p-2 shadow-[0_16px_40px_rgba(87,100,70,.10)] sm:p-4">
              <div className="house-overlay">
                <svg
                  className="house-svg"
                  viewBox="0 0 820 650"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="roofGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#789475" />
                      <stop offset="100%" stopColor="#49664D" />
                    </linearGradient>

                    <linearGradient id="wallGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFEFA" />
                      <stop offset="100%" stopColor="#F2EBDD" />
                    </linearGradient>

                    <pattern id="bedroomFloor" width="48" height="48" patternUnits="userSpaceOnUse">
                      <rect width="48" height="48" fill="#F5EBD5" />
                      <path d="M0 24H48 M24 0V48" stroke="#E8D8B9" strokeWidth="1" />
                    </pattern>

                    <pattern id="bathroomTiles" width="34" height="34" patternUnits="userSpaceOnUse">
                      <rect width="34" height="34" fill="#E1F0E9" />
                      <path d="M0 0H34V34H0Z" fill="none" stroke="#B8D9CC" strokeWidth="1.5" />
                      <circle cx="17" cy="17" r="2" fill="#B8D9CC" />
                    </pattern>

                    <pattern id="livingFloor" width="55" height="32" patternUnits="userSpaceOnUse">
                      <rect width="55" height="32" fill="#F8E8DD" />
                      <path d="M0 16H55" stroke="#E9CFC1" strokeWidth="2" />
                    </pattern>

                    <pattern id="kitchenTiles" width="36" height="36" patternUnits="userSpaceOnUse">
                      <rect width="36" height="36" fill="#EDF2E5" />
                      <path d="M0 0H36V36H0Z" fill="none" stroke="#CBDCBE" strokeWidth="1.5" />
                    </pattern>
                  </defs>

                  {/* HOUSE ROOF */}
                  <path
                    d="M20 135 L410 12 L800 135 L775 174 L410 65 L45 174 Z"
                    fill="url(#roofGradient)"
                    stroke="#49664D"
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M85 130 L410 37 L735 130"
                    fill="none"
                    stroke="#C1D0AD"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />

                  {Array.from({ length: 15 }, (_, i) => (
                    <path
                      key={i}
                      d={`M${110 + i * 42} 105 l18 22`}
                      stroke="#A9BD9A"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  ))}

                  {/* HOUSE BODY */}
                  <rect
                    x="34"
                    y="130"
                    width="752"
                    height="495"
                    rx="18"
                    fill="url(#wallGradient)"
                    stroke="#49664D"
                    strokeWidth="5"
                  />

                  {/* BEDROOM */}
                  <g>
                    <rect x="58" y="158" width="337" height="218" rx="12" fill="#F7F0E2" stroke="#D9B66F" strokeWidth="4" />
                    <rect x="58" y="158" width="337" height="32" rx="10" fill="#EBD9AC" />
                    <rect x="58" y="190" width="337" height="186" fill="url(#bedroomFloor)" />

                    <rect x="178" y="210" width="95" height="72" rx="5" fill="#fff" stroke="#B69A64" strokeWidth="4" />
                    <rect x="185" y="217" width="81" height="58" fill="#BDE3ED" />
                    <path d="M225 217V275 M185 247H266" stroke="#fff" strokeWidth="4" />
                    <path d="M178 208 Q160 240 177 286 L191 286 L191 210Z" fill="#D9B66F" />
                    <path d="M273 208 Q291 240 274 286 L260 286 L260 210Z" fill="#D9B66F" />

                    <rect x="310" y="210" width="58" height="65" rx="4" fill="#fffaf1" stroke="#B69A64" strokeWidth="3" />
                    <path d="M318 260 Q336 225 360 260Z" fill="#91AD79" />
                    <circle cx="340" cy="229" r="8" fill="#E5BD66" />

                    <rect x="76" y="298" width="95" height="12" rx="3" fill="#B38E76" />
                    <rect x="80" y="310" width="87" height="49" fill="#E5D1BD" stroke="#B38E76" strokeWidth="2" />
                    <path d="M123 310V359" stroke="#B38E76" strokeWidth="2" />
                    <rect x="88" y="318" width="10" height="27" rx="2" fill="#6F9478" />
                    <rect x="101" y="322" width="10" height="23" rx="2" fill="#D99172" />
                    <rect x="134" y="318" width="10" height="27" rx="2" fill="#8DBCB0" />
                    <rect x="148" y="324" width="10" height="21" rx="2" fill="#D9B66F" />

                    <ellipse cx="273" cy="326" rx="83" ry="24" fill="#E7D7B5" />
                    <ellipse cx="273" cy="326" rx="66" ry="15" fill="none" stroke="#C6A96E" strokeWidth="2" />
                    <path d="M215 326H331" stroke="#C6A96E" strokeWidth="2" />
                  </g>

                  {/* BATHROOM */}
                  <g>
                    <rect x="425" y="158" width="337" height="218" rx="12" fill="#EAF5F0" stroke="#8DBCB0" strokeWidth="4" />
                    <rect x="425" y="158" width="337" height="32" rx="10" fill="#C5E2D6" />
                    <rect x="425" y="190" width="337" height="186" fill="url(#bathroomTiles)" />

                    <rect x="542" y="207" width="105" height="62" rx="5" fill="#fff" stroke="#79B0A4" strokeWidth="4" />
                    <rect x="550" y="215" width="89" height="46" fill="#BCE8ED" />
                    <path d="M594 215V261 M550 238H639" stroke="#fff" strokeWidth="4" />

                    <path d="M682 218V286 M714 218V286" stroke="#83AAA4" strokeWidth="4" />
                    <path d="M678 224H718" stroke="#83AAA4" strokeWidth="5" />
                    <path d="M685 228V274 Q700 285 713 274V228" fill="#fff" stroke="#9BCFC4" strokeWidth="2" />
                    <path d="M689 240H709 M689 247H709" stroke="#B7E2D9" strokeWidth="2" />

                    <rect x="450" y="300" width="105" height="9" rx="4" fill="#B18C75" />
                    <rect x="460" y="276" width="12" height="23" rx="3" fill="#D99172" />
                    <rect x="480" y="282" width="16" height="17" rx="3" fill="#D9B66F" />
                    <rect x="505" y="270" width="13" height="29" rx="3" fill="#8DBCB0" />
                    <rect x="525" y="286" width="15" height="13" rx="3" fill="#C9D8B8" />

                    <rect x="574" y="318" width="128" height="30" rx="15" fill="#C0E8DF" />
                    <path d="M590 333H686" stroke="#94D0C4" strokeWidth="2" strokeDasharray="5 5" />
                  </g>

                  {/* LIVING ROOM */}
                  <g>
                    <rect x="58" y="399" width="337" height="207" rx="12" fill="#FFF2EA" stroke="#D99172" strokeWidth="4" />
                    <rect x="58" y="399" width="337" height="32" rx="10" fill="#F1C4AE" />
                    <rect x="58" y="431" width="337" height="175" fill="url(#livingFloor)" />

                    <rect x="91" y="448" width="80" height="65" rx="4" fill="#FFFAF1" stroke="#D7A28D" strokeWidth="3" />
                    <rect x="98" y="455" width="66" height="51" fill="#DCEBD8" />
                    <circle cx="145" cy="467" r="10" fill="#E5BD66" />
                    <path d="M100 500 Q120 470 138 490 Q151 469 163 500Z" fill="#91AD79" />

                    <rect x="210" y="455" width="135" height="8" rx="4" fill="#BD937B" />
                    <rect x="223" y="429" width="13" height="26" rx="2" fill="#91AD79" />
                    <rect x="242" y="435" width="13" height="20" rx="2" fill="#D99172" />
                    <rect x="264" y="425" width="13" height="30" rx="2" fill="#6F9478" />
                    <rect x="288" y="433" width="13" height="22" rx="2" fill="#D9B66F" />
                    <rect x="315" y="430" width="13" height="25" rx="2" fill="#8DBCB0" />

                    <ellipse cx="265" cy="554" rx="78" ry="19" fill="#E9C5B0" />
                    <path d="M202 554V579 M328 554V579" stroke="#B78A73" strokeWidth="6" strokeLinecap="round" />
                    <ellipse cx="265" cy="551" rx="65" ry="13" fill="#F7DFD1" stroke="#C89B83" strokeWidth="2" />

                    <ellipse cx="264" cy="584" rx="112" ry="13" fill="#F0D7CA" />
                    <path d="M177 584H351" stroke="#D7B6A5" strokeWidth="2" strokeDasharray="6 5" />
                  </g>

                  {/* KITCHEN */}
                  <g>
                    <rect x="425" y="399" width="337" height="207" rx="12" fill="#F2F7EB" stroke="#91AD79" strokeWidth="4" />
                    <rect x="425" y="399" width="337" height="32" rx="10" fill="#D6E8C9" />
                    <rect x="425" y="431" width="337" height="175" fill="url(#kitchenTiles)" />

                    <rect x="445" y="451" width="295" height="58" rx="5" fill="#F9FBF4" stroke="#C2D7B5" strokeWidth="2" />

                    {Array.from({ length: 8 }, (_, i) => (
                      <path
                        key={i}
                        d={`M${452 + i * 40} 452V508`}
                        stroke="#D3E2C9"
                        strokeWidth="2"
                      />
                    ))}

                    <path d="M445 480H740" stroke="#D3E2C9" strokeWidth="2" />

                    <path d="M476 461V488 M469 461V470 Q476 479 483 470V461" stroke="#B18F70" strokeWidth="3" fill="none" />
                    <path d="M507 461V489 M501 461H513" stroke="#B18F70" strokeWidth="3" fill="none" />
                    <path d="M537 461V486 Q547 486 547 476V461" stroke="#B18F70" strokeWidth="3" fill="none" />

                    <rect x="644" y="464" width="24" height="39" rx="6" fill="#E8C8A9" stroke="#C5A17E" strokeWidth="2" />
                    <rect x="648" y="458" width="16" height="7" rx="2" fill="#C5A17E" />
                    <rect x="679" y="473" width="25" height="30" rx="6" fill="#C9DFBD" stroke="#A4BD94" strokeWidth="2" />
                    <rect x="684" y="467" width="15" height="7" rx="2" fill="#A4BD94" />

                    <rect x="478" y="545" width="230" height="36" rx="18" fill="#DCE9D2" />
                    <path d="M500 563H686" stroke="#B5CDA8" strokeWidth="2" strokeDasharray="7 5" />
                  </g>

                  {/* ROOM DIVIDERS */}
                  <path d="M410 151V611" stroke="#49664D" strokeWidth="7" strokeLinecap="round" />
                  <path d="M50 387H770" stroke="#49664D" strokeWidth="7" strokeLinecap="round" />

                  {/* DOOR */}
                  <rect x="366" y="540" width="88" height="85" rx="9" fill="#B98F70" stroke="#49664D" strokeWidth="4" />
                  <rect x="375" y="548" width="70" height="77" rx="6" fill="#D9B795" />
                  <path d="M410 548V625" stroke="#B98F70" strokeWidth="2" />
                  <circle cx="435" cy="590" r="4" fill="#49664D" />

                  {/* ROOM LABELS */}
                  {rooms.map((room) => {
                    const positions: Record<RoomId, { x: number; y: number; w: number }> = {
                      bedroom: { x: 78, y: 163, w: 132 },
                      bathroom: { x: 445, y: 163, w: 142 },
                      living: { x: 78, y: 404, w: 150 },
                      kitchen: { x: 445, y: 404, w: 126 },
                    };

                    const p = positions[room.id];

                    return (
                      <g
                        key={room.id}
                        onClick={() => speak(room.name)}
                        style={{ cursor: "pointer" }}
                      >
                        <rect
                          x={p.x}
                          y={p.y}
                          width={p.w}
                          height="27"
                          rx="13"
                          fill={room.color}
                          stroke="#fff"
                          strokeWidth="2"
                        />

                        <text
                          x={p.x + p.w / 2}
                          y={p.y + 18}
                          textAnchor="middle"
                          fontFamily="Nunito, sans-serif"
                          fontSize="14"
                          fontWeight="900"
                          fill="#39483B"
                        >
                          {room.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* DROP ZONES */}
                {rooms.map((room) => {
                  const roomItems = items.filter(
                    (item) =>
                      item.room === room.id && placed.includes(item.id)
                  );

                  return (
                    <div
                      key={room.id}
                      className={`drop-zone dz-${room.id} ${
                        dragOver === room.id ? "drag-over" : ""
                      }`}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setDragOver(room.id);
                      }}
                      onDragLeave={() => setDragOver(null)}
                      onDrop={(event) => {
                        event.preventDefault();

                        const itemId =
                          event.dataTransfer.getData("text/plain") ||
                          draggedItem;

                        setDragOver(null);

                        if (itemId) placeItem(itemId, room.id);
                      }}
                      onClick={() => {
                        if (selected) placeItem(selected, room.id);
                      }}
                    >
                      {roomItems.map((item) =>
                        item.image_url ? (
                          <img
                            key={item.id}
                            src={item.image_url}
                            alt={item.name}
                            className="placed-item"
                          />
                        ) : (
                          <span key={item.id} className="text-3xl">
                            📦
                          </span>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        <footer className="mt-7 flex flex-wrap justify-center gap-3">
          <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#58745B] shadow-sm">
            ⭐ Correct: {placed.length}
          </span>

          <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#A77C4E] shadow-sm">
            💡 Tries: {placed.length + mistakes}
          </span>

          <span className="rounded-2xl border border-[#E8DECB] bg-white px-5 py-3 text-sm font-black text-[#C36F59] shadow-sm">
            ❌ Mistakes: {mistakes}
          </span>
        </footer>

        {isComplete && (
          <div className="mt-7 rounded-[28px] border border-[#E8DECB] bg-[#FFFEFA] p-8 text-center shadow-lg">
            <div className="text-6xl">🎉🏡✨</div>

            <h2 className="mt-3 text-3xl font-black text-[#49664D]">
              Amazing work!
            </h2>

            <p className="mt-2 font-bold text-[#8A8B73]">
              You found the perfect room for every item!
            </p>

            <button
              onClick={resetGame}
              className="mt-5 rounded-2xl bg-[#6F9478] px-7 py-3 font-black text-white shadow-md transition hover:-translate-y-1 hover:bg-[#587D61]"
            >
              Play again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}