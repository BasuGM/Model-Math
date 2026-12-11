type ChoiceSet = readonly [string, string, string];

export type KnowledgeCheck = {
  question: string;
  choices: ChoiceSet;
  answer: 0 | 1 | 2;
  explanation: string;
};

type LessonContent = {
  slug: string;
  title: string;
  level: "Easy" | "Intermediate";
  description: string;
  intro: string;
  example: string;
  formula: string;
  math: string;
  check: KnowledgeCheck;
};

export const lessons = [
  {
    slug: "percentages",
    title: "Percentages",
    level: "Easy",
    description: "Score a spam filter across ten emails.",
    intro: "Accuracy is the share of predictions that match the correct answer. Change which predictions were right to see how the percentage moves.",
    example: "To evaluate a spam filter, compare each prediction with a human-labeled email. Accuracy counts successes across the whole test set.",
    formula: "accuracy = correct predictions ÷ total predictions × 100%",
    math: "With ten emails, each additional correct prediction adds ten percentage points.",
    check: {
      question: "If seven out of ten predictions are correct, what is the accuracy?",
      choices: ["7%", "70%", "30%"],
      answer: 1,
      explanation: "Seven divided by ten is 0.7, or 70%.",
    },
  },
  {
    slug: "mean-and-median",
    title: "Mean and median",
    level: "Easy",
    description: "Move an outlier and compare two ways to summarize error.",
    intro: "The mean balances all values. The median marks the middle of the sorted list. Move one error to see how each measure responds.",
    example: "A few large prediction errors can raise the mean absolute error. The median absolute error describes the middle case in the same set.",
    formula: "mean = sum of errors ÷ count   ·   median = middle sorted error",
    math: "For an even number of values, the median is the mean of the two middle values. With errors 1, 2, 3, 4, and 20, the mean is 6 and the median is 3.",
    check: {
      question: "Which measure usually moves more when the largest error grows?",
      choices: ["The median", "Both move equally", "The mean"],
      answer: 2,
      explanation: "The mean includes the size of every value. The median uses the middle position.",
    },
  },
  {
    slug: "vectors",
    title: "Vectors",
    level: "Easy",
    description: "Move an arrow and read its coordinates.",
    intro: "A vector is an ordered list of numbers. In two dimensions, you can draw it as an arrow from the origin to its coordinates.",
    example: "An embedding represents a token or document as a vector. Real embeddings may use hundreds of dimensions. The two coordinates in this experiment are illustrative.",
    formula: "v = [x, y]   ·   length = √(x² + y²)",
    math: "The first coordinate changes the horizontal position and the second changes the vertical position. The length follows from the Pythagorean theorem.",
    check: {
      question: "For the vector [3, −2], what does −2 set?",
      choices: ["The vertical position", "The horizontal position", "The length"],
      answer: 0,
      explanation: "The second coordinate is the vertical position, two units below the origin.",
    },
  },
  {
    slug: "matrices",
    title: "Matrices",
    level: "Easy",
    description: "Build a batch of embeddings and inspect its rows and columns.",
    intro: "A matrix is a rectangular table of numbers. Row and column positions have meaning. Add samples to see which dimension of the table grows.",
    example: "An AI system can store one embedding per row in a batch. Each column is the same embedding dimension across all examples.",
    formula: "matrix shape = number of rows × number of columns",
    math: "Stacking four vectors of length three produces a 4 × 3 matrix with twelve entries.",
    check: {
      question: "What changes when you add one embedding to this matrix?",
      choices: ["The number of columns", "The number of rows", "The length of each embedding"],
      answer: 1,
      explanation: "Every item gets its own row. The embedding dimensions stay the same.",
    },
  },
  {
    slug: "distance",
    title: "Distance",
    level: "Easy",
    description: "Move a query and see which document is nearest.",
    intro: "Euclidean distance measures the length of a straight line between two points. Move the query to change the ordering of nearby points.",
    example: "A nearest-neighbor search can rank documents by distance between their embeddings. The closest vector is the first match under that distance rule.",
    formula: "distance(a, b) = √((aₓ − bₓ)² + (aᵧ − bᵧ)²)",
    math: "Subtract coordinates to get the horizontal and vertical gaps, square them, add, and take the square root.",
    check: {
      question: "What is the distance when the query lands on a document point?",
      choices: ["1", "It depends on the origin", "0"],
      answer: 2,
      explanation: "Both coordinate differences are zero, so the distance is zero.",
    },
  },
  {
    slug: "basic-probability",
    title: "Basic probability",
    level: "Easy",
    description: "Tilt a coin and compare a short run with a longer one.",
    intro: "A probability describes how often an outcome is expected over many trials. A small sample can vary noticeably from that expectation.",
    example: "A model assigns probabilities to possible outputs. Sampling draws from that distribution, so a likely word can still be passed over in an individual draw.",
    formula: "observed frequency = heads ÷ flips   ·   expected heads = flips × p(heads)",
    math: "With a 60% coin you expect 600 heads per 1,000 flips on average. The exact count in an individual sample can vary.",
    check: {
      question: "With a 60% chance of heads, how many heads do you expect in 1,000 flips?",
      choices: ["60", "600", "Exactly 500"],
      answer: 1,
      explanation: "Multiply 1,000 by 0.6 to get an expected count of 600.",
    },
  },
  {
    slug: "dot-product-and-cosine-similarity",
    title: "Dot product and cosine similarity",
    level: "Intermediate",
    description: "Change vector length and direction to compare two similarity scores.",
    intro: "The dot product responds to both vector length and direction. Cosine similarity divides out length so you can compare direction alone.",
    example: "Transformer attention uses scaled dot products between queries and keys. Semantic search often uses cosine similarity to compare embedding directions.",
    formula: "a · b = aₓbₓ + aᵧbᵧ   ·   cosine = (a · b) ÷ (‖a‖ × ‖b‖)",
    math: "Same-direction vectors have cosine 1, perpendicular vectors have cosine 0, and opposite vectors have cosine −1. A zero vector has no direction and makes the denominator zero.",
    check: {
      question: "If you double a nonzero vector’s length without rotating it, which score stays the same?",
      choices: ["Cosine similarity", "The dot product in every case", "Both scores in every case"],
      answer: 0,
      explanation: "Cosine similarity divides by the lengths, so it is unchanged.",
    },
  },
  {
    slug: "matrix-multiplication",
    title: "Matrix multiplication",
    level: "Intermediate",
    description: "Edit inputs and weights and trace one output cell.",
    intro: "Each output cell pairs an input row with a weight column. Multiply corresponding entries, then add the products.",
    example: "A neural-network layer takes a batch of input vectors and computes weighted sums. Each weight column produces one output feature.",
    formula: "Cᵢⱼ = Aᵢ₁W₁ⱼ + Aᵢ₂W₂ⱼ",
    math: "The inner dimensions must match. An m × n input matrix multiplied by an n × k weight matrix produces an m × k result.",
    check: {
      question: "Which entries determine output cell (2, 1)?",
      choices: ["Input row 1 and weight column 2", "Input row 2 and weight column 1", "The diagonals of both matrices"],
      answer: 1,
      explanation: "The output row chooses the input row, and the output column chooses the weight column.",
    },
  },
  {
    slug: "conditional-probability",
    title: "Conditional probability",
    level: "Intermediate",
    description: "Switch a sentence prefix and compare the next-word frequencies.",
    intro: "A conditional probability uses a known piece of information. Here we count only the examples that match your selected prefix.",
    example: "A language model estimates a distribution for the next token given the tokens it has already seen. These table counts are a small illustration of conditioning.",
    formula: "P(word | prefix) = count(prefix followed by word) ÷ count(prefix)",
    math: "If four of seven matching examples end in water, the observed frequency of water given that prefix is 4/7.",
    check: {
      question: "What is the denominator for the frequency of water after “I drank the”?",
      choices: ["All examples containing water", "The vocabulary size", "All examples beginning with “I drank the”"],
      answer: 2,
      explanation: "The condition sets the group of examples in the denominator.",
    },
  },
  {
    slug: "softmax",
    title: "Softmax",
    level: "Intermediate",
    description: "Turn three raw scores into probabilities that sum to 100%.",
    intro: "Raw scores can be any numbers. Softmax maps them to positive probabilities that add up to one while preserving their order.",
    example: "A language model produces a score for each possible next token. Softmax turns those scores into a distribution you can sample from.",
    formula: "pᵢ = exp(zᵢ − m) ÷ Σⱼ exp(zⱼ − m), where m = max(z)",
    math: "Exponentiating makes larger scores count more. Dividing by the total gives probabilities. Subtracting the maximum keeps the calculation stable and preserves the ratios.",
    check: {
      question: "What happens when you add the same number to every score?",
      choices: ["The probabilities stay the same", "All probabilities rise", "The highest score loses probability"],
      answer: 0,
      explanation: "The common factor cancels. After subtracting the maximum, the shifted scores are identical.",
    },
  },
  {
    slug: "cross-entropy",
    title: "Cross-entropy",
    level: "Intermediate",
    description: "Watch the loss climb as the correct word becomes less likely.",
    intro: "Cross-entropy measures how much probability the model gives to the observed answer. With a single target, low target probability produces a large loss.",
    example: "When a language model is trained on a sentence, it is penalized for assigning low probability to the next token that actually appears.",
    formula: "loss = −ln(p_target)",
    math: "The natural logarithm gives a loss of roughly 1.61 at 20% and 0.22 at 80%. A probability of one gives zero loss. As probability approaches zero, the loss grows without bound.",
    check: {
      question: "Which prediction has the lowest loss for the observed target?",
      choices: ["20% target probability", "50% target probability", "80% target probability"],
      answer: 2,
      explanation: "The loss decreases as target probability increases.",
    },
  },
  {
    slug: "gradient-descent",
    title: "Gradient descent",
    level: "Intermediate",
    description: "Step down a loss curve and see what a large step does.",
    intro: "Gradient descent uses the slope of the loss to choose a direction and a step size. Change the learning rate to see how the path changes.",
    example: "A gradient-based optimizer updates model weights using derivatives of the training loss. The learning rate controls how far each update moves.",
    formula: "L(w) = (w − 2)²   ·   gradient = 2(w − 2)   ·   w_next = w − η × gradient",
    math: "The minimum is at w = 2. A rate of 0.75 overshoots on each nonzero step, but it halves the distance to the minimum each time.",
    check: {
      question: "If the gradient is positive, which way does a positive learning rate move the weight?",
      choices: ["To a smaller weight", "To a larger weight", "It keeps the weight fixed"],
      answer: 0,
      explanation: "The update subtracts a positive number from the weight.",
    },
  },
] as const satisfies readonly LessonContent[];

export type Lesson = (typeof lessons)[number];
export type LessonSlug = Lesson["slug"];
export type Level = Lesson["level"];

export const levels = ["Easy", "Intermediate"] as const satisfies readonly Level[];

export function lessonHref(slug: LessonSlug) {
  return `/learn/${slug}/`;
}
