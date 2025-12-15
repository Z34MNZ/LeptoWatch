import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Trash2, RefreshCw, Database, Brain, AlertTriangle } from 'lucide-react';
import { useModelStore } from '@/lib/store/modelStore';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  const { 
    logisticMetrics, 
    lastTrainedAt, 
    dataset,
    clearModels,
    setDataset,
  } = useModelStore();

  const handleClearModels = () => {
    clearModels();
    toast({
      title: 'Models Cleared',
      description: 'All trained models have been removed.',
    });
  };

  const handleClearDataset = () => {
    setDataset([]);
    toast({
      title: 'Dataset Cleared',
      description: 'The dataset has been removed from storage.',
    });
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Settings className="h-8 w-8 text-primary" />
            Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage application settings and data
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Model Status */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                Model Status
              </CardTitle>
              <CardDescription>
                Current state of trained machine learning models
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Logistic Regression</span>
                  <span className={`text-sm font-medium ${logisticMetrics ? 'text-success' : 'text-muted-foreground'}`}>
                    {logisticMetrics ? 'Trained' : 'Not Trained'}
                  </span>
                </div>
                {logisticMetrics && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Accuracy</span>
                      <span className="text-sm font-medium">{(logisticMetrics.accuracy * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">F1 Score</span>
                      <span className="text-sm font-medium">{(logisticMetrics.f1Score * 100).toFixed(1)}%</span>
                    </div>
                  </>
                )}
                {lastTrainedAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Last Trained</span>
                    <span className="text-sm font-medium">
                      {new Date(lastTrainedAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full" disabled={!logisticMetrics}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Clear All Models
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-danger" />
                      Clear All Models?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This will remove all trained models. You will need to retrain before making predictions.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearModels} className="bg-danger text-danger-foreground hover:bg-danger/90">
                      Clear Models
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          {/* Dataset Status */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Dataset Status
              </CardTitle>
              <CardDescription>
                Current dataset loaded in the application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Records Loaded</span>
                  <span className="text-sm font-medium">{dataset.length.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Barangays</span>
                  <span className="text-sm font-medium">80</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Years Covered</span>
                  <span className="text-sm font-medium">2003-2022</span>
                </div>
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="w-full" disabled={dataset.length === 0}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset Dataset
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset Dataset?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will clear the current dataset. You can regenerate it from the Dataset page.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearDataset}>
                      Reset Dataset
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>

        {/* About */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>About LeptoWatch</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            <p>
              LeptoWatch is an early warning system for leptospirosis outbreaks in Cagayan de Oro City.
              The system uses machine learning to predict outbreak risk based on environmental and 
              epidemiological data from 80 barangays.
            </p>
            <div className="mt-4 pt-4 border-t border-border">
              <div className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <span>Version</span>
                  <span className="font-medium">1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span>Technology</span>
                  <span className="font-medium">React + TypeScript</span>
                </div>
                <div className="flex justify-between">
                  <span>ML Engine</span>
                  <span className="font-medium">JavaScript (Browser-based)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
