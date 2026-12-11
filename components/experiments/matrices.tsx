"use client";

import { useState } from "react";
import { Readout, NumberField } from "@/components/controls";
import { MatrixGrid } from "@/components/matrix-grid";
import { number } from "@/lib/format";
import { matrixProduct } from "@/lib/math";

const samples = [
  { name: "Water", vector: [0.8, 0.2, -0.4] },
  { name: "Tea", vector: [0.6, 0.1, -0.2] },
  { name: "Milk", vector: [0.4, -0.3, 0.1] },
  { name: "Juice", vector: [0.7, 0.5, -0.1] },
  { name: "Coffee", vector: [0.2, 0.8, 0.3] },
] as const;

type AxisSelection = { axis: "row" | "column"; index: number };

export function MatricesExperiment() {
  const [rowCount, setRowCount] = useState(3);
  const [selection, setSelection] = useState<AxisSelection>({ axis: "row", index: 0 });
  const rows = samples.slice(0, rowCount);

  function axisControl(label: string, axis: AxisSelection["axis"], index: number) {
    return (
      <button className="cell-button" type="button" aria-pressed={selection.axis === axis && selection.index === index}
        onClick={() => setSelection({ axis, index })}>{label}</button>
    );
  }

  return (
    <>
      <p className="experiment-help">Add or remove an item, then select a row or dimension heading.</p>
      <div className="button-row">
        <button className="button button-outline" type="button" disabled={rowCount === samples.length}
          onClick={() => setRowCount(rowCount + 1)}>Add item</button>
        <button className="button button-outline" type="button" disabled={rowCount === 1}
          onClick={() => {
            const nextCount = rowCount - 1;
            setRowCount(nextCount);
            if (selection.axis === "row" && selection.index >= nextCount) setSelection({ axis: "row", index: nextCount - 1 });
          }}>Remove item</button>
      </div>
      <MatrixGrid title="Illustrative embedding batch"
        rows={rows.map(({ name }, index) => ({ label: name, control: axisControl(name, "row", index) }))}
        columns={[1, 2, 3].map((dimension, index) => ({
          label: `Dimension ${dimension}`, control: axisControl(`Dim ${dimension}`, "column", index),
        }))}
        activeRow={selection.axis === "row" ? selection.index : undefined}
        activeColumn={selection.axis === "column" ? selection.index : undefined}
        renderCell={(row, column) => <span className="mono">{rows[row].vector[column]}</span>} />
      <Readout items={[["Shape", `${rowCount} × 3`]]} />
      <p className="calculation">
        {selection.axis === "row"
          ? `Row ${selection.index + 1} contains all three coordinates for ${rows[selection.index].name.toLowerCase()}.`
          : `Column ${selection.index + 1} contains dimension ${selection.index + 1} for every item.`}
      </p>
    </>
  );
}

const axes = [{ label: "1" }, { label: "2" }] as const;

export function MatrixMultiplicationExperiment() {
  const [inputs, setInputs] = useState([[1, 2], [3, 4]]);
  const [weights, setWeights] = useState([[2, 0], [1, 2]]);
  const [[row, column], setCell] = useState([0, 0]);
  const output = matrixProduct(inputs, weights);

  function updateCell(matrix: number[][], row: number, column: number, value: number) {
    return matrix.map((entries, i) => i === row ? entries.map((entry, j) => j === column ? value : entry) : entries);
  }

  return (
    <>
      <p className="experiment-help">Edit the inputs and weights. Select an output cell to trace its calculation.</p>
      <div className="matrix-pair">
        <MatrixGrid title="Input A" rows={axes} columns={axes} activeRow={row}
          renderCell={(i, j) => (
            <NumberField label={`Input row ${i + 1}, column ${j + 1}`} value={inputs[i][j]} min={-20} max={20}
              onValue={(value) => setInputs((matrix) => updateCell(matrix, i, j, value))} />
          )} />
        <MatrixGrid title="Weights W" rows={axes} columns={axes} activeColumn={column}
          renderCell={(i, j) => (
            <NumberField label={`Weight row ${i + 1}, column ${j + 1}`} value={weights[i][j]} min={-20} max={20}
              onValue={(value) => setWeights((matrix) => updateCell(matrix, i, j, value))} />
          )} />
      </div>
      <MatrixGrid title="Output A × W" rows={axes} columns={axes}
        renderCell={(i, j) => (
          <button type="button" className="cell-button mono" aria-pressed={row === i && column === j}
            aria-label={`Output row ${i + 1}, column ${j + 1}: ${number(output[i][j])}`}
            onClick={() => setCell([i, j])}>{number(output[i][j])}</button>
        )} />
      <div className="calculation">
        <p>Input row {row + 1} × weight column {column + 1}</p>
        <p className="mono">
          ({number(inputs[row][0])} × {number(weights[0][column])}) + ({number(inputs[row][1])} × {number(weights[1][column])}) = {number(output[row][column])}
        </p>
      </div>
    </>
  );
}
