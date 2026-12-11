import type { LessonSlug } from "@/lib/lessons";
import {
  BasicProbabilityExperiment, ConditionalExperiment, MeanMedianExperiment, PercentagesExperiment,
} from "@/components/experiments/descriptive";
import { DistanceExperiment, SimilarityExperiment, VectorsExperiment } from "@/components/experiments/spatial";
import { MatricesExperiment, MatrixMultiplicationExperiment } from "@/components/experiments/matrices";
import { SoftmaxExperiment } from "@/components/experiments/softmax";
import { CrossEntropyExperiment, GradientDescentExperiment } from "@/components/experiments/training";

const experiments = {
  percentages: PercentagesExperiment,
  "mean-and-median": MeanMedianExperiment,
  vectors: VectorsExperiment,
  matrices: MatricesExperiment,
  distance: DistanceExperiment,
  "basic-probability": BasicProbabilityExperiment,
  "dot-product-and-cosine-similarity": SimilarityExperiment,
  "matrix-multiplication": MatrixMultiplicationExperiment,
  "conditional-probability": ConditionalExperiment,
  softmax: SoftmaxExperiment,
  "cross-entropy": CrossEntropyExperiment,
  "gradient-descent": GradientDescentExperiment,
} satisfies Record<LessonSlug, React.ComponentType>;

export function Experiment({ slug }: { slug: LessonSlug }) {
  const Interaction = experiments[slug];

  return (
    <section className="experiment-panel" aria-labelledby="experiment-heading">
      <h2 id="experiment-heading">Experiment</h2>
      <Interaction />
    </section>
  );
}
