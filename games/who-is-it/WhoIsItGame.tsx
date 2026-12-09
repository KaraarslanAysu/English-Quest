
"use client";

import { useEffect, useState } from "react";
import {
  characters,
  getAnswer,
  questions,
  type Character,
  type Question,
} from "@/lib/who-is-it";
import "./who-is-it.css";

function CharacterAvatar({ character }: { character: Character }) {
  const hair = {
    red: "#c95735",
    brown: "#6b3d27",
    blond: "#e7b64d",
    black: "#29232a",
  }[character.hairColor];

  return (
    <svg viewBox="0 0 100 100" className="who-avatar" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#f3e8ff" />
      <path d="M18 88 Q12 45 27 24 Q50 2 73 24 Q88 45 82 88" fill={hair} />
      <ellipse cx="50" cy="52" rx="29" ry="34" fill={character.skinColor} />
      <path d="M21 43 Q22 12 50 16 Q78 12 79 43 L70 32 Q50 23 30 34 Z" fill={hair} />
      <circle cx="39" cy="49" r="4" fill="#302b35" />
      <circle cx="61" cy="49" r="4" fill="#302b35" />
      <path d="M40 66 Q50 74 60 66" fill="none" stroke="#9c4b4b" strokeWidth="3" strokeLinecap="round" />
      {character.wearsGlasses && (
        <g fill="none" stroke="#34445d" strokeWidth="3">
          <circle cx="39" cy="49" r="10" />
          <circle cx="61" cy="49" r="10" />
          <path d="M49 49 H51" />
        </g>
      )}
      {character.wearsHat && (
        <g fill="#4d79c7">
          <path d="M23 31 Q50 4 77 31 L74 38 H26 Z" />
          <ellipse cx="50" cy="38" rx="35" ry="6" />
        </g>
      )}
      <path d="M20 100 Q22 82 50 82 Q78 82 80 100" fill="#6c8ed4" />
    </svg>
  );
}

export default function WhoIsItGame() {
  const [secret, setSecret] = useState<Character>(characters[0]);
  const [gameReady, setGameReady] = useState(false);

  const [eliminated, setEliminated] = useState<string[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question>(questions[0]);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [questionCount, setQuestionCount] = useState(0);

  const [markingMode, setMarkingMode] = useState(false);
  const [guessMode, setGuessMode] = useState(false);
  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [gameWon, setGameWon] = useState(false);

  useEffect(() => {
    const randomCharacter =
      characters[Math.floor(Math.random() * characters.length)];

    setSecret(randomCharacter);
    setGameReady(true);
  }, []);

  const askQuestion = () => {
    if (!gameReady || gameWon) return;

    setAnswer(getAnswer(secret, selectedQuestion));
    setQuestionCount((count) => count + 1);
    setMessage("");
  };

  const toggleElimination = (id: string) => {
    if (gameWon || guessMode) return;

    setEliminated((current) =>
      current.includes(id)
        ? current.filter((characterId) => characterId !== id)
        : [...current, id]
    );
  };

  const startGuess = () => {
    setGuessMode(true);
    setMarkingMode(false);
    setSelectedGuess(null);
    setMessage("Choose the mystery character!");
  };

  const makeGuess = () => {
    if (!selectedGuess) {
      setMessage("Please select a character!");
      return;
    }

    const guessedCharacter = characters.find(
      (character) => character.id === selectedGuess
    );

    if (selectedGuess === secret.id) {
      setMessage(`Correct! The character was ${secret.name}. You win!`);
      setGameWon(true);
    } else {
      setMessage("Not quite! Try again.");
      setGuessMode(false);
      setSelectedGuess(null);
    }

    if (!guessedCharacter) {
      setMessage("Character not found.");
    }
  };

  const restart = () => {
    const choices = characters.filter(
      (character) => character.id !== secret.id
    );

    setSecret(choices[Math.floor(Math.random() * choices.length)]);
    setEliminated([]);
    setSelectedQuestion(questions[0]);
    setAnswer(null);
    setQuestionCount(0);
    setSelectedGuess(null);
    setMessage("");
    setMarkingMode(false);
    setGuessMode(false);
    setGameWon(false);
  };

  return (
    <main className="who-game">
      <header className="who-header">
        <div>
          <p className="who-eyebrow">ENGLISH QUEST</p>
          <h1>Who Is It?</h1>
          <p>Ask questions and find the mystery character!</p>
        </div>

        <div className="who-stats">
          <span>Questions: {questionCount}</span>
          <button type="button" onClick={restart}>New Game</button>
        </div>
      </header>

      <div className="who-layout">
        <section className="who-board" aria-label="Character board">
          {characters.map((character) => {
            const isEliminated = eliminated.includes(character.id);
            const isSelected = selectedGuess === character.id;

            return (
              <button
                type="button"
                key={character.id}
                disabled={!gameReady || gameWon}
                className={`who-character
                  ${isEliminated ? "is-eliminated" : ""}
                  ${isSelected ? "is-selected" : ""}
                  ${guessMode ? "guess-mode" : ""}
                `}
                onClick={() => {
                  if (guessMode) {
                    setSelectedGuess(character.id);
                    setMessage("");
                  } else if (markingMode) {
                    toggleElimination(character.id);
                  }
                }}
                aria-pressed={isSelected}
              >
                <CharacterAvatar character={character} />
                <span>{character.name}</span>
                <small>
                  {isEliminated
                    ? "Eliminated"
                    : isSelected
                    ? "Selected"
                    : guessMode
                    ? "Choose character"
                    : "Character"}
                </small>
              </button>
            );
          })}
        </section>

        <aside className="who-panel">
          <section className="who-question-box">
            <h2>Step 1: Ask a Question</h2>

            <p className="who-question-text">
              {selectedQuestion.text}
            </p>

            <div className="who-answer">
              <button
                type="button"
                onClick={askQuestion}
                disabled={!gameReady || gameWon}
              >
                Ask Question
              </button>

              {answer !== null && (
                <strong className={answer ? "answer-yes" : "answer-no"}>
                  {answer ? "YES!" : "NO!"}
                </strong>
              )}
            </div>
          </section>

          <section className="who-quick-questions">
            <h2>Choose a Question</h2>

            {questions.map((question) => (
              <button
                type="button"
                key={question.id}
                disabled={gameWon || guessMode}
                className={
                  selectedQuestion.id === question.id ? "is-active" : ""
                }
                onClick={() => {
                  setSelectedQuestion(question);
                  setAnswer(null);
                  setMessage("");
                }}
              >
                {question.text}
              </button>
            ))}
          </section>

          <section className="who-question-box">
            <h2>Step 2: Cross Out Characters</h2>

            <button
              type="button"
              className={`who-pencil-button ${markingMode ? "active" : ""}`}
              disabled={guessMode || gameWon}
              onClick={() => setMarkingMode(!markingMode)}
            >
              ✏️ {markingMode ? "Finish Marking" : "Cross Out Characters"}
            </button>

            <p className="who-help">
              {markingMode
                ? "Click characters to cross them out. Click again to restore."
                : "Turn on pencil mode to eliminate characters."}
            </p>
          </section>

          <section className="who-question-box">
            <h2>Step 3: Make Your Guess</h2>

            {!guessMode ? (
              <button
                type="button"
                className="who-guess-button"
                disabled={!gameReady || gameWon}
                onClick={startGuess}
              >
                Make a Guess
              </button>
            ) : (
              <>
                <p className="who-help">
                  Selected: {characters.find(c => c.id === selectedGuess)?.name || "None"}
                </p>
                <button
                  type="button"
                  className="who-guess-button"
                  onClick={makeGuess}
                >
                  Confirm Guess
                </button>
              </>
            )}
          </section>

          {message && (
            <p className="who-message" role="status">
              {message}
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
