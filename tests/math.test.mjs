import assert from "node:assert/strict";
import test from "node:test";
import {
  cosine, countHeads, crossEntropy, distance, dot, frequencies, gradientStep, matrixProduct,
  mean, median, nearestDistances, polarVector, predict, seededDraws, softmax, sum, trainExample,
} from "../lib/math.ts";
import { examples, initialWeights, learningRate, scoresFor } from "../lib/corpus.ts";

function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, received ${actual}`);
}

test("accuracy, mean, and median use the full sample", () => {
  near(sum([1, 1, 0, 1, 0, 1, 0, 1, 1, 1]) / 10, 0.7);
  assert.equal(mean([1, 2, 3, 4, 20]), 6);
  assert.equal(median([20, 4, 1, 3, 2]), 3);
  assert.equal(median([2, 10, 4, 8]), 6);
});

test("Euclidean distance handles exact matches and ties", () => {
  assert.equal(distance([0, 0], [3, 4]), 5);
  assert.deepEqual(nearestDistances([0, 0], [[-2, 0], [2, 0], [0, 3]]), [
    { value: 2, nearest: true }, { value: 2, nearest: true }, { value: 3, nearest: false },
  ]);
  assert.deepEqual(nearestDistances([3, 4], [[3, 4]]), [{ value: 0, nearest: true }]);
});

test("dot product and cosine separate length from direction", () => {
  const vector = polarVector(3, 90);
  near(vector[0], 0);
  near(vector[1], 3);
  near(dot(vector, [0, 2]), 6);
  near(dot(vector, [0, 4]), 12);
  near(cosine(vector, [0, 4]), 1);
  near(cosine(vector, [0, -4]), -1);
  near(cosine(vector, [4, 0]), 0);
  assert.equal(cosine([0, 0], vector), undefined);
});

test("matrix multiplication matches a hand-calculated example", () => {
  assert.deepEqual(matrixProduct([[1, 2], [3, 4]], [[2, 0], [1, 2]]), [[4, 4], [10, 8]]);
});

test("seeded coin trials honor the extremes and the ten-draw prefix", () => {
  const draws = seededDraws(1_000, 122);
  assert.deepEqual(draws.slice(0, 10), seededDraws(10, 122));
  assert.equal(countHeads(draws, 0), 0);
  assert.equal(countHeads(draws, 1), 1_000);
  assert.equal(countHeads(draws.slice(0, 10), 0.5), 5);
});

test("observed frequencies keep zeroes, while corpus scores use add-one smoothing", () => {
  const observed = frequencies(examples[0].counts);
  near(observed[0], 4 / 7);
  assert.equal(observed[3], 0);
  const weights = initialWeights();
  assert.deepEqual(scoresFor(weights, 0), weights[0]);
  assert.deepEqual(scoresFor(weights, 1), weights[1]);
  const probabilities = softmax(scoresFor(weights, 0));
  near(probabilities[0], 5 / 11);
  near(probabilities[3], 1 / 11);
});

test("softmax stays stable and cross-entropy respects the limiting values", () => {
  const probabilities = softmax([1000, 1001, -1000]);
  near(sum(probabilities), 1);
  near(probabilities[1], softmax([0, 1, -2000])[1]);
  near(predict([1000, -1000], 1).loss, 2000);
  near(crossEntropy(0.2), 1.6094379124341);
  near(crossEntropy(0.8), 0.22314355131421);
  assert.equal(crossEntropy(0), Infinity);
  assert.equal(crossEntropy(1), 0);
});

test("one training step agrees with a numerical gradient and lowers the target loss", () => {
  const weights = initialWeights();
  const scores = scoresFor(weights, 0);
  const target = examples[0].target;
  const before = predict(scores, target);
  const trained = trainExample(scores, target, learningRate);
  const updated = [trained, weights[1]];
  const after = predict(scoresFor(updated, 0), target);

  for (const [index, weight] of scores.entries()) {
    const delta = 1e-5;
    const upper = scores.map((value, i) => i === index ? value + delta : value);
    const lower = scores.map((value, i) => i === index ? value - delta : value);
    const numericGradient = (predict(upper, target).loss - predict(lower, target).loss) / (2 * delta);
    near((weight - trained[index]) / learningRate, numericGradient, 1e-9);
  }
  near(before.probabilities[target], 5 / 11);
  near(before.loss, 0.7884573603642702);
  near(after.probabilities[target], 0.5488161002826171);
  near(after.loss, 0.5999918657511236);
  assert.deepEqual(scoresFor(updated, 1), scoresFor(weights, 1));
  assert.deepEqual(initialWeights(), weights);
});

test("a rate of 0.75 crosses the quadratic minimum and gets closer", () => {
  assert.equal(gradientStep(-2, 0.75), 4);
  assert.equal(gradientStep(4, 0.75), 1);
  near(gradientStep(-2, 0.2), -0.4);
});
