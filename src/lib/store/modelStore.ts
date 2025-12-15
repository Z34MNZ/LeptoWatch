import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ModelMetrics } from '../ml/logisticRegression';
import { BarangayData } from '../data/barangays';

export type ModelType = 'logistic' | 'randomForest' | 'decisionTree';

interface ModelState {
  // Logistic Regression Model
  logisticWeights: number[] | null;
  logisticBias: number | null;
  logisticMeans: number[] | null;
  logisticStds: number[] | null;
  logisticMetrics: ModelMetrics | null;
  
  // Random Forest Model
  randomForestModel: any | null;
  randomForestMetrics: ModelMetrics | null;
  
  // Active model
  activeModel: ModelType;
  
  // Dataset
  dataset: BarangayData[];
  
  // Training state
  isTraining: boolean;
  trainingProgress: number;
  lastTrainedAt: string | null;
  
  // Actions
  setLogisticModel: (weights: number[], bias: number, means: number[], stds: number[], metrics: ModelMetrics) => void;
  setRandomForestModel: (model: any, metrics: ModelMetrics) => void;
  setActiveModel: (model: ModelType) => void;
  setDataset: (data: BarangayData[]) => void;
  setTrainingState: (isTraining: boolean, progress?: number) => void;
  clearModels: () => void;
}

export const useModelStore = create<ModelState>()(
  persist(
    (set) => ({
      logisticWeights: null,
      logisticBias: null,
      logisticMeans: null,
      logisticStds: null,
      logisticMetrics: null,
      
      randomForestModel: null,
      randomForestMetrics: null,
      
      activeModel: 'logistic',
      
      dataset: [],
      
      isTraining: false,
      trainingProgress: 0,
      lastTrainedAt: null,
      
      setLogisticModel: (weights, bias, means, stds, metrics) => set({
        logisticWeights: weights,
        logisticBias: bias,
        logisticMeans: means,
        logisticStds: stds,
        logisticMetrics: metrics,
        lastTrainedAt: new Date().toISOString(),
      }),
      
      setRandomForestModel: (model, metrics) => set({
        randomForestModel: model,
        randomForestMetrics: metrics,
        lastTrainedAt: new Date().toISOString(),
      }),
      
      setActiveModel: (model) => set({ activeModel: model }),
      
      setDataset: (data) => set({ dataset: data }),
      
      setTrainingState: (isTraining, progress = 0) => set({ 
        isTraining, 
        trainingProgress: progress 
      }),
      
      clearModels: () => set({
        logisticWeights: null,
        logisticBias: null,
        logisticMeans: null,
        logisticStds: null,
        logisticMetrics: null,
        randomForestModel: null,
        randomForestMetrics: null,
        lastTrainedAt: null,
      }),
    }),
    {
      name: 'leptospirosis-model-storage',
      partialize: (state) => ({
        logisticWeights: state.logisticWeights,
        logisticBias: state.logisticBias,
        logisticMeans: state.logisticMeans,
        logisticStds: state.logisticStds,
        logisticMetrics: state.logisticMetrics,
        activeModel: state.activeModel,
        lastTrainedAt: state.lastTrainedAt,
      }),
    }
  )
);
