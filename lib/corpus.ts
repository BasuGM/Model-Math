import { matrixProduct, oneHot } from "./math.ts";

export const vocabulary = ["water", "milk", "juice", "tea"] as const;

export const examples = [
  { prefix: "I drank the", counts: [4, 2, 1, 0], target: 0 },
  { prefix: "I spilled the", counts: [1, 4, 0, 2], target: 1 },
] as const;

export const learningRate = 0.5;

export function initialWeights(): number[][] {
  return examples.map(({ counts }) => counts.map((count) => Math.log(count + 1)));
}

export function scoresFor(weights: readonly (readonly number[])[], exampleIndex: number): number[] {
  return matrixProduct([oneHot(examples.length, exampleIndex)], weights)[0];
}
