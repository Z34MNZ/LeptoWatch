import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CloudRain, Droplets, Thermometer, Activity, Waves, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RiskGauge } from '@/components/dashboard/RiskGauge';
import { useModelStore } from '@/lib/store/modelStore';
import { predict } from '@/lib/ml/logisticRegression';
import { dataToFeatures } from '@/lib/data/barangays';
import { toast } from '@/hooks/use-toast';
import { fetchCurrentWeather } from '@/lib/weather';

const predictionSchema = z.object({
  rainfall: z.number().min(0).max(500),
  humidity: z.number().min(0).max(100),
  temperature: z.number().min(15).max(45),
  previousWeekCases: z.number().min(0).max(100),
  floodEvent: z.boolean(),
});

type PredictionFormData = z.infer<typeof predictionSchema>;

export function PredictionForm() {
  const [result, setResult] = useState<{
    probability: number;
    prediction: number;
    riskLevel: 'low' | 'medium' | 'high';
  } | null>(null);

  const { logisticWeights, logisticBias, logisticMeans, logisticStds } = useModelStore();

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<PredictionFormData>({
    resolver: zodResolver(predictionSchema),
    defaultValues: {
      rainfall: 150,
      humidity: 80,
      temperature: 28,
      previousWeekCases: 1,
      floodEvent: false,
    },
  });

  const floodEvent = watch('floodEvent');

  const onSubmit = (data: PredictionFormData) => {
    // If a trained model is present use it, otherwise fall back to a demo heuristic
    const features = dataToFeatures({
      rainfall: data.rainfall,
      humidity: data.humidity,
      temperature: data.temperature,
      previousWeekCases: data.previousWeekCases,
      floodEvent: data.floodEvent,
    });

    // Only use trained model if all arrays exist and have content
    if (
      logisticWeights && Array.isArray(logisticWeights) && logisticWeights.length > 0 &&
      logisticMeans && Array.isArray(logisticMeans) && logisticMeans.length > 0 &&
      logisticStds && Array.isArray(logisticStds) && logisticStds.length > 0 &&
      logisticBias !== null
    ) {
      const prediction = predict(features, logisticWeights, logisticBias, logisticMeans, logisticStds);
      setResult(prediction);
      return;
    }

    // Demo heuristic predictor (for UI preview when model not trained)
    const heuristic = (() => {
      const rainScore = Math.tanh(data.rainfall / 200);
      const humScore = Math.tanh(data.humidity / 120);
      const tempScore = 1 - Math.abs((data.temperature - 27) / 20);
      const prevScore = Math.tanh(data.previousWeekCases / 5);
      const floodBoost = data.floodEvent ? 0.25 : 0;
      const score = Math.min(0.999, 0.15 + 0.4 * rainScore + 0.2 * humScore + 0.15 * tempScore + 0.15 * prevScore + floodBoost);
      const prediction = score > 0.5 ? 1 : 0;
      const riskLevel = score > 0.7 ? 'high' : score > 0.4 ? 'medium' : 'low';
      return { probability: score, prediction, riskLevel } as any;
    })();

    toast({ title: 'Demo Prediction', description: 'Model not trained — showing heuristic demo result', variant: 'default' });
    setResult(heuristic);
  };

  const fillFromWeather = async (location = 'Cagayan de Oro') => {
    try {
      const w = await fetchCurrentWeather(location);
      // Map weather to form fields: humidity -> humidity, temp -> temperature, rainfall -> rain.1h if available
      setValue('humidity', Math.round(w.humidity ?? 0));
      setValue('temperature', Math.round(w.temp ?? 0));
      const rainVal = (w.raw?.rain && (w.raw.rain['1h'] || w.raw.rain['3h'])) ? (w.raw.rain['1h'] || w.raw.rain['3h']) : 0;
      setValue('rainfall', Math.round(rainVal));
      toast({ title: 'Weather Loaded', description: `Weather for ${location} applied to inputs.` });
      // Auto-submit after filling from weather so users get immediate prediction
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      handleSubmit(onSubmit)();
    } catch (err: any) {
      toast({ title: 'Weather Error', description: err?.message || 'Failed to fetch weather', variant: 'destructive' });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Input Parameters
          </CardTitle>
          <CardDescription>
            Enter the environmental conditions to predict outbreak risk
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Rainfall */}
            <div className="space-y-2">
              <Label htmlFor="rainfall" className="flex items-center gap-2">
                <CloudRain className="h-4 w-4 text-primary" />
                Rainfall (mm)
              </Label>
              <Input
                id="rainfall"
                type="number"
                step="0.1"
                {...register('rainfall', { valueAsNumber: true })}
                className={cn(errors.rainfall && 'border-danger')}
              />
              {errors.rainfall && (
                <p className="text-sm text-danger">{errors.rainfall.message}</p>
              )}
            </div>

            {/* Humidity */}
            <div className="space-y-2">
              <Label htmlFor="humidity" className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-primary" />
                Humidity (%)
              </Label>
              <Input
                id="humidity"
                type="number"
                step="0.1"
                {...register('humidity', { valueAsNumber: true })}
                className={cn(errors.humidity && 'border-danger')}
              />
              {errors.humidity && (
                <p className="text-sm text-danger">{errors.humidity.message}</p>
              )}
            </div>

            {/* Temperature */}
            <div className="space-y-2">
              <Label htmlFor="temperature" className="flex items-center gap-2">
                <Thermometer className="h-4 w-4 text-primary" />
                Temperature (°C)
              </Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                {...register('temperature', { valueAsNumber: true })}
                className={cn(errors.temperature && 'border-danger')}
              />
              {errors.temperature && (
                <p className="text-sm text-danger">{errors.temperature.message}</p>
              )}
            </div>

            {/* Previous Week Cases */}
            <div className="space-y-2">
              <Label htmlFor="previousWeekCases" className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Previous Week's Cases
              </Label>
              <Input
                id="previousWeekCases"
                type="number"
                {...register('previousWeekCases', { valueAsNumber: true })}
                className={cn(errors.previousWeekCases && 'border-danger')}
              />
              {errors.previousWeekCases && (
                <p className="text-sm text-danger">{errors.previousWeekCases.message}</p>
              )}
            </div>

            {/* Flood Event */}
            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div className="flex items-center gap-2">
                <Waves className="h-4 w-4 text-primary" />
                <Label htmlFor="floodEvent">Flood Event</Label>
              </div>
              <Switch
                id="floodEvent"
                checked={floodEvent}
                onCheckedChange={(checked) => setValue('floodEvent', checked)}
              />
            </div>

            <Button type="submit" className="w-full bg-gradient-primary text-primary-foreground">
              <AlertTriangle className="mr-2 h-4 w-4" />
              Predict Outbreak Risk
            </Button>
            <Button type="button" onClick={() => fillFromWeather()} variant="secondary" className="w-full mt-2">
              Use Current Weather
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Result Card */}
      <Card className={cn(
        'card-shadow transition-all duration-500',
        result && (result.riskLevel === 'high' ? 'border-danger' : result.riskLevel === 'medium' ? 'border-warning' : 'border-success')
      )}>
        <CardHeader>
          <CardTitle>Prediction Result</CardTitle>
          <CardDescription>
            Outbreak risk assessment based on input parameters
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8">
          {result ? (
            <div className="space-y-6 text-center animate-scale-in">
              <RiskGauge probability={result.probability} size="lg" />
              <div className={cn(
                'rounded-xl px-6 py-3 font-semibold',
                result.riskLevel === 'high' && 'bg-danger text-danger-foreground',
                result.riskLevel === 'medium' && 'bg-warning text-warning-foreground',
                result.riskLevel === 'low' && 'bg-success text-success-foreground'
              )}>
                {result.prediction === 1 ? 'OUTBREAK LIKELY' : 'NO OUTBREAK EXPECTED'}
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                {result.riskLevel === 'high' 
                  ? 'High probability of leptospirosis outbreak. Implement preventive measures immediately.'
                  : result.riskLevel === 'medium'
                  ? 'Moderate risk detected. Monitor conditions closely and prepare response protocols.'
                  : 'Low risk of outbreak. Continue regular surveillance and prevention activities.'}
              </p>
            </div>
          ) : (
            <div className="text-center text-muted-foreground">
              <AlertTriangle className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>Enter parameters and click predict to see results</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
