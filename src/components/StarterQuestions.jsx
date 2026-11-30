const STARTER_QUESTIONS = [
  "What are you building on the crash-detection project?",
  "What did you learn as an AI intern at EROAD?",
  "What are you building as Product Owner at AUSS?",
  "Walk me through your capstone project.",
  "How does this chatbot work?",
  "What's your tech stack?",
];

export const StarterQuestions = ({ onPick, disabled }) => (
  <ul className="flex flex-wrap gap-2" aria-label="Suggested questions">
    {STARTER_QUESTIONS.map((q) => (
      <li key={q}>
        <button type="button" disabled={disabled} onClick={() => onPick(q)} className="key key-ghost min-h-10 text-left text-sm font-medium">
          {q}
        </button>
      </li>
    ))}
  </ul>
);
