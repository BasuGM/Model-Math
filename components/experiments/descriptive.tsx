"use client";

import { useState } from "react";
import { ProbabilityBar, RangeControl, Readout, OptionControl } from "@/components/controls";
import { examples, vocabulary } from "@/lib/corpus";
import { number, percent } from "@/lib/format";
import { countHeads, frequencies, mean, median, seededDraws, sum } from "@/lib/math";

const initialPredictions = [true, true, false, true, true, false, true, false, true, true];

export function PercentagesExperiment() {
  const [predictions, setPredictions] = useState(initialPredictions);
  const correct = predictions.filter(Boolean).length;
  const accuracy = correct / predictions.length;

  return (
    <>
      <p className="experiment-help">Toggle whether the spam filter was correct on each email.</p>
      <div className="email-grid">
        {predictions.map((isCorrect, index) => (
          <button key={index} type="button" className="email-button" aria-pressed={isCorrect}
            aria-label={`Email ${index + 1} correct`}
            onClick={() => setPredictions((current) => current.map((value, i) => i === index ? !value : value))}>
            <span className="mono">{String(index + 1).padStart(2, "0")}</span>
            <span aria-hidden="true">{isCorrect ? "✓" : "×"}</span>
            <small>{isCorrect ? "Correct" : "Wrong"}</small>
          </button>
        ))}
      </div>
      <Readout items={[["Correct", `${correct} / ${predictions.length}`], ["Accuracy", percent(accuracy, 0)]]} />
    </>
  );
}

export function MeanMedianExperiment() {
  const [outlier, setOutlier] = useState(20);
  const values = [1, 2, 3, 4, outlier];
  const average = mean(values);
  const middle = median(values);

  return (
    <>
      <p className="experiment-help">Move the fifth absolute error along the line.</p>
      <div className="error-line" aria-hidden="true">
        <div className="number-line">
          {[0, 5, 10, 15, 20, 25].map((tick) =>
            <span className="line-tick mono" key={tick} style={{ left: percent(tick / 25) }}>{tick}</span>
          )}
          {values.map((value, index) =>
            <span className={index === 4 ? "error-dot moving" : "error-dot"} key={index} style={{ left: percent(value / 25) }} />
          )}
        </div>
        <div className="stat-track"><span className="stat-marker mean-marker mono" style={{ left: percent(average / 25, 4) }}>Mean</span></div>
        <div className="stat-track"><span className="stat-marker mono" style={{ left: percent(middle / 25, 4) }}>Median</span></div>
      </div>
      <RangeControl label="Fifth error" value={outlier} min={0} max={25} onValue={setOutlier} />
      <p className="inline-values">Absolute errors <span className="mono">{values.join(", ")}</span></p>
      <Readout items={[["Mean", number(average)], ["Median", number(middle)]]} />
    </>
  );
}

const draws = seededDraws(1000, 122);
const shortDraws = draws.slice(0, 10);

export function BasicProbabilityExperiment() {
  const [bias, setBias] = useState(60);
  const shortCount = countHeads(shortDraws, bias / 100);
  const longCount = countHeads(draws, bias / 100);

  return (
    <>
      <RangeControl label="Chance of heads" value={bias} min={0} max={100}
        display={`${bias}%`} onValue={setBias} />
      <div className="coin-grid" aria-label="First ten outcomes">
        {shortDraws.map((draw, index) => {
          const heads = draw < bias / 100;
          return <span key={index} className={heads ? "coin heads" : "coin"}
            role="img" aria-label={`Flip ${index + 1}: ${heads ? "heads" : "tails"}`}>{heads ? "H" : "T"}</span>;
        })}
      </div>
      <div className="distribution">
        {[[shortCount, 10], [longCount, 1000]].map(([count, trials]) => (
          <div className="distribution-row" key={trials}>
            <span>{trials.toLocaleString("en-US")} flips <small className="mono">{count} heads</small></span>
            <ProbabilityBar value={count / trials} label={`Heads after ${trials} flips`} />
          </div>
        ))}
      </div>
      <p className="experiment-help">The first 10 flips are part of the same 1,000-flip sample.</p>
    </>
  );
}

export function ConditionalExperiment() {
  const [selected, setSelected] = useState(0);
  const { counts, prefix } = examples[selected];
  const probabilities = frequencies(counts);

  return (
    <>
      <OptionControl label="Sentence prefix" options={examples.map(({ prefix }) => prefix)} value={selected} onValue={setSelected} />
      <p className="sentence-line">{prefix} <span>___</span></p>
      <div className="distribution">
        {vocabulary.map((word, index) => (
          <div className="distribution-row" key={word}>
            <span>{word} <small className="mono">{counts[index]} / {sum(counts)}</small></span>
            <ProbabilityBar value={probabilities[index]} label={`${word} observed frequency`} />
          </div>
        ))}
      </div>
      <p className="experiment-help">Each fraction uses only the {sum(counts)} examples that match this prefix.</p>
    </>
  );
}
