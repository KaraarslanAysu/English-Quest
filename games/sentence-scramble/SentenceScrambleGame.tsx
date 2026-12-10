
"use client";

import { useEffect, useRef, useState } from "react";
import TeacherResultDialog from "./TeacherResultDialog";
import { evaluateSentence, shuffleWords } from "./gameplay";
import {
  sentenceQuestions,
  type SentenceQuestion,
} from "@/lib/sentence-scramble";
import "./sentence-scramble.css";

type SentenceScrambleGameProps = {
  questions?: SentenceQuestion[];
  mode?: "solo" | "teacher";
  onBack?: () => void;
  onHome?: () => void;
};

export default function SentenceScrambleGame({
  questions = sentenceQuestions,
  mode = "solo",
  onBack,
  onHome,
}: SentenceScrambleGameProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<
    "success" | "error" | ""
  >("");
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const question: SentenceQuestion = questions[questionIndex];
  const [teacherWords, setTeacherWords] = useState<string[] | null>(null);
  const [teacherResult, setTeacherResult] = useState<"correct" | "incorrect" | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const words = mode === "teacher" && teacherWords ? teacherWords : question.words;

  // Keep the result visible after checking at the bottom of a short viewport.
  useEffect(() => {
    if (feedback && !teacherResult) feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [feedback, teacherResult]);

  const progress = completed
    ? 100
    : ((questionIndex + (feedbackType === "success" ? 1 : 0)) /
        questions.length) *
      100;

  const availableWords = words
    .map((word, index) => ({ word, index }))
    .filter(({ index }) => !selectedWords.includes(String(index)));

  function addWord(originalIndex: number) {
    if (feedbackType === "success") return;
    if (selectedWords.includes(String(originalIndex))) return;

    setSelectedWords((current) => [
      ...current,
      String(originalIndex),
    ]);

    setFeedback("");
    setFeedbackType("");
  }

  function removeWord(position: number) {
    if (feedbackType === "success") return;

    setSelectedWords((current) =>
      current.filter((_, index) => index !== position)
    );

    setFeedback("");
    setFeedbackType("");
  }

  function handleDrop() {
    if (draggedIndex === null) return;

    addWord(draggedIndex);
    setDraggedIndex(null);
  }

  function checkAnswer() {
    if (feedbackType === "success" || teacherResult) return;
    const result = evaluateSentence(selectedWords.map(index => words[Number(index)]), question.answer);

    if (result === "incomplete") {
      setFeedback("Add all the words to complete the sentence!");
      setFeedbackType("error");
      return;
    }

    if (result === "correct") {
      setScore(current => current + 10);
      setFeedback("Your sentence is correct.");
      setFeedbackType("success");
    } else {
      setMistakes(current => current + 1);
      setFeedback("Try changing the word order.");
      setFeedbackType("error");
    }

    if (mode === "teacher") setTeacherResult(result);
  }

  function retryTeacherQuestion() {
    setTeacherWords(shuffleWords(question.answer));
    setTeacherResult(null);
    setSelectedWords([]);
    setFeedback("");
    setFeedbackType("");
    setShowHint(false);
    setDraggedIndex(null);
  }

  function nextQuestion() {
    if (questionIndex === questions.length - 1) {
      setCompleted(true);
      return;
    }

    setQuestionIndex((current) => current + 1);
    setSelectedWords([]);
    setFeedback("");
    setFeedbackType("");
    setShowHint(false);
    setDraggedIndex(null);
  }

  function restartGame() {
    setTeacherWords(null);
    setTeacherResult(null);
    setQuestionIndex(0);
    setSelectedWords([]);
    setFeedback("");
    setFeedbackType("");
    setShowHint(false);
    setScore(0);
    setMistakes(0);
    setCompleted(false);
    setDraggedIndex(null);
  }

  return (
    <main className="scramble-page">
      <div className="scramble-container">
        <header className="scramble-header">
          <div className="scramble-brand">
            <div className="scramble-logo">🧩</div>
            <div>
              <p className="scramble-eyebrow">
                ENGLISHQUEST • PLAY & LEARN
              </p>
              <h1>Sentence Scramble</h1>
              <p className="scramble-subtitle">
                Put the words in the right order!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {onBack && (
              <button
                className="scramble-restart"
                onClick={onBack}
              >
                ← Back
              </button>
            )}

            <button
              className="scramble-restart"
              onClick={restartGame}
            >
              ↻ Restart
            </button>
          </div>
        </header>

        <section className="scramble-stats">
          <div className="stat-card">
            <span>⭐</span>
            <div>
              <small>Score</small>
              <strong>{score}</strong>
            </div>
          </div>

          <div className="stat-card">
            <span>🏆</span>
            <div>
              <small>Question</small>
              <strong>
                {questionIndex + 1}/{questions.length}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <span>💡</span>
            <div>
              <small>Mistakes</small>
              <strong>{mistakes}</strong>
            </div>
          </div>
        </section>

        <section className="scramble-progress">
          <div className="progress-label">
            <span>Your adventure</span>
            <strong>
              {completed ? questions.length : questionIndex + (feedbackType === "success" ? 1 : 0)}
              /{questions.length} completed
            </strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <section className="scramble-game-card">
          <div className="game-card-top">
            <span className="level-badge">
              {question.level} Level
            </span>
            <span className="question-number">
              Challenge {questionIndex + 1}
            </span>
          </div>

          <div className="game-instruction">
            <div className="instruction-icon">🚀</div>
            <div>
              <h2>Build the sentence!</h2>
              <p>
                Drag the words or tap them to put them in order.
              </p>
            </div>
            {feedback && !teacherResult && (
              <div ref={feedbackRef} className={`scramble-inline-feedback ${feedbackType}`} role="status">
                <strong><span aria-hidden="true">{feedbackType === "success" ? "✓" : "✕"}</span>{" "}{feedbackType === "success" ? "Correct!" : feedback.startsWith("Add all") ? "Not finished!" : "Incorrect!"}</strong>
                <p>{feedback}</p>
                {mode === "solo" && feedbackType === "success" && (
                  <p className="scramble-inline-meaning"><b>Meaning:</b> {question.translation}</p>
                )}
              </div>
            )}
          </div>

          <div
            className="answer-area"
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
          >
            <p className="area-label">YOUR SENTENCE</p>

            <div className="answer-words">
              {selectedWords.length === 0 && (
                <span className="answer-placeholder">
                  Drop the words here...
                </span>
              )}

              {selectedWords.map((wordIndex, position) => (
                <button
                  key={`${wordIndex}-${position}`}
                  className="word-tile answer-tile"
                  onClick={() => removeWord(position)}
                  title="Click to remove this word"
                >
                  {words[Number(wordIndex)]}
                  <span className="remove-word">×</span>
                </button>
              ))}
            </div>
          </div>

          <div className="word-bank">
            <div className="word-bank-heading">
              <strong>Word bank</strong>
              <span>Choose the words below</span>
            </div>

            <div className="word-list">
              {availableWords.map(({ word, index }) => (
                <button
                  key={index}
                  draggable
                  onDragStart={() => setDraggedIndex(index)}
                  onDragEnd={() => setDraggedIndex(null)}
                  onClick={() => addWord(index)}
                  className="word-tile"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          <div className="game-actions">
            <button
              className="hint-button"
              onClick={() => setShowHint((current) => !current)}
            >
              💡 {showHint ? "Hide hint" : "Need a hint?"}
            </button>

            {mode === "solo" && feedbackType === "success" ? (
              <button className="next-button scramble-inline-next" onClick={nextQuestion}>
                {questionIndex === questions.length - 1 ? "Finish Adventure 🎉" : "Next Challenge →"}
              </button>
            ) : (
              <button className="check-button" onClick={checkAnswer} disabled={feedbackType === "success"}>
                Check Answer ✓
              </button>
            )}
          </div>

          {showHint && (
            <div className="hint-message">
              💡 {question.hint}
            </div>
          )}
        </section>

        <footer className="scramble-footer">
          <span>🌟 Every sentence makes you smarter!</span>
          <span>Keep going, word explorer!</span>
        </footer>
      </div>

      {mode === "teacher" && teacherResult && (
        <TeacherResultDialog
          correct={teacherResult === "correct"}
          answer={question.answer.join(" ")}
          onRetry={retryTeacherQuestion}
          onBack={onBack}
          onHome={onHome}
        />
      )}

      {completed && (
        <div className="completion-overlay">
          <div
            className="completion-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="completion-title"
          >
            <div className="completion-emoji">🎉🏆✨</div>
            <h2 id="completion-title">Amazing Work!</h2>
            <p>
              {mode === "teacher"
                ? "You completed the teacher's sentence challenge!"
                : "You completed all the sentence challenges!"}
            </p>

            <div className="final-score">
              <span>⭐ Your score</span>
              <strong>{score}</strong>
            </div>

            <p className="mistake-summary">
              Mistakes: {mistakes}
            </p>

            <button
              className="next-button"
              onClick={restartGame}
            >
              Play Again ↻
            </button>

            {onBack && (
              <button
                className="hint-button mt-3"
                onClick={onBack}
              >
                ← Back
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
