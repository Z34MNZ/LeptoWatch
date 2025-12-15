import { useMemo, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { RiskGauge } from '@/components/dashboard/RiskGauge';
import { WeeklyTrendChart } from '@/components/dashboard/WeeklyTrendChart';
import { FeatureImportanceChart } from '@/components/dashboard/FeatureImportanceChart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  MapPin, 
  TrendingDown, 
  AlertTriangle,
  Brain,
  ArrowRight,
  CloudRain,
  Droplets,
  Thermometer,
} from 'lucide-react';
import { useModelStore } from '@/lib/store/modelStore';
import TrainingAnimation from '@/components/dashboard/TrainingAnimation';
import Map3DPreview from '@/components/dashboard/Map3DPreview';
import WeatherControl from '@/components/weather/WeatherControl';
import { Link } from 'react-router-dom';
import { barangays } from '@/lib/data/barangays';

export default function Dashboard() {
  const { logisticWeights, logisticMetrics, lastTrainedAt } = useModelStore();
  const setRandomForestModel = useModelStore((s) => s.setRandomForestModel);

  const [weather, setWeather] = useState<any | null>(null);

  // Generate sample trend data
  const trendData = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      probability: 0.2 + Math.random() * 0.5,
      cases: Math.floor(Math.random() * 10),
    }));
  }, []);

  // Simulated current risk (in real app, this would come from predictions)
  const currentRisk = 0.35;
  const highRiskBarangays = 12;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              LeptoWatch Dashboard
            </h1>
            <p className="text-muted-foreground">
              Leptospirosis Early Warning System for Cagayan de Oro City
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/predict">
              <Button variant="outline">
                <Activity className="mr-2 h-4 w-4" />
                Make Prediction
              </Button>
            </Link>
            <Link to="/train">
              <Button className="bg-gradient-primary text-primary-foreground">
                <Brain className="mr-2 h-4 w-4" />
                Train Model
              </Button>
            </Link>
          </div>
        </div>

        {/* Training Animation & 3D Map Preview */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Live Training</CardTitle>
              <CardDescription>Demo training visualization influenced by current weather</CardDescription>
            </CardHeader>
            <CardContent>
              <TrainingAnimation
                weather={weather}
                onComplete={(metrics) => {
                  // For demo purposes record the produced metrics but do not write empty model arrays.
                  // Use setRandomForestModel with null model and demo metrics so UI shows accuracy without breaking prediction logic.
                  setRandomForestModel(null, { accuracy: metrics.accuracy, auc: metrics.auc || 0 });
                }}
              />
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>City Cases 3D Preview</CardTitle>
              <CardDescription>Interactive map-like 3D bar preview (demo)</CardDescription>
            </CardHeader>
            <CardContent>
              <Map3DPreview weather={weather} />
            </CardContent>
          </Card>
        </div>

        {/* Stats Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Current Week Risk"
            value={`${(currentRisk * 100).toFixed(0)}%`}
            subtitle="City-wide average"
            icon={Activity}
            variant={currentRisk > 0.5 ? 'danger' : currentRisk > 0.3 ? 'warning' : 'success'}
            trend={{ value: 12, isPositive: true }}
          />
          <StatCard
            title="High-Risk Barangays"
            value={highRiskBarangays}
            subtitle={`Out of ${barangays.length} total`}
            icon={MapPin}
            variant="danger"
          />
          <StatCard
            title="Model Accuracy"
            value={logisticMetrics ? `${(logisticMetrics.accuracy * 100).toFixed(1)}%` : 'N/A'}
            subtitle={lastTrainedAt ? 'Trained model' : 'Not trained'}
            icon={Brain}
            variant="default"
          />
          <StatCard
            title="Cases This Week"
            value="23"
            subtitle="Reported across city"
            icon={TrendingDown}
            trend={{ value: 8, isPositive: true }}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Risk Gauge */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Overall Risk Level</CardTitle>
              <CardDescription>Current week outbreak probability</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center py-6">
              <RiskGauge probability={currentRisk} size="lg" />
            </CardContent>
          </Card>

          {/* Weekly Trend */}
          <Card className="card-shadow lg:col-span-2">
            <CardHeader>
              <CardTitle>Weekly Trend</CardTitle>
              <CardDescription>Outbreak probability and cases over the past 12 weeks</CardDescription>
            </CardHeader>
            <CardContent>
              <WeeklyTrendChart data={trendData} />
            </CardContent>
          </Card>
        </div>

        {/* Feature Importance & Quick Stats */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Feature Importance */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Risk Factors</CardTitle>
              <CardDescription>Key environmental factors affecting outbreak risk</CardDescription>
            </CardHeader>
            <CardContent>
              {logisticWeights ? (
                <FeatureImportanceChart weights={logisticWeights} />
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <Brain className="h-12 w-12 mb-4 opacity-50" />
                  <p className="mb-4">Train the model to see feature importance</p>
                  <Link to="/train">
                    <Button variant="outline" size="sm">
                      Train Model
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Current Conditions */}
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Current Conditions</CardTitle>
              <CardDescription>Environmental factors in Cagayan de Oro City</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <WeatherControl onWeatherChange={setWeather} />

              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl bg-primary/10 p-4 text-center">
                  <CloudRain className="mx-auto h-8 w-8 text-primary mb-2" />
                  <p className="text-2xl font-bold">156mm</p>
                  <p className="text-xs text-muted-foreground">Rainfall</p>
                </div>
                <div className="rounded-xl bg-primary/10 p-4 text-center">
                  <Droplets className="mx-auto h-8 w-8 text-primary mb-2" />
                  <p className="text-2xl font-bold">82%</p>
                  <p className="text-xs text-muted-foreground">Humidity</p>
                </div>
                <div className="rounded-xl bg-primary/10 p-4 text-center">
                  <Thermometer className="mx-auto h-8 w-8 text-primary mb-2" />
                  <p className="text-2xl font-bold">29°C</p>
                  <p className="text-xs text-muted-foreground">Temperature</p>
                </div>
              </div>

              {/* Alert Banner */}
              <div className="rounded-xl bg-warning-light border border-warning/30 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-warning">Weather Advisory</h4>
                    <p className="text-sm text-muted-foreground">
                      Heavy rainfall expected this week. Flood warnings issued for low-lying barangays.
                      Increased leptospirosis risk anticipated.
                    </p>
                  </div>
                </div>
              </div>

              {/* High Risk Barangays */}
              <div>
                <h4 className="font-medium mb-3">Top High-Risk Areas</h4>
                <div className="space-y-2">
                  {['Macasandig', 'Carmen', 'Lapasan', 'Bulua', 'Kauswagan'].map((brgy, i) => (
                    <div key={brgy} className="flex items-center justify-between rounded-lg bg-muted p-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-danger text-xs text-danger-foreground">
                          {i + 1}
                        </span>
                        <span className="font-medium">{brgy}</span>
                      </div>
                      <span className="text-sm text-danger font-semibold">
                        {(85 - i * 5)}% risk
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Model Status Banner */}
        {!lastTrainedAt && (
          <Card className="border-primary bg-primary/5">
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-primary/20 p-3">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Model Not Trained</h3>
                  <p className="text-sm text-muted-foreground">
                    Train the machine learning model to enable accurate outbreak predictions
                  </p>
                </div>
              </div>
              <Link to="/train">
                <Button className="bg-gradient-primary text-primary-foreground">
                  Train Now
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
