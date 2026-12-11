"use client";

import { useState } from "react";
import { Coordinates, RangeControl, Readout } from "@/components/controls";
import { Plot, vectorAxis } from "@/components/plot";
import { cosine, dot, nearestDistances, polarVector, type Point } from "@/lib/math";
import { number } from "@/lib/format";

const origin = [0, 0] as const;
const documents = [
  { name: "A · Weather report", point: [-3, 2] },
  { name: "B · Travel guide", point: [3, 3] },
  { name: "C · Train schedule", point: [2, -3] },
] as const;

function vectorText(point: Point) {
  return `[${number(point[0])}, ${number(point[1])}]`;
}

export function VectorsExperiment() {
  const [point, setPoint] = useState<Point>([3, 2]);
  return (
    <>
      <p className="experiment-help">Drag the arrow tip or enter its coordinates.</p>
      <Plot horizontal={vectorAxis} vertical={vectorAxis} square onPoint={setPoint}
        strokes={[{ coordinates: [origin, point], tone: "spring", arrow: true }]}
        markers={[{ point, tone: "spring", label: "v", ring: true }]} />
      <Coordinates point={point} onPoint={setPoint} />
      <Readout items={[["Illustrative embedding", vectorText(point)], ["Length", number(Math.hypot(...point))]]} />
    </>
  );
}

export function DistanceExperiment() {
  const [query, setQuery] = useState<Point>([0, 1]);
  const distances = nearestDistances(query, documents.map(({ point }) => point));

  return (
    <>
      <p className="experiment-help">Drag the query point or enter its coordinates. A ring marks each nearest document.</p>
      <Plot horizontal={vectorAxis} vertical={vectorAxis} square onPoint={setQuery}
        strokes={documents.map(({ point }, index) => ({
          coordinates: [query, point],
          tone: distances[index].nearest ? "spring" : "muted",
          dash: !distances[index].nearest,
        }))}
        markers={[
          ...documents.map(({ point, name }, index) => ({
            point, tone: "ink" as const, label: name[0], ring: distances[index].nearest,
          })),
          { point: query, tone: "spring", label: "Query", square: true },
        ]} />
      <Coordinates point={query} onPoint={setQuery} />
      <ul className="distance-list">
        {documents.map(({ name, point }, index) => (
          <li key={name}>
            <span>{name} <small className="mono">{vectorText(point)}</small></span>
            {distances[index].nearest && <strong className="nearest-label">Nearest</strong>}
            <span className="mono">{number(distances[index].value)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function SimilarityExperiment() {
  const [lengthA, setLengthA] = useState(3);
  const [lengthB, setLengthB] = useState(4);
  const [angleA, setAngleA] = useState(25);
  const [angleB, setAngleB] = useState(95);
  const a = polarVector(lengthA, angleA);
  const b = polarVector(lengthB, angleB);
  const similarity = cosine(a, b);

  return (
    <>
      <Plot horizontal={vectorAxis} vertical={vectorAxis} square
        strokes={[
          { coordinates: [origin, a], tone: "spring", arrow: true },
          { coordinates: [origin, b], tone: "ink", dash: true, arrow: true },
        ]}
        markers={[
          { point: a, tone: "spring", label: "A" },
          { point: b, tone: "ink", label: "B", square: true },
        ]} />
      <div className="controls-grid">
        <fieldset className="field-group">
          <legend>Vector A <span className="mono">{vectorText(a)}</span></legend>
          <RangeControl label="A length" value={lengthA} min={0} max={5} step={0.25} onValue={setLengthA} />
          <RangeControl label="A angle" value={angleA} min={0} max={360} step={5} display={`${angleA}°`} onValue={setAngleA} />
        </fieldset>
        <fieldset className="field-group">
          <legend>Vector B <span className="mono">{vectorText(b)}</span></legend>
          <RangeControl label="B length" value={lengthB} min={0} max={5} step={0.25} onValue={setLengthB} />
          <RangeControl label="B angle" value={angleB} min={0} max={360} step={5} display={`${angleB}°`} onValue={setAngleB} />
        </fieldset>
      </div>
      <Readout items={[
        ["Dot product", number(dot(a, b), 3)],
        ["Cosine similarity", similarity === undefined ? "Undefined" : number(similarity, 3)],
      ]} />
      {similarity === undefined && <p className="experiment-help" role="status">A zero vector has no direction.</p>}
    </>
  );
}
