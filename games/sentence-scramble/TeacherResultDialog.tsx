"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  correct: boolean;
  answer: string;
  onRetry: () => void;
  onBack?: () => void;
  onHome?: () => void;
};

export default function TeacherResultDialog({ correct, answer, onRetry, onBack, onHome }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [revealed, setRevealed] = useState(false);

  // Native modal focus management also prevents interaction with the game behind it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={`scramble-result-dialog ${correct ? "is-correct" : "is-incorrect"}`}
      aria-labelledby="teacher-result-title"
      aria-describedby="teacher-result-description"
      onCancel={(event) => {
        event.preventDefault();
        if (correct) onBack?.();
        else onRetry();
      }}
    >
      <div className="scramble-result-icon" aria-hidden="true">{correct ? "✓" : "✕"}</div>
      <h2 id="teacher-result-title">{correct ? "Correct!" : "Incorrect!"}</h2>
      <p id="teacher-result-description">{correct ? "Great job! You did it!" : "Don't worry. Try again!"}</p>
      {(correct || revealed) && (
        <div className="scramble-result-answer" role="status">
          <small>Correct answer</small>
          <strong>{answer}</strong>
        </div>
      )}
      {!correct && (
        <div className="scramble-result-actions">
          <button type="button" className="scramble-result-retry" onClick={onRetry}>↻ Try Again</button>
          <button type="button" className="scramble-result-reveal" aria-expanded={revealed} onClick={() => setRevealed(current => !current)}>
            {revealed ? "Hide Answer" : "Show Answer"}
          </button>
        </div>
      )}
      <div className="scramble-result-navigation">
        {onBack && <button type="button" onClick={onBack} aria-label="Back to Teacher Mode">← Back</button>}
        {onHome && <button type="button" onClick={onHome} aria-label="Back to Home">⌂ Home</button>}
      </div>
    </dialog>
  );
}
