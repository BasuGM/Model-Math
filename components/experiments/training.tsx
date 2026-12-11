"use client";

import { useState } from "react";
import { ProbabilityBar, RangeControl, Readout, OptionControl } from "@/components/controls";
import { Plot } from "@/components/plot";
import { vocabulary } from "@/lib/corpus";
import { number, percent } from "@/lib/format";
import { crossEntropy, gradientStep, quadraticGradient, quadraticLoss, type Point } from "@/lib/math";

const lossCurve: Point[] = Array.from({ length: 100 }, (_, index) => {
  const probability = (index + 1) / 100;
  return [probability, crossEntropy(probability)];
});

const probabilityAxis = { min: 0, max: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] };
const entropyAxis = { min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5] };

export function CrossEntropyExperiment() {
  const [target, setTarget] = useState(0);
  const [chance, setChance] = useState(20);
  const probability = chance / 100;
  const loss = crossEntropy(probability);

  return (
    <>
      <div className="controls-grid entropy-controls">
        <OptionControl label="Observed target word" options={vocabulary} value={target} onValue={setTarget} />
        <RangeControl label="Target probability" value={chance} min={0} max={100} display={`${chance}%`} onValue={setChance} />
      </div>
      <div className="plot-caption"><span>Loss</span><span>Horizontal axis · Target probability</span></div>
      <Plot horizontal={probabilityAxis} vertical={entropyAxis}
        strokes={[{ coordinates: lossCurve, tone: "ink" }]}
        markers={probability === 0 ? [] : [{ point: [probability, loss], tone: "spring", ring: true }]} />
      <Readout items={[["Target", vocabulary[target]], ["Loss −ln(p)", number(loss, 3)]]} />
      {probability === 0 && <p className="experiment-help" role="status">At zero probability, the loss is infinite.</p>}
      <div className="distribution distribution-compact">
        {vocabulary.map((word, index) => (
          <div className="distribution-row" key={word}>
            <span>{word}{index === target && <small>Target</small>}</span>
            <ProbabilityBar selected={index === target} value={index === target ? probability : (1 - probability) / 3}
              label={`${word} probability`} />
          </div>
        ))}
      </div>
    </>
  );
}

const weightAxis = { min: -3, max: 7, ticks: [-3, -1, 0, 2, 4, 6, 7] };
const quadraticAxis = { min: 0, max: 25, ticks: [0, 5, 10, 15, 20, 25] };
const parabola: Point[] = Array.from({ length: 101 }, (_, index) => {
  const weight = index / 10 - 3;
  return [weight, quadraticLoss(weight)];
});

export function GradientDescentExperiment() {
  const [start, setStart] = useState(-2);
  const [rate, setRate] = useState(0.2);
  const [path, setPath] = useState([start]);
  const current = path[path.length - 1];
  const last = path[path.length - 2];
  const walked: Point[] = path.map((weight) => [weight, quadraticLoss(weight)]);
  const overshot = last !== undefined && (last - 2) * (current - 2) < 0;

  return (
    <>
      <div className="controls-grid">
        <RangeControl label="Starting weight" value={start} min={-3} max={7} step={0.25}
          onValue={(value) => { setStart(value); setPath([value]); }} />
        <RangeControl label="Learning rate" value={rate} min={0.05} max={1} step={0.05} onValue={setRate} />
      </div>
      <p className="experiment-help">Try a learning rate of 0.75 to cross the minimum.</p>
      <div className="plot-caption"><span>Loss</span><span>Horizontal axis · Weight</span></div>
      <Plot horizontal={weightAxis} vertical={quadraticAxis}
        strokes={[{ coordinates: parabola, tone: "ink" }, { coordinates: walked, tone: "spring", dash: true }]}
        markers={[
          ...walked.slice(0, -1).map((point) => ({ point, tone: "spring" as const, square: true })),
          { point: walked[walked.length - 1], tone: "spring", label: "Now", ring: true },
        ]} />
      <div className="button-row">
        <button className="button button-accent" type="button"
          onClick={() => setPath((steps) => [...steps, gradientStep(steps[steps.length - 1], rate)])}>Step</button>
        <button className="button button-outline" type="button" onClick={() => setPath([start])}>Reset path</button>
      </div>
      <Readout items={[
        ["Step", path.length - 1], ["Weight", number(current, 3)],
        ["Gradient", number(quadraticGradient(current), 3)], ["Loss", number(quadraticLoss(current), 3)],
      ]} />
      {last !== undefined && (
        <p className="calculation" role="status">
          Weight moved from {number(last, 3)} to {number(current, 3)}.{overshot && " The step crossed the minimum at 2."}
        </p>
      )}
    </>
  );
}
