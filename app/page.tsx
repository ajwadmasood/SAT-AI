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

export default function Home() {
  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">SAT Math Starter</p>
        <h1>Practice five core SAT math questions.</h1>
        <p className="intro">
          This is a clean starting point for a larger SAT prep platform. For now,
          it gives students a quick set of algebra and geometry warm-up problems.
        </p>
      </section>

      <section className="questions" aria-label="SAT math questions">
        {questions.map((question) => (
          <article key={question.id} className="question-card">
            <div className="question-header">
              <span className="question-number">Question {question.id}</span>
              <span className="answer-pill">Answer: {question.answer}</span>
            </div>
            <h2>{question.prompt}</h2>
            <ul>
              {question.options.map((option) => (
                <li key={option}>{option}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </main>
  );
}
