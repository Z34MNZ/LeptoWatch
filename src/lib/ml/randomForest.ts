// Simplified Random Forest implementation for browser-based ML
// Uses multiple decision trees for ensemble prediction

interface DecisionNode {
  featureIndex?: number;
  threshold?: number;
  left?: DecisionNode;
  right?: DecisionNode;
  prediction?: number;
}

interface DecisionTree {
  root: DecisionNode;
}

// Calculate Gini impurity
function giniImpurity(labels: number[]): number {
  if (labels.length === 0) return 0;
  
  const counts: Record<number, number> = {};
  labels.forEach(label => {
    counts[label] = (counts[label] || 0) + 1;
  });
  
  let impurity = 1;
  Object.values(counts).forEach(count => {
    const prob = count / labels.length;
    impurity -= prob * prob;
  });
  
  return impurity;
}

// Find best split for a node
function findBestSplit(
  features: number[][],
  labels: number[],
  featureSubset: number[]
): { featureIndex: number; threshold: number; gain: number } | null {
  let bestGain = 0;
  let bestFeature = -1;
  let bestThreshold = 0;
  
  const currentImpurity = giniImpurity(labels);
  
  for (const featureIndex of featureSubset) {
    const values = features.map(f => f[featureIndex]).sort((a, b) => a - b);
    const uniqueValues = [...new Set(values)];
    
    for (let i = 0; i < uniqueValues.length - 1; i++) {
      const threshold = (uniqueValues[i] + uniqueValues[i + 1]) / 2;
      
      const leftLabels: number[] = [];
      const rightLabels: number[] = [];
      
      for (let j = 0; j < features.length; j++) {
        if (features[j][featureIndex] <= threshold) {
          leftLabels.push(labels[j]);
        } else {
          rightLabels.push(labels[j]);
        }
      }
      
      if (leftLabels.length === 0 || rightLabels.length === 0) continue;
      
      const leftImpurity = giniImpurity(leftLabels);
      const rightImpurity = giniImpurity(rightLabels);
      
      const weightedImpurity = 
        (leftLabels.length * leftImpurity + rightLabels.length * rightImpurity) / labels.length;
      
      const gain = currentImpurity - weightedImpurity;
      
      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = featureIndex;
        bestThreshold = threshold;
      }
    }
  }
  
  if (bestFeature === -1) return null;
  
  return { featureIndex: bestFeature, threshold: bestThreshold, gain: bestGain };
}

// Build a single decision tree
function buildTree(
  features: number[][],
  labels: number[],
  maxDepth: number,
  minSamples: number,
  numFeatures: number,
  depth: number = 0
): DecisionNode {
  // Check stopping conditions
  const uniqueLabels = [...new Set(labels)];
  
  if (uniqueLabels.length === 1 || depth >= maxDepth || labels.length < minSamples) {
    // Return leaf node with majority class
    const counts: Record<number, number> = {};
    labels.forEach(label => {
      counts[label] = (counts[label] || 0) + 1;
    });
    const prediction = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    return { prediction: parseInt(prediction) };
  }
  
  // Random feature subset
  const allFeatures = Array.from({ length: features[0].length }, (_, i) => i);
  const featureSubset = allFeatures
    .sort(() => Math.random() - 0.5)
    .slice(0, numFeatures);
  
  const split = findBestSplit(features, labels, featureSubset);
  
  if (!split || split.gain <= 0) {
    const counts: Record<number, number> = {};
    labels.forEach(label => {
      counts[label] = (counts[label] || 0) + 1;
    });
    const prediction = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    return { prediction: parseInt(prediction) };
  }
  
  // Split data
  const leftFeatures: number[][] = [];
  const leftLabels: number[] = [];
  const rightFeatures: number[][] = [];
  const rightLabels: number[] = [];
  
  for (let i = 0; i < features.length; i++) {
    if (features[i][split.featureIndex] <= split.threshold) {
      leftFeatures.push(features[i]);
      leftLabels.push(labels[i]);
    } else {
      rightFeatures.push(features[i]);
      rightLabels.push(labels[i]);
    }
  }
  
  return {
    featureIndex: split.featureIndex,
    threshold: split.threshold,
    left: buildTree(leftFeatures, leftLabels, maxDepth, minSamples, numFeatures, depth + 1),
    right: buildTree(rightFeatures, rightLabels, maxDepth, minSamples, numFeatures, depth + 1),
  };
}

// Predict with a single tree
function predictTree(tree: DecisionNode, features: number[]): number {
  if (tree.prediction !== undefined) {
    return tree.prediction;
  }
  
  if (features[tree.featureIndex!] <= tree.threshold!) {
    return predictTree(tree.left!, features);
  } else {
    return predictTree(tree.right!, features);
  }
}

// Bootstrap sample
function bootstrapSample(features: number[][], labels: number[]): { features: number[][], labels: number[] } {
  const n = features.length;
  const sampledFeatures: number[][] = [];
  const sampledLabels: number[] = [];
  
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(Math.random() * n);
    sampledFeatures.push(features[idx]);
    sampledLabels.push(labels[idx]);
  }
  
  return { features: sampledFeatures, labels: sampledLabels };
}

export interface RandomForestModel {
  trees: DecisionTree[];
  means: number[];
  stds: number[];
}

// Train Random Forest
export function trainRandomForest(
  features: number[][],
  labels: number[],
  numTrees: number = 10,
  maxDepth: number = 5,
  minSamples: number = 5,
  onProgress?: (progress: number) => void
): RandomForestModel {
  // Normalize features
  const numFeatures = features[0].length;
  const means: number[] = [];
  const stds: number[] = [];
  
  for (let j = 0; j < numFeatures; j++) {
    let sum = 0;
    for (let i = 0; i < features.length; i++) {
      sum += features[i][j];
    }
    means[j] = sum / features.length;
    
    let variance = 0;
    for (let i = 0; i < features.length; i++) {
      variance += Math.pow(features[i][j] - means[j], 2);
    }
    stds[j] = Math.sqrt(variance / features.length) || 1;
  }
  
  const normalizedFeatures = features.map(row =>
    row.map((val, j) => (val - means[j]) / stds[j])
  );
  
  const trees: DecisionTree[] = [];
  const featuresPerTree = Math.floor(Math.sqrt(numFeatures));
  
  for (let t = 0; t < numTrees; t++) {
    const { features: bootFeatures, labels: bootLabels } = bootstrapSample(normalizedFeatures, labels);
    const root = buildTree(bootFeatures, bootLabels, maxDepth, minSamples, featuresPerTree);
    trees.push({ root });
    
    if (onProgress) {
      onProgress(((t + 1) / numTrees) * 100);
    }
  }
  
  return { trees, means, stds };
}

// Predict with Random Forest
export function predictRandomForest(
  model: RandomForestModel,
  features: number[]
): { probability: number; prediction: number; riskLevel: 'low' | 'medium' | 'high' } {
  const normalized = features.map((val, i) => (val - model.means[i]) / model.stds[i]);
  
  let votes = 0;
  for (const tree of model.trees) {
    votes += predictTree(tree.root, normalized);
  }
  
  const probability = votes / model.trees.length;
  const prediction = probability >= 0.5 ? 1 : 0;
  
  let riskLevel: 'low' | 'medium' | 'high';
  if (probability < 0.3) riskLevel = 'low';
  else if (probability < 0.7) riskLevel = 'medium';
  else riskLevel = 'high';
  
  return { probability, prediction, riskLevel };
}
