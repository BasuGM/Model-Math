export type Point = readonly [number, number];

export function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export function mean(values: readonly number[]): number {
  return sum(values) / values.length;
}

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

export function dot(first: readonly number[], second: readonly number[]): number {
  return first.reduce((total, value, index) => total + value * second[index], 0);
}

export function cosine(first: Point, second: Point): number | undefined {
  const lengths = Math.hypot(...first) * Math.hypot(...second);
  return lengths === 0 ? undefined : dot(first, second) / lengths;
}

export function polarVector(length: number, degrees: number): Point {
  const radians = degrees * Math.PI / 180;
  return [length * Math.cos(radians), length * Math.sin(radians)];
}

export function distance(first: Point, second: Point): number {
  return Math.hypot(first[0] - second[0], first[1] - second[1]);
}

export function nearestDistances(query: Point, points: readonly Point[]) {
  const distances = points.map((point) => distance(query, point));
  const closest = Math.min(...distances);
  return distances.map((value) => ({ value, nearest: Math.abs(value - closest) < 1e-9 }));
}

export function matrixProduct(left: readonly (readonly number[])[], right: readonly (readonly number[])[]): number[][] {
  const columns = right[0].map((_, column) => right.map((row) => row[column]));
  return left.map((row) => columns.map((column) => dot(row, column)));
}

export function oneHot(size: number, selected: number): number[] {
  return Array.from({ length: size }, (_, index) => Number(index === selected));
}

export function frequencies(counts: readonly number[]): number[] {
  const total = sum(counts);
  return counts.map((count) => count / total);
}

export function seededDraws(size: number, seed: number): number[] {
  let current = seed >>> 0;
  return Array.from({ length: size }, () => {
    current = (Math.imul(1664525, current) + 1013904223) >>> 0;
    return current / 2 ** 32;
  });
}

export function countHeads(draws: readonly number[], probability: number): number {
  return draws.filter((draw) => draw < probability).length;
}

function normalizeScores(scores: readonly number[]) {
  const maximum = Math.max(...scores);
  const shifted = scores.map((score) => score - maximum);
  const exponentials = shifted.map((score) => Math.exp(score));
  const total = sum(exponentials);
  return { shifted, total, probabilities: exponentials.map((value) => value / total) };
}

export function softmax(scores: readonly number[]): number[] {
  return normalizeScores(scores).probabilities;
}

export function crossEntropy(probability: number): number {
  return probability === 1 ? 0 : -Math.log(probability);
}

export function predict(scores: readonly number[], target: number) {
  const { probabilities, shifted, total } = normalizeScores(scores);
  return { probabilities, loss: Math.log(total) - shifted[target] };
}

export function trainExample(scores: readonly number[], target: number, rate: number): number[] {
  const probabilities = softmax(scores);
  return scores.map((score, index) => score - rate * (probabilities[index] - Number(index === target)));
}

export function quadraticLoss(weight: number): number {
  return (weight - 2) ** 2;
}

export function quadraticGradient(weight: number): number {
  return 2 * (weight - 2);
}

export function gradientStep(weight: number, rate: number): number {
  return weight - rate * quadraticGradient(weight);
}
