"use client";

import { useReducer } from "react";
import { NumberField, ProbabilityBar, Readout, OptionControl } from "@/components/controls";
import { MatrixGrid } from "@/components/matrix-grid";
import { examples, initialWeights, learningRate, scoresFor, vocabulary } from "@/lib/corpus";
import { number, percent } from "@/lib/format";
import { oneHot, predict, trainExample } from "@/lib/math";

type ScoreSource = "Corpus" | "Edited" | "Trained";
type TrainingComparison = { probability: number; loss: number };
type PredictionState = {
  prefix: number;
  weights: number[][];
  sources: ScoreSource[][];
  revealed: boolean;
  comparison: TrainingComparison | null;
};
type Action =
  | { type: "prefix"; prefix: number }
  | { type: "edit"; word: number; score: number }
  | { type: "reveal" }
  | { type: "train" }
  | { type: "reset" };

function initialState(): PredictionState {
  return {
    prefix: 0,
    weights: initialWeights(),
    sources: examples.map(() => vocabulary.map(() => "Corpus")),
    revealed: false,
    comparison: null,
  };
}

function reduce(state: PredictionState, action: Action): PredictionState {
  switch (action.type) {
    case "prefix":
      return { ...state, prefix: action.prefix, revealed: false, comparison: null };
    case "edit":
      return {
        ...state,
        weights: state.weights.map((row, i) =>
          i === state.prefix ? row.map((score, j) => j === action.word ? action.score : score) : row
        ),
        sources: state.sources.map((row, i) =>
          i === state.prefix ? row.map((source, j) => j === action.word ? "Edited" : source) : row
        ),
        comparison: null,
      };
    case "reveal":
      return { ...state, revealed: true };
    case "train": {
      if (!state.revealed) return state;
      const scores = scoresFor(state.weights, state.prefix);
      const { target } = examples[state.prefix];
      const previous = predict(scores, target);
      const trained = trainExample(scores, target, learningRate);
      return {
        ...state,
        weights: state.weights.map((row, i) => i === state.prefix ? trained : row),
        sources: state.sources.map((row, i) => i === state.prefix ? row.map(() => "Trained") : row),
        comparison: { probability: previous.probabilities[target], loss: previous.loss },
      };
    }
    case "reset":
      return initialState();
  }
}

const startingWeights = initialWeights();
const prefixes = examples.map(({ prefix }) => prefix);

export function PredictionLab({ mode }: { mode: "demo" | "playground" }) {
  const [state, dispatch] = useReducer(reduce, null, initialState);
  const { prefix, weights, sources, revealed, comparison } = state;
  const example = examples[prefix];
  const { target } = example;
  const scores = scoresFor(weights, prefix);
  const { probabilities, loss } = predict(scores, target);
  const demo = mode === "demo";

  return (
    <div className={demo ? "prediction-demo" : "playground-layout"}>
      <section className={demo ? "prediction-panel demo-panel" : "prediction-panel"} aria-labelledby={`${mode}-heading`}>
        <div className="prediction-head">
          <div>
            <h2 id={`${mode}-heading`}>{demo ? "Next-word demo" : "Next-word experiment"}</h2>
            <p>Edit a score and watch the probabilities change.</p>
          </div>
          {demo && <span className="live-indicator" aria-hidden="true" />}
        </div>
        {!demo && <OptionControl label="Sentence prefix" options={prefixes} value={prefix}
          onValue={(value) => dispatch({ type: "prefix", prefix: value })} />}
        <div className="prompt-band">
          <div className="prompt-label">Complete the sentence</div>
          <p className="sentence-line">
            {example.prefix} <span className={revealed ? "answer-gap is-revealed" : "answer-gap"}>{revealed ? vocabulary[target] : "___"}</span>
          </p>
        </div>

        <div className="prediction-table">
          <div className="prediction-table-head" aria-hidden="true">
            <span>Word</span><span>Score</span><span>Probability</span>
          </div>
          {vocabulary.map((word, index) => {
            const selected = revealed && index === target;
            const source = sources[prefix][index];
            const score = scores[index];
            return (
              <div className={selected ? "prediction-row target-row" : "prediction-row"} key={`${prefix}-${word}`}>
                <div className="prediction-word">
                  <strong>{word}</strong>
                  {selected && <small>Target</small>}
                </div>
                <div className="prediction-score">
                  <NumberField label={`${word} score`} value={score} step={0.1} digits={3}
                    min={Math.min(-100, Math.floor(score))} max={Math.max(100, Math.ceil(score))}
                    onValue={(value) => dispatch({ type: "edit", word: index, score: value })} />
                  <small className={source === "Corpus" ? "score-source" : "score-source score-changed"}>
                    {source}
                    {!demo && source !== "Corpus" && ` · start ${number(startingWeights[prefix][index], 3)}`}
                  </small>
                </div>
                <ProbabilityBar value={probabilities[index]} digits={2} selected={selected} label={`${word} probability`} />
              </div>
            );
          })}
        </div>

        {revealed && (
          <div className="prediction-result" role="status">
            <Readout items={[
              ["Target probability", comparison
                ? `${percent(comparison.probability, 2)} → ${percent(probabilities[target], 2)}`
                : percent(probabilities[target], 2)],
              ["Cross-entropy loss", comparison
                ? `${comparison.loss.toFixed(3)} → ${loss.toFixed(3)}`
                : loss.toFixed(3)],
            ]} />
            {comparison && <p>Trained on this example. The other prefix keeps its scores.</p>}
          </div>
        )}
        <div className="prediction-actions">
          <button className="button button-accent" type="button" disabled={demo && revealed}
            onClick={() => dispatch({ type: revealed ? "train" : "reveal" })}>
            {revealed ? (demo ? "Answer revealed" : "Train one step") : "Reveal answer"}
          </button>
          <button className="button button-outline" type="button" onClick={() => dispatch({ type: "reset" })}>Reset</button>
        </div>
      </section>
      {!demo && (
        <aside className="model-panel" aria-labelledby="model-heading">
          <h2 id="model-heading">Inside the model</h2>
          <p>The selected prefix becomes a one-hot vector. Its 1 picks the matching row of the weight matrix.</p>
          <div className="model-equation mono">
            <span>x = [{oneHot(examples.length, prefix).join(", ")}]</span>
            <span>z = x × W</span>
          </div>
          <MatrixGrid title="Weight matrix W"
            rows={prefixes.map((label) => ({ label }))}
            columns={vocabulary.map((label) => ({ label }))}
            activeRow={prefix}
            renderCell={(row, column) => <span className="mono">{number(weights[row][column], 3)}</span>} />
          <p className="experiment-help">
            Raw counts for this prefix <span className="mono">[{example.counts.join(", ")}]</span>.
            Each starting score is <span className="mono">ln(count + 1)</span>.
          </p>
          <details className="math-details">
            <summary>Show the training math</summary>
            <div className="math-body">
              <p>Softmax shifts scores by their maximum, exponentiates them, then divides by their sum.</p>
              <p>Cross-entropy is <code>−ln(p_target)</code>. The score gradient is <code>p − oneHot(target)</code>.</p>
              <p>Each step subtracts <code>{learningRate} × gradient</code> from the selected row.</p>
            </div>
          </details>
        </aside>
      )}
    </div>
  );
}
