import { MainLayout } from '@/components/layout/MainLayout';
import { PredictionForm } from '@/components/predict/PredictionForm';
import { Activity, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useModelStore } from '@/lib/store/modelStore';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function Predict() {
  const { lastTrainedAt } = useModelStore();

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Activity className="h-8 w-8 text-primary" />
            Outbreak Prediction
          </h1>
          <p className="text-muted-foreground mt-1">
            Enter environmental conditions to predict leptospirosis outbreak risk
          </p>
        </div>

        {/* Model Status Alert */}
        {!lastTrainedAt && (
          <Alert className="border-warning bg-warning-light">
            <Info className="h-4 w-4 text-warning" />
            <AlertDescription className="flex items-center justify-between">
              <span>
                The prediction model has not been trained yet. Train the model first for accurate predictions.
              </span>
              <Link to="/train">
                <Button variant="outline" size="sm" className="ml-4">
                  Train Model
                </Button>
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {/* Prediction Form */}
        <PredictionForm />

        {/* Info Section */}
        <div className="rounded-xl bg-muted p-6">
          <h3 className="font-semibold mb-3">About the Prediction Model</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 text-sm text-muted-foreground">
            <div>
              <h4 className="font-medium text-foreground mb-1">Algorithm</h4>
              <p>Logistic Regression trained on historical outbreak data from 80 barangays (2003-2022)</p>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-1">Input Features</h4>
              <p>Rainfall, humidity, temperature, previous week cases, and flood events</p>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-1">Output</h4>
              <p>Binary classification (Low Risk / High Risk) with probability score</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
