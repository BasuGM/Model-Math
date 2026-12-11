"use client";

import { useState } from "react";
import { ProbabilityBar, RangeControl } from "@/components/controls";
import { softmax, sum } from "@/lib/math";
import { percent } from "@/lib/format";

const words = ["water", "milk", "tea"] as const;

export function SoftmaxExperiment() {
  const [scores, setScores] = useState([2, 1, 0]);
  const probabilities = softmax(scores);

  return (
    <>
      <div className="softmax-grid">
        {words.map((word, index) => (
          <div className="softmax-row" key={word}>
            <RangeControl label={`${word} score`} value={scores[index]} min={-8} max={8} step={0.25}
              onValue={(value) => setScores((current) => current.map((score, i) => i === index ? value : score))} />
            <ProbabilityBar value={probabilities[index]} label={`${word} probability`} />
          </div>
        ))}
      </div>
      <div className="total-line">Total probability <strong className="mono">{percent(sum(probabilities))}</strong></div>
    </>
  );
}
