"use client";

import { useId, useState } from "react";
import type { KnowledgeCheck } from "@/lib/lessons";

export function Quiz({ check }: { check: KnowledgeCheck }) {
  const name = useId();
  const [selected, setSelected] = useState<number>();
  const correct = selected === check.answer;

  return (
    <section className="quiz">
      <h2>Quick check</h2>
      <fieldset>
        <legend>{check.question}</legend>
        <div className="choices">
          {check.choices.map((choice, index) => (
            <label className="choice" key={choice}>
              <input type="radio" name={name} checked={index === selected} onChange={() => setSelected(index)} />
              <span>{choice}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="quiz-feedback" role="status">
        {selected !== undefined && (correct ? `Correct. ${check.explanation}` : "Try another answer.")}
      </div>
    </section>
  );
}
