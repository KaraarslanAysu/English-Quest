
"use client";

import { useEffect, useState } from "react";
import {
  fetchWhoIsItCharacters,
  getAnswer,
  questions,
  type Character,
  type Question,
} from "@/lib/who-is-it";

import "./who-is-it.css";

type HistoryItem = {
  question: string;
  answer: boolean;
};

type QuestionCategory =
  | "Hair"
  | "Eyes"
  | "Accessories"
  | "Facial Features"
  | "Appearance"
  | "Gender";

function getQuestionCategory(text: string): QuestionCategory {
  const value = text.toLowerCase();

  if (/glasses|hat|cap|accessor/.test(value)) return "Accessories";
  if (/beard|mustache|moustache|facial hair/.test(value)) return "Facial Features";
  if (/eye/.test(value)) return "Eyes";
  if (/hair|bald|blonde|brunette|curly|wavy|straight/.test(value)) return "Hair";
  if (/male|female|man|woman|gender/.test(value)) return "Gender";
  if (/skin|complexion/.test(value)) return "Appearance";

  return "Appearance";
}

export default function WhoIsItGame() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [secret, setSecret] = useState<Character | null>(null);

  const [gameReady, setGameReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [eliminated, setEliminated] = useState<string[]>([]);

  const [selectedQuestion, setSelectedQuestion] =
    useState<Question>(questions[0]);

    const [selectedCategory, setSelectedCategory] =
  useState<QuestionCategory>(
    getQuestionCategory(questions[0].text)
  );
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [questionCount, setQuestionCount] = useState(0);

  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [markingMode, setMarkingMode] = useState(false);
  const [guessMode, setGuessMode] = useState(false);

  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);

  const [message, setMessage] = useState("");
  const [gameWon, setGameWon] = useState(false);
  const [guessResult, setGuessResult] = useState<{
  correct: boolean;
  message: string;
} | null>(null);
  // Normalize IDs to prevent string/number comparison issues
  const getCharacterId = (id: string | number) => String(id);

  // =========================================
  // LOAD CHARACTERS
  // =========================================

  useEffect(() => {
    let isMounted = true;

    async function loadCharacters() {
      try {
        setLoading(true);
        setLoadError("");

        const loadedCharacters = await fetchWhoIsItCharacters();

        if (!isMounted) return;

        if (loadedCharacters.length < 2) {
          throw new Error("At least two characters are required.");
        }

        setCharacters(loadedCharacters);

        const randomIndex = Math.floor(
          Math.random() * loadedCharacters.length
        );

        setSecret(loadedCharacters[randomIndex]);
        setGameReady(true);
      } catch (error) {
        console.error("Character loading error:", error);

        if (isMounted) {
          setLoadError(
            "Could not load characters. Please check your Supabase settings."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadCharacters();

    return () => {
      isMounted = false;
    };
  }, []);

  // =========================================
  // GAME STATISTICS
  // =========================================

  const remainingCount = characters.filter(
    (character) =>
      !eliminated.includes(getCharacterId(character.id))
  ).length;

  // =========================================
  // ASK QUESTION
  // =========================================

  const askQuestion = () => {
    if (
      !secret ||
      !gameReady ||
      gameWon ||
      guessMode ||
      markingMode
    ) {
      return;
    }

    const result = getAnswer(secret, selectedQuestion);

    setAnswer(result);
    setQuestionCount((count) => count + 1);

    setHistory((current) => [
      ...current,
      {
        question: selectedQuestion.text,
        answer: result,
      },
    ]);

    setMessage("");
  };

  // =========================================
  // ELIMINATE / RESTORE CHARACTER
  // =========================================

  const toggleElimination = (id: string) => {
    if (gameWon || guessMode) return;

    setEliminated((current) =>
      current.includes(id)
        ? current.filter((characterId) => characterId !== id)
        : [...current, id]
    );
  };

  // =========================================
  // START GUESS MODE
  // =========================================

  const startGuess = () => {
    setGuessMode(true);
    setMarkingMode(false);
    setSelectedGuess(null);

    setMessage(
      "Select the character you think is the mystery character."
    );
  };

  // =========================================
  // CANCEL GUESS MODE
  // =========================================

  const cancelGuess = () => {
    setGuessMode(false);
    setSelectedGuess(null);
    setMessage("");
  };

  // =========================================
  // CONFIRM GUESS
  // =========================================

  const makeGuess = () => {
  if (!secret || !selectedGuess) {
    setMessage("Please select a character first!");
    return;
  }

  if (eliminated.includes(selectedGuess)) {
    setMessage("You cannot guess an eliminated character.");
    return;
  }

  if (selectedGuess === getCharacterId(secret.id)) {
    setGuessResult({
      correct: true,
      message: `Correct! The mystery character was ${secret.name}. You win!`,
    });

    setGameWon(true);
    setGuessMode(false);
    setMarkingMode(false);

    return;
  }

  setGuessResult({
    correct: false,
    message: "Not quite! That's not the mystery character. Try again.",
  });

  setGuessMode(false);
  setSelectedGuess(null);
};

  // =========================================
  // START NEW GAME
  // =========================================

  const restart = () => {
    if (characters.length < 2 || !secret) return;

    const choices = characters.filter(
      (character) =>
        getCharacterId(character.id) !==
        getCharacterId(secret.id)
    );

    const nextSecret =
      choices[Math.floor(Math.random() * choices.length)];

    setSecret(nextSecret);

    setGameReady(true);

    setEliminated([]);

    setSelectedQuestion(questions[0]);
    setSelectedCategory(getQuestionCategory(questions[0].text));

    setAnswer(null);
    setQuestionCount(0);
    setHistory([]);

    setSelectedGuess(null);

    setMarkingMode(false);
    setGuessMode(false);

    setMessage("");
    setGameWon(false);
  };

  // =========================================
  // SELECT CHARACTER
  // =========================================

  const handleCharacterClick = (character: Character) => {
    const characterId = getCharacterId(character.id);

    const isEliminated = eliminated.includes(characterId);

    if (gameWon) return;

    if (guessMode) {
      if (isEliminated) return;

      setSelectedGuess(characterId);
      setMessage("");

      return;
    }

    if (markingMode) {
      toggleElimination(characterId);
    }
  };

  // =========================================
  // SELECT QUESTION
  // =========================================

  const handleQuestionSelect = (question: Question) => {
  setSelectedQuestion(question);
  setSelectedCategory(getQuestionCategory(question.text));
  setAnswer(null);
  setMessage("");
  };

  // =========================================
  // LOADING SCREEN
  // =========================================

  if (loading) {
    return (
      <main className="who-game">
        <div className="who-loading">
          Loading characters...
        </div>
      </main>
    );
  }

  // =========================================
  // ERROR SCREEN
  // =========================================

  if (loadError || !secret) {
    return (
      <main className="who-game">
        <div className="who-loading">
          {loadError || "No characters available."}
        </div>
      </main>
    );
  }

  // =========================================
  // MAIN GAME
  // =========================================

  return (
    <main className="who-game">

      {/* HEADER */}

      <header className="who-header">

        <div className="who-brand">

          <div className="who-logo">
            WHO
            <br />
            IS IT?
          </div>

          <div>
            <h1>WHO IS IT?</h1>
            <p>
              Ask questions and find the mystery character!
            </p>
          </div>

        </div>
  <p className="who-remaining">
              Remaining characters:{" "}
              <strong>{remainingCount}</strong>
            </p>
        <div className="who-stats">

          <div className="who-stat">
            Questions: {questionCount}
          </div>

          <button type="button" onClick={restart}>
            ↻ New Game
          </button>

        </div>

      </header>

      <div className="who-layout">

        {/* ================================= */}
        {/* CHARACTER BOARD */}
        {/* ================================= */}

        <section className="">
          {/* GAME CONTROLS */}

        <div className="who-controls-row">

          {/* PENCIL MODE */}

          <section className="who-panel-box">

          {/*  <h2>ELIMINATE CHARACTERS</h2>*/}

            <button
              type="button"
              className={`who-pencil-button ${
                markingMode ? "active" : ""
              }`}
              disabled={guessMode || gameWon}
              onClick={() => {
                setMarkingMode((current) => !current);
                setMessage("");
              }}
            >

              <span className="who-guess-icon">✏️</span> {" "}
              {markingMode
                ? "FINISH MARKING"
                : "CROSS OUT CHARACTERS"}

            </button>

            <p className="who-help">
              {markingMode
                ? "Click a character to eliminate or restore it."
                : ""}
            </p>

          </section>

          {/* GUESS MODE */}

          <section className="who-panel-box">

            {/* <h2 >MAKE YOUR GUESS</h2> */}

            {!guessMode ? (

              <button
                type="button"
                className="who-guess-button"
                disabled={
                  !gameReady ||
                  gameWon ||
                  markingMode
                }
                onClick={startGuess}
              > <span className="who-guess-icon">🎯</span> MAKE A GUESS
              </button>

            ) : (

              <>

                <p className="who-help">
                  Selected:{" "}
                  <strong>
                    {characters.find(
                      (character) =>
                        getCharacterId(character.id) ===
                        selectedGuess
                    )?.name || "None"}
                  </strong>
                </p>

                <button
                  type="button"
                  className="who-guess-button"
                  onClick={makeGuess}
                  disabled={!selectedGuess}
                >
                  CONFIRM GUESS
                </button>

                <button
                  type="button"
                  className="who-pencil-button"
                  style={{ marginTop: 10 }}
                  onClick={cancelGuess}
                >
                  CANCEL GUESS
                </button>

              </>

            )}

          </section>
          </div>
          <section className="who-board-section">
          <div
            className="who-board"
            aria-label="Character board"
          >

            {characters.map((character) => {

              const characterId = getCharacterId(character.id);

              const isEliminated =
                eliminated.includes(characterId);

              const isSelected =
                selectedGuess === characterId;

              return (

                <button
                  type="button"
                  key={characterId}
                  disabled={
                    !gameReady ||
                    gameWon ||
                    (guessMode && isEliminated) ||
                    (!guessMode && !markingMode)
                  }
                  className={[
                    "who-character",
                    isEliminated ? "is-eliminated" : "",
                    isSelected ? "is-selected" : "",
                    guessMode ? "guess-mode" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() =>
                    handleCharacterClick(character)
                  }
                  aria-pressed={isSelected}
                  aria-label={`Character ${character.name}, ${
                    isEliminated ? "eliminated" : "available"
                  }`}
                >

                  <img
                    src={character.imageUrl}
                    alt={character.name}
                    className="who-character-image"
                    draggable={false}
                  />

                  <span>{character.name}</span>

                </button>

              );
            })}

          </div>
</section>
          <div className="who-board-hint">

            {!gameReady
              ? "Preparing your game..."
              : gameWon
              ? "🎉 You found the mystery character!"
              : guessMode
              ? "🎯 GUESS MODE: Select the character you think is correct."
              : markingMode
              ? "✏️ Click characters to cross them out. Click again to restore."
              : "ℹ️ Activate pencil mode to eliminate characters."}

          </div>

        </section>

        {/* ================================= */}
        {/* GAME CONTROL PANEL */}
        {/* ================================= */}

        <aside className="who-panel">

          {/* MYSTERY CHARACTER

          <section className="who-panel-box">

            <h2>MYSTERY CHARACTER</h2>

            <div className="who-mystery-card">
              {gameWon ? "✓" : "?"}
            </div>

            <p className="who-mystery-note">
              {gameWon
                ? "Mystery character found!"
                : "Find the hidden character!"}
            </p>



          </section> */}

{/* QUESTION BUILDER */}

<section className="who-panel-box who-question-builder">

  <h2>ASK A QUESTION</h2>

  {/*<p className="who-help">
    Choose a category, then select a question.
  </p>*/}

  {/* CATEGORIES */}

  <div className="who-category-list">

    {Array.from(
      new Set(questions.map((question) =>
        getQuestionCategory(question.text)
      ))
    ).map((category) => (

      <button
        type="button"
        key={category}
        className={
          selectedCategory === category
            ? "who-category-button active"
            : "who-category-button"
        }
        disabled={
          !gameReady ||
          gameWon ||
          guessMode ||
          markingMode
        }
        onClick={() => {
          setSelectedCategory(category as QuestionCategory);

          const firstQuestion = questions.find(
            (question) =>
              getQuestionCategory(question.text) === category
          );

          if (firstQuestion) {
            handleQuestionSelect(firstQuestion);
          }
        }}
      >
        {category === "Hair" && "💇"}
        {category === "Eyes" && "👀"}
        {category === "Accessories" && "🧢"}
        {category === "Facial Features" && "🙂"}
        {category === "Appearance" && "👤"}
        {category === "Gender" && "⚧"}

        {" "}{category}
      </button>

    ))}

  </div>

  {/* QUESTIONS */}

  <div className="who-category-questions">

    {questions
      .filter(
        (question) =>
          getQuestionCategory(question.text) === selectedCategory
      )
      .map((question) => (

        <button
          type="button"
          key={question.id}
          className={
            selectedQuestion.id === question.id
              ? "who-question-option active"
              : "who-question-option"
          }
          disabled={
            !gameReady ||
            gameWon ||
            guessMode ||
            markingMode
          }
          onClick={() => handleQuestionSelect(question)}
        >
          {question.text}
        </button>

      ))}

  </div>

  {/* SELECTED QUESTION */}

  <div className="who-selected-question">

    <span>YOUR QUESTION</span>

    <p>{selectedQuestion.text}</p>

  </div>

  <button
    type="button"
    className="who-ask-button"
    onClick={askQuestion}
    disabled={
      !gameReady ||
      gameWon ||
      guessMode ||
      markingMode
    }
  >
    SEND QUESTION →
  </button>

  {answer !== null && (

    <div
      className={`who-answer-result ${
        answer ? "yes" : "no"
      }`}
      role="status"
    >
      {answer ? "✓ YES!" : "✕ NO!"}
    </div>

  )}

</section>
          {/* QUESTION HISTORY */}

          <section className="who-panel-box who-history">

            <h2>QUESTION HISTORY</h2>

            <div className="who-history-list">

              {history.length === 0 ? (

                <p className="who-history-empty">
                  No questions asked yet.
                </p>

              ) : (

                history.map((item, index) => (

                  <div
                    className="who-history-item"
                    key={index}
                  >

                    <p>
                      <strong>You:</strong>{" "}
                      {item.question}
                    </p>

                    <span
                      className={
                        item.answer
                          ? "answer-yes"
                          : "answer-no"
                      }
                    >
                      → {item.answer ? "YES" : "NO"}
                    </span>

                  </div>

                ))

              )}

            </div>

          </section>

          {/* GAME MESSAGE */}

          {message && (

            <p
              className={`who-message ${
                gameWon ? "success" : ""
              }`}
              role="status"
            >
              {message}
            </p>

          )}

        </aside>

      </div>

      {/* ================================= */}
      {/* QUESTION SELECTION BAR */}
      {/* ================================= */}

      {/* ================================= */}
      {/* QUESTION SELECTION BAR */}
      {/* ================================= */}

      {guessResult && (
        <div className="who-popup-overlay">
          <div
            className={`who-popup ${
              guessResult.correct ? "correct" : "incorrect"
            }`}
          >
            <div className="who-popup-icon">
              {guessResult.correct ? "🎉" : "❌"}
            </div>

            <h2>
              {guessResult.correct ? "Correct Guess!" : "Wrong Guess!"}
            </h2>

            <p>{guessResult.message}</p>

            <button
              type="button"
              onClick={() => {
                if (guessResult.correct) {
                  restart();
                }

                setGuessResult(null);
              }}
            >
              {guessResult.correct ? "NEW GAME" : "TRY AGAIN"}
            </button>
          </div>
        </div>
      )}

    </main>
  );
}
