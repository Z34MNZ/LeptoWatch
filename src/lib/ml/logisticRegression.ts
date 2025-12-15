// Logistic Regression implementation in TypeScript
// This is a simplified but functional implementation for browser-based ML

export interface TrainingData {
  features: number[][];
  labels: number[];
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  confusionMatrix: {
    truePositive: number;
    trueNegative: number;
    falsePositive: number;
    falseNegative: number;
  };
}

export interface TrainedModel {
  weights: number[];
  bias: number;
  featureNames: string[];
  metrics: ModelMetrics;
  trainedAt: string;
}

// Sigmoid function
function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

// Predict probability for a single sample
function predictProbability(features: number[], weights: number[], bias: number): number {
  let z = bias;
  for (let i = 0; i < features.length; i++) {
    z += features[i] * weights[i];
  }
  return sigmoid(z);
}

// Normalize features
export function normalizeFeatures(data: number[][], means?: number[], stds?: number[]): { normalized: number[][], means: number[], stds: number[] } {
  const numFeatures = data[0].length;
  const computedMeans = means || [];
  const computedStds = stds || [];

  if (!means || !stds) {
    for (let j = 0; j < numFeatures; j++) {
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        sum += data[i][j];
      }
      computedMeans[j] = sum / data.length;

      let variance = 0;
      for (let i = 0; i < data.length; i++) {
        variance += Math.pow(data[i][j] - computedMeans[j], 2);
      }
      computedStds[j] = Math.sqrt(variance / data.length) || 1;
    }
  }

  const normalized = data.map(row =>
    row.map((val, j) => (val - computedMeans[j]) / computedStds[j])
  );

  return { normalized, means: computedMeans, stds: computedStds };
}

// Train logistic regression model using gradient descent
export function trainLogisticRegression(
  trainingData: TrainingData,
  learningRate: number = 0.1,
  iterations: number = 1000,
  onProgress?: (progress: number) => void
): { weights: number[], bias: number, means: number[], stds: number[] } {
  const { features, labels } = trainingData;
  const { normalized, means, stds } = normalizeFeatures(features);
  
  const numFeatures = normalized[0].length;
  const numSamples = normalized.length;

  // Initialize weights and bias
  let weights = new Array(numFeatures).fill(0);
  let bias = 0;

  for (let iter = 0; iter < iterations; iter++) {
    // Compute gradients
    let biasGradient = 0;
    const weightGradients = new Array(numFeatures).fill(0);

    for (let i = 0; i < numSamples; i++) {
      const prediction = predictProbability(normalized[i], weights, bias);
      const error = prediction - labels[i];

      biasGradient += error;
      for (let j = 0; j < numFeatures; j++) {
        weightGradients[j] += error * normalized[i][j];
      }
    }

    // Update weights and bias
    bias -= (learningRate / numSamples) * biasGradient;
    for (let j = 0; j < numFeatures; j++) {
      weights[j] -= (learningRate / numSamples) * weightGradients[j];
    }

    if (onProgress && iter % 100 === 0) {
      onProgress((iter / iterations) * 100);
    }
  }

  return { weights, bias, means, stds };
}

// Calculate model metrics
export function calculateMetrics(
  testFeatures: number[][],
  testLabels: number[],
  weights: number[],
  bias: number,
  means: number[],
  stds: number[]
): ModelMetrics {
  const { normalized } = normalizeFeatures(testFeatures, means, stds);
  
  let tp = 0, tn = 0, fp = 0, fn = 0;

  for (let i = 0; i < normalized.length; i++) {
    const prob = predictProbability(normalized[i], weights, bias);
    const predicted = prob >= 0.5 ? 1 : 0;
    const actual = testLabels[i];

    if (predicted === 1 && actual === 1) tp++;
    else if (predicted === 0 && actual === 0) tn++;
    else if (predicted === 1 && actual === 0) fp++;
    else fn++;
  }

  const accuracy = (tp + tn) / (tp + tn + fp + fn);
  const precision = tp / (tp + fp) || 0;
  const recall = tp / (tp + fn) || 0;
  const f1Score = 2 * (precision * recall) / (precision + recall) || 0;

  return {
    accuracy,
    precision,
    recall,
    f1Score,
    confusionMatrix: {
      truePositive: tp,
      trueNegative: tn,
      falsePositive: fp,
      falseNegative: fn,
    },
  };
}

// Predict function for new data
export function predict(
  features: number[],
  weights: number[],
  bias: number,
  means: number[],
  stds: number[]
): { probability: number; prediction: number; riskLevel: 'low' | 'medium' | 'high' } {
  const normalized = features.map((val, i) => (val - means[i]) / stds[i]);
  const probability = predictProbability(normalized, weights, bias);
  const prediction = probability >= 0.5 ? 1 : 0;
  
  let riskLevel: 'low' | 'medium' | 'high';
  if (probability < 0.3) riskLevel = 'low';
  else if (probability < 0.7) riskLevel = 'medium';
  else riskLevel = 'high';

  return { probability, prediction, riskLevel };
}

// Split data into training and test sets
export function trainTestSplit(
  features: number[][],
  labels: number[],
  testSize: number = 0.3
): { trainFeatures: number[][], trainLabels: number[], testFeatures: number[][], testLabels: number[] } {
  const numTest = Math.floor(features.length * testSize);
  const indices = Array.from({ length: features.length }, (_, i) => i);
  
  // Shuffle indices
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const testIndices = new Set(indices.slice(0, numTest));
  
  const trainFeatures: number[][] = [];
  const trainLabels: number[] = [];
  const testFeatures: number[][] = [];
  const testLabels: number[] = [];

  for (let i = 0; i < features.length; i++) {
    if (testIndices.has(i)) {
      testFeatures.push(features[i]);
      testLabels.push(labels[i]);
    } else {
      trainFeatures.push(features[i]);
      trainLabels.push(labels[i]);
    }
  }

  return { trainFeatures, trainLabels, testFeatures, testLabels };
}
