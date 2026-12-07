
type HangmanDrawingProps = {
  wrongGuesses?: number;
};

export default function HangmanDrawing({
  wrongGuesses = 0,
}: HangmanDrawingProps) {
  const ink = "#46516A";

  // Hand-drawn pencil style
  const line = {
    fill: "none",
    stroke: ink,
    strokeWidth: 3.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const sketch = {
    fill: "none",
    stroke: ink,
    strokeWidth: 1.2,
    strokeLinecap: "round" as const,
    opacity: 0.35,
  };

  // Faint dashed guide lines
  const guide = {
    fill: "none",
    stroke: "#AFA79D",
    strokeWidth: 1.8,
    strokeDasharray: "3 6",
    strokeLinecap: "round" as const,
    opacity: 0.55,
  };

  return (
    <svg
      viewBox="0 0 260 290"
      className="h-full w-full max-w-75"
      role="img"
      aria-label="Hand-drawn hangman illustration"
    >
      {/* Gallows - pencil sketch */}
      <path d="M25 260 Q85 257 145 260" {...line} />
      <path d="M27 263 Q85 260 143 263" {...sketch} />

      <path d="M70 258 Q68 150 70 35" {...line} />
      <path d="M74 255 Q72 150 73 38" {...sketch} />

      <path d="M68 37 Q120 34 190 37" {...line} />
      <path d="M70 41 Q120 38 187 40" {...sketch} />

      <path d="M188 37 Q186 55 188 76" {...line} />
      <path d="M192 38 Q190 56 191 75" {...sketch} />

      {/* Faint dashed guide: complete person */}
      {wrongGuesses < 1 && (
        <circle cx="188" cy="99" r="22" {...guide} />
      )}

      {wrongGuesses < 2 && (
        <path d="M188 121 Q187 158 188 193" {...guide} />
      )}

      {wrongGuesses < 3 && (
        <path d="M187 139 Q164 151 148 169" {...guide} />
      )}

      {wrongGuesses < 4 && (
        <path d="M189 139 Q211 151 226 169" {...guide} />
      )}

      {wrongGuesses < 5 && (
        <path d="M188 192 Q167 218 151 241" {...guide} />
      )}

      {wrongGuesses < 6 && (
        <path d="M188 192 Q211 218 226 241" {...guide} />
      )}

      {/* Head */}
      {wrongGuesses >= 1 && (
        <>
          <path d="M188 77 Q210 76 211 98 Q212 120 190 121 Q166 120 166 99 Q165 78 188 77Z" {...line} />
          <path d="M190 80 Q207 80 208 99 Q209 117 190 118" {...sketch} />
        </>
      )}

      {/* Body */}
      {wrongGuesses >= 2 && (
        <>
          <path d="M188 121 Q185 155 189 193" {...line} />
          <path d="M192 123 Q190 158 193 190" {...sketch} />
        </>
      )}

      {/* Left arm */}
      {wrongGuesses >= 3 && (
        <>
          <path d="M187 139 Q164 151 148 169" {...line} />
          <path d="M185 143 Q163 155 150 172" {...sketch} />
        </>
      )}

      {/* Right arm */}
      {wrongGuesses >= 4 && (
        <>
          <path d="M189 139 Q211 151 226 169" {...line} />
          <path d="M192 143 Q213 155 228 171" {...sketch} />
        </>
      )}

      {/* Left leg */}
      {wrongGuesses >= 5 && (
        <>
          <path d="M188 192 Q167 218 151 241" {...line} />
          <path d="M185 196 Q164 220 148 239" {...sketch} />
        </>
      )}

      {/* Right leg */}
      {wrongGuesses >= 6 && (
        <>
          <path d="M188 192 Q211 218 226 241" {...line} />
          <path d="M191 196 Q214 220 229 239" {...sketch} />
        </>
      )}

      {/* Pencil doodles */}
      <path
        d="M27 83 l4 9 9 3 -9 4 -4 9 -4 -9 -9 -4 9 -3z"
        fill="#D6C9EA"
      />

      <circle cx="225" cy="222" r="5" fill="#E8B9C6" />
      <circle cx="37" cy="220" r="4" fill="#B9DCCF" />

      <path
        d="M220 55 l3 5 5 2 -5 2 -3 5 -2 -5 -5 -2 5 -2z"
        fill="#E8D59D"
      />
    </svg>
  );
}
