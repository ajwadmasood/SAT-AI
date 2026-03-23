"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { useAuth } from "@/components/auth-provider";
import { auth } from "@/lib/firebase";

const questions = [
  {
    id: 1,
    prompt: "If 3x + 5 = 20, what is the value of x?",
    options: ["3", "5", "10", "15"],
    answer: "5",
  },
  {
    id: 2,
    prompt: "A rectangle has a length of 12 and a width of 4. What is its area?",
    options: ["16", "32", "48", "56"],
    answer: "48",
  },
  {
    id: 3,
    prompt: "What is the slope of the line passing through (2, 3) and (6, 11)?",
    options: ["1", "2", "3", "4"],
    answer: "2",
  },
  {
    id: 4,
    prompt: "If y = 2x^2 and x = 3, what is the value of y?",
    options: ["6", "9", "12", "18"],
    answer: "18",
  },
  {
    id: 5,
    prompt: "The average of 8, 10, and n is 12. What is n?",
    options: ["14", "16", "18", "20"],
    answer: "18",
  },
];

export default function PracticePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/");
    }
  }, [loading, router, user]);

  async function handleSignOut() {
    if (!auth) {
      return;
    }

    await signOut(auth);
    router.replace("/");
  }

  if (loading) {
    return (
      <main className="status-screen">
        <p>Loading your SAT practice...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="status-screen">
        <p>Redirecting to login...</p>
      </main>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <main className="practice-shell">
      <nav className="practice-nav">
        <div className="practice-brand">
          <span className="practice-brand-mark">S</span>
          <div>
            <p className="eyebrow">SATEZ</p>
            <p className="practice-brand-copy">SAT Math Drill</p>
          </div>
        </div>

        <div className="practice-nav-right">
          <p className="practice-user">
            {user.displayName ? user.displayName : "Signed in student"}
          </p>
          <button type="button" className="secondary-button" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </nav>

      <section className="practice-hero">
        <p className="eyebrow">Protected Practice</p>
        <h1>Answer one SAT math question at a time.</h1>
        <p className="intro">
          Welcome back{user.displayName ? `, ${user.displayName}` : ""}. Move through
          the set with next and previous controls, just like a focused guided drill.
        </p>
      </section>

      <section className="question-stage" aria-label="SAT math questions">
        <aside className="question-sidebar">
          <p className="question-sidebar-label">Question Navigator</p>
          <div className="question-dots">
            {questions.map((question, index) => (
              <button
                key={question.id}
                type="button"
                className={index === currentIndex ? "question-dot active" : "question-dot"}
                onClick={() => setCurrentIndex(index)}
                aria-label={`Go to question ${question.id}`}
              >
                {question.id}
              </button>
            ))}
          </div>
          <p className="question-sidebar-copy">
            College Board repeats patterns. Identify the question type first, then
            solve with confidence.
          </p>
        </aside>

        <article className="question-focus-card">
          <div className="question-header">
            <span className="question-number">Question {currentQuestion.id}</span>
            <span className="answer-pill">Answer: {currentQuestion.answer}</span>
          </div>

          <div className="question-progress">
            <div className="question-progress-track">
              <div
                className="question-progress-fill"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
            <span>
              {currentIndex + 1} / {questions.length}
            </span>
          </div>

          <h2>{currentQuestion.prompt}</h2>
          <ul className="question-options">
            {currentQuestion.options.map((option) => (
              <li key={option}>{option}</li>
            ))}
          </ul>

          <div className="question-controls">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
              disabled={currentIndex === 0}
            >
              Previous
            </button>
            <button
              type="button"
              className="primary-button question-next"
              onClick={() =>
                setCurrentIndex((index) => Math.min(index + 1, questions.length - 1))
              }
              disabled={currentIndex === questions.length - 1}
            >
              Next question
            </button>
          </div>
        </article>
      </section>
    </main>
  );
}
