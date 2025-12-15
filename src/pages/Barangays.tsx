import { useState, useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Search, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { barangays } from '@/lib/data/barangays';
import { useModelStore } from '@/lib/store/modelStore';
import { predict } from '@/lib/ml/logisticRegression';
import { RiskGauge } from '@/components/dashboard/RiskGauge';
import { WeeklyTrendChart } from '@/components/dashboard/WeeklyTrendChart';
import { cn } from '@/lib/utils';

export default function Barangays() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBarangay, setSelectedBarangay] = useState<string | null>(null);
  const { logisticWeights, logisticBias, logisticMeans, logisticStds } = useModelStore();

  const filteredBarangays = useMemo(() => {
    return barangays.filter(b => 
      b.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  // Generate mock predictions for each barangay
  const barangayRisks = useMemo(() => {
    const risks: Record<string, number> = {};
    barangays.forEach(b => {
      // Simulate different risk levels
      risks[b] = Math.random() * 0.8 + 0.1;
    });
    return risks;
  }, []);

  // Generate historical trend for selected barangay
  const selectedTrendData = useMemo(() => {
    if (!selectedBarangay) return [];
    return Array.from({ length: 12 }, (_, i) => ({
      week: `W${i + 1}`,
      probability: Math.random() * 0.6 + 0.2,
      cases: Math.floor(Math.random() * 8),
    }));
  }, [selectedBarangay]);

  const getRiskLevel = (risk: number) => {
    if (risk < 0.3) return 'low';
    if (risk < 0.7) return 'medium';
    return 'high';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <MapPin className="h-8 w-8 text-primary" />
            Barangay Analysis
          </h1>
          <p className="text-muted-foreground mt-1">
            View and predict outbreak risk for all 80 barangays in Cagayan de Oro City
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Barangay List */}
          <Card className="card-shadow lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Select Barangay</CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search barangays..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardHeader>
            <CardContent className="max-h-[500px] overflow-y-auto">
              <div className="space-y-1">
                {filteredBarangays.map((barangay) => {
                  const risk = barangayRisks[barangay];
                  const level = getRiskLevel(risk);
                  return (
                    <button
                      key={barangay}
                      onClick={() => setSelectedBarangay(barangay)}
                      className={cn(
                        'w-full flex items-center justify-between rounded-lg px-3 py-2 text-left transition-colors',
                        selectedBarangay === barangay
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      )}
                    >
                      <span className="font-medium truncate">{barangay}</span>
                      <span className={cn(
                        'text-xs font-semibold px-2 py-0.5 rounded-full',
                        selectedBarangay === barangay
                          ? 'bg-primary-foreground/20 text-primary-foreground'
                          : level === 'high'
                          ? 'bg-danger-light text-danger'
                          : level === 'medium'
                          ? 'bg-warning-light text-warning'
                          : 'bg-success-light text-success'
                      )}>
                        {(risk * 100).toFixed(0)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Barangay Details */}
          <div className="lg:col-span-2 space-y-6">
            {selectedBarangay ? (
              <>
                {/* Risk Overview */}
                <Card className="card-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      {selectedBarangay}
                    </CardTitle>
                    <CardDescription>
                      Current outbreak risk assessment and predictions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="flex flex-col items-center justify-center">
                        <RiskGauge 
                          probability={barangayRisks[selectedBarangay]} 
                          size="lg" 
                        />
                        <p className="mt-4 text-sm text-muted-foreground text-center">
                          Current Week Risk Level
                        </p>
                      </div>
                      <div className="space-y-4">
                        <div className="rounded-lg border border-border p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">This Week</span>
                            {getRiskLevel(barangayRisks[selectedBarangay]) === 'high' ? (
                              <AlertTriangle className="h-4 w-4 text-danger" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 text-success" />
                            )}
                          </div>
                          <p className="text-2xl font-bold">
                            {(barangayRisks[selectedBarangay] * 100).toFixed(1)}% Risk
                          </p>
                        </div>
                        <div className="rounded-lg border border-border p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Next Week (Predicted)</span>
                            <TrendingUp className="h-4 w-4 text-primary" />
                          </div>
                          <p className="text-2xl font-bold">
                            {((barangayRisks[selectedBarangay] + (Math.random() * 0.2 - 0.1)) * 100).toFixed(1)}% Risk
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div className="rounded-lg bg-muted p-3">
                            <p className="text-2xl font-bold text-foreground">3</p>
                            <p className="text-xs text-muted-foreground">Cases This Week</p>
                          </div>
                          <div className="rounded-lg bg-muted p-3">
                            <p className="text-2xl font-bold text-foreground">12</p>
                            <p className="text-xs text-muted-foreground">Cases This Month</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Historical Trend */}
                <Card className="card-shadow">
                  <CardHeader>
                    <CardTitle>Historical Trend</CardTitle>
                    <CardDescription>
                      Weekly outbreak risk and cases for {selectedBarangay}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <WeeklyTrendChart data={selectedTrendData} />
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="card-shadow">
                <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <MapPin className="h-16 w-16 mb-4 opacity-50" />
                  <p className="text-lg font-medium">Select a Barangay</p>
                  <p className="text-sm">Choose a barangay from the list to view risk analysis</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Risk Summary */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Overview of risk levels across all 80 barangays</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-success-light p-6 text-center">
                <p className="text-4xl font-bold text-success">
                  {barangays.filter(b => getRiskLevel(barangayRisks[b]) === 'low').length}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Low Risk Barangays</p>
              </div>
              <div className="rounded-xl bg-warning-light p-6 text-center">
                <p className="text-4xl font-bold text-warning">
                  {barangays.filter(b => getRiskLevel(barangayRisks[b]) === 'medium').length}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Medium Risk Barangays</p>
              </div>
              <div className="rounded-xl bg-danger-light p-6 text-center">
                <p className="text-4xl font-bold text-danger">
                  {barangays.filter(b => getRiskLevel(barangayRisks[b]) === 'high').length}
                </p>
                <p className="text-sm text-muted-foreground mt-1">High Risk Barangays</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
