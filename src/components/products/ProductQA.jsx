import { MessageCircleIcon } from "lucide-react";

// questions: [{ id, question, answer? }]
export default function ProductQA({ questions = [], onAsk }) {
  return (
    <section className="border-t border-ink-100 bg-white">
      <div className="container-page py-12">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-ink-900">
            Questions &amp; Answers
          </h2>
          {onAsk && (
            <button
              type="button"
              onClick={onAsk}
              className="font-medium text-[#7b2fc4] hover:underline"
            >
              Ask a question
            </button>
          )}
        </div>

        {questions.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center text-ink-500">
            <MessageCircleIcon className="size-14 text-ink-300" />
            <p className="text-lg">
              No questions yet. Ask the first question about this product.
            </p>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6">
            {questions.map((q) => (
              <li key={q.id}>
                <p className="font-semibold text-ink-900">Q: {q.question}</p>
                {q.answer && <p className="mt-1 text-ink-600">A: {q.answer}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
