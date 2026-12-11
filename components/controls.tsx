"use client";

import { useId, useState, type ReactNode } from "react";
import { number, percent } from "@/lib/format";

export function RangeControl({
  label, value, min, max, step = 1, display = number(value), onValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display?: string;
  onValue: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="range-control">
      <div className="range-label">
        <label htmlFor={id}>{label}</label>
        <span className="mono" aria-hidden="true">{display}</span>
      </div>
      <input
        id={id} type="range" min={min} max={max} step={step}
        value={value} aria-valuetext={display}
        onChange={(event) => onValue(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}

export function NumberField({
  label, value, onValue, min = -100, max = 100, step = 1, digits = 2,
}: {
  label: string;
  value: number;
  onValue: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  digits?: number;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      className="number-field" type="number" inputMode="decimal" aria-label={label}
      min={min} max={max} step="any" value={draft ?? number(value, digits)}
      onChange={(event) => {
        const input = event.currentTarget;
        setDraft(input.value);
        const next = input.valueAsNumber;
        if (Number.isFinite(next) && next >= min && next <= max) onValue(next);
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;

        event.preventDefault();
        const input = event.currentTarget.valueAsNumber;
        const start = Number.isFinite(input) ? input : value;
        const direction = event.key === "ArrowUp" ? 1 : -1;
        const next = Math.max(min, Math.min(max, Number((start + direction * step).toFixed(digits))));
        setDraft(number(next, digits));
        onValue(next);
      }}
    />
  );
}

export function Coordinates({
  point, onPoint,
}: {
  point: readonly [number, number];
  onPoint: (point: readonly [number, number]) => void;
}) {
  return (
    <div className="coordinate-fields">
      <label>X coordinate
        <NumberField label="X coordinate" value={point[0]} min={-5} max={5} step={0.5}
          onValue={(value) => onPoint([value, point[1]])} />
      </label>
      <label>Y coordinate
        <NumberField label="Y coordinate" value={point[1]} min={-5} max={5} step={0.5}
          onValue={(value) => onPoint([point[0], value])} />
      </label>
    </div>
  );
}

export function OptionControl({
  label, options, value, onValue,
}: {
  label: string;
  options: readonly string[];
  value: number;
  onValue: (value: number) => void;
}) {
  const name = useId();

  return (
    <fieldset className="option-control">
      <legend>{label}</legend>
      <div className="option-list">
        {options.map((option, index) => (
          <label className="option-choice" key={option}>
            <input type="radio" name={name} checked={index === value} onChange={() => onValue(index)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ProbabilityBar({
  value, selected, label, digits = 1,
}: {
  value: number;
  selected?: boolean;
  label?: string;
  digits?: number;
}) {
  return (
    <div className={selected ? "probability is-selected" : "probability"}>
      <div className="bar-track" aria-hidden="true"><div style={{ width: percent(value, 5) }} /></div>
      <span className="mono bar-value">
        {label && <span className="sr-only">{label}: </span>}
        {percent(value, digits)}
      </span>
    </div>
  );
}

export function Readout({ items }: { items: readonly [string, ReactNode][] }) {
  return (
    <dl className="readout">
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd className="mono">{value}</dd></div>
      ))}
    </dl>
  );
}
