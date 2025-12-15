import { MainLayout } from '@/components/layout/MainLayout';
import { ModelTrainer } from '@/components/train/ModelTrainer';
import { Brain } from 'lucide-react';

export default function Train() {
  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Brain className="h-8 w-8 text-primary" />
            Model Training
          </h1>
          <p className="text-muted-foreground mt-1">
            Train machine learning models on historical leptospirosis outbreak data
          </p>
        </div>

        {/* Model Trainer Component */}
        <ModelTrainer />
      </div>
    </MainLayout>
  );
}
