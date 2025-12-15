import { useState, useCallback } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Upload, FileSpreadsheet, Download, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { useModelStore } from '@/lib/store/modelStore';
import { predict } from '@/lib/ml/logisticRegression';
import { dataToFeatures } from '@/lib/data/barangays';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface CSVRow {
  rainfall: number;
  humidity: number;
  temperature: number;
  previousWeekCases: number;
  floodEvent: boolean;
  barangay?: string;
  prediction?: number;
  probability?: number;
  riskLevel?: 'low' | 'medium' | 'high';
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<CSVRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPredicted, setIsPredicted] = useState(false);

  const { logisticWeights, logisticBias, logisticMeans, logisticStds } = useModelStore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setIsPredicted(false);
      parseCSV(selectedFile);
    }
  };

  const parseCSV = async (file: File) => {
    setIsProcessing(true);
    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

    const parsedData: CSVRow[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const row: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index];
        if (header === 'rainfall') row.rainfall = parseFloat(value) || 0;
        else if (header === 'humidity') row.humidity = parseFloat(value) || 0;
        else if (header === 'temperature') row.temperature = parseFloat(value) || 0;
        else if (header === 'previousweekcases' || header === 'previous_week_cases') row.previousWeekCases = parseInt(value) || 0;
        else if (header === 'floodevent' || header === 'flood_event') row.floodEvent = value.toLowerCase() === 'true' || value === '1';
        else if (header === 'barangay') row.barangay = value;
      });

      if (row.rainfall !== undefined) {
        parsedData.push(row);
      }
    }

    setData(parsedData);
    setIsProcessing(false);
    toast({
      title: 'File Loaded',
      description: `Successfully parsed ${parsedData.length} records`,
    });
  };

  const handlePredict = useCallback(() => {
    if (!logisticWeights || logisticBias === null || !logisticMeans || !logisticStds) {
      toast({
        title: 'Model Not Trained',
        description: 'Please train the model first before making predictions.',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);

    const predictedData = data.map(row => {
      const features = dataToFeatures({
        rainfall: row.rainfall,
        humidity: row.humidity,
        temperature: row.temperature,
        previousWeekCases: row.previousWeekCases,
        floodEvent: row.floodEvent,
      });
      const result = predict(features, logisticWeights, logisticBias, logisticMeans, logisticStds);
      
      return {
        ...row,
        prediction: result.prediction,
        probability: result.probability,
        riskLevel: result.riskLevel,
      };
    });

    setData(predictedData);
    setIsPredicted(true);
    setIsProcessing(false);

    const highRisk = predictedData.filter(r => r.riskLevel === 'high').length;
    toast({
      title: 'Predictions Complete',
      description: `${highRisk} high-risk records identified out of ${predictedData.length} total`,
    });
  }, [data, logisticWeights, logisticBias, logisticMeans, logisticStds]);

  const handleDownload = () => {
    if (data.length === 0) return;

    const headers = ['Barangay', 'Rainfall', 'Humidity', 'Temperature', 'Previous Week Cases', 'Flood Event', 'Probability', 'Prediction', 'Risk Level'];
    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        row.barangay || '',
        row.rainfall,
        row.humidity,
        row.temperature,
        row.previousWeekCases,
        row.floodEvent,
        row.probability?.toFixed(4) || '',
        row.prediction ?? '',
        row.riskLevel || '',
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'predictions_result.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Upload className="h-8 w-8 text-primary" />
            Bulk Prediction
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload a CSV file with multiple records for batch outbreak prediction
          </p>
        </div>

        {/* Upload Card */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>Upload CSV File</CardTitle>
            <CardDescription>
              File should contain columns: rainfall, humidity, temperature, previousWeekCases, floodEvent, barangay (optional)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-8 transition-colors hover:border-primary/50">
              <FileSpreadsheet className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-4">
                {file ? file.name : 'Drag and drop a CSV file or click to browse'}
              </p>
              <Input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="max-w-xs"
              />
            </div>

            {data.length > 0 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {data.length} records loaded
                  {isPredicted && ` • ${data.filter(r => r.riskLevel === 'high').length} high risk`}
                </p>
                <div className="flex gap-2">
                  <Button
                    onClick={handlePredict}
                    disabled={isProcessing || !logisticWeights}
                    className="bg-gradient-primary text-primary-foreground"
                  >
                    {isProcessing ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <AlertTriangle className="mr-2 h-4 w-4" />
                    )}
                    Run Predictions
                  </Button>
                  {isPredicted && (
                    <Button variant="outline" onClick={handleDownload}>
                      <Download className="mr-2 h-4 w-4" />
                      Download Results
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Table */}
        {data.length > 0 && (
          <Card className="card-shadow">
            <CardHeader>
              <CardTitle>Results</CardTitle>
              <CardDescription>
                {isPredicted ? 'Prediction results with risk classification' : 'Uploaded data preview'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="max-h-[400px] overflow-auto">
                  <Table>
                    <TableHeader className="sticky top-0 bg-card">
                      <TableRow>
                        <TableHead>Barangay</TableHead>
                        <TableHead className="text-right">Rainfall</TableHead>
                        <TableHead className="text-right">Humidity</TableHead>
                        <TableHead className="text-right">Temp</TableHead>
                        <TableHead className="text-right">Prev Cases</TableHead>
                        <TableHead className="text-center">Flood</TableHead>
                        {isPredicted && (
                          <>
                            <TableHead className="text-right">Probability</TableHead>
                            <TableHead className="text-center">Risk Level</TableHead>
                          </>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.slice(0, 100).map((row, index) => (
                        <TableRow 
                          key={index}
                          className={cn(
                            isPredicted && row.riskLevel === 'high' && 'bg-danger-light'
                          )}
                        >
                          <TableCell className="font-medium">{row.barangay || '-'}</TableCell>
                          <TableCell className="text-right">{row.rainfall.toFixed(1)}</TableCell>
                          <TableCell className="text-right">{row.humidity.toFixed(1)}%</TableCell>
                          <TableCell className="text-right">{row.temperature.toFixed(1)}°C</TableCell>
                          <TableCell className="text-right">{row.previousWeekCases}</TableCell>
                          <TableCell className="text-center">
                            {row.floodEvent ? (
                              <span className="text-danger font-medium">Yes</span>
                            ) : (
                              <span className="text-muted-foreground">No</span>
                            )}
                          </TableCell>
                          {isPredicted && (
                            <>
                              <TableCell className="text-right font-medium">
                                {(row.probability! * 100).toFixed(1)}%
                              </TableCell>
                              <TableCell className="text-center">
                                <span className={cn(
                                  'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold',
                                  row.riskLevel === 'high' && 'bg-danger text-danger-foreground',
                                  row.riskLevel === 'medium' && 'bg-warning text-warning-foreground',
                                  row.riskLevel === 'low' && 'bg-success text-success-foreground'
                                )}>
                                  {row.riskLevel === 'high' ? (
                                    <AlertTriangle className="h-3 w-3" />
                                  ) : (
                                    <CheckCircle2 className="h-3 w-3" />
                                  )}
                                  {row.riskLevel?.toUpperCase()}
                                </span>
                              </TableCell>
                            </>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {data.length > 100 && (
                  <div className="p-3 text-center text-sm text-muted-foreground border-t border-border">
                    Showing first 100 of {data.length} records
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sample Format */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle>CSV Format Guide</CardTitle>
            <CardDescription>Example of expected CSV file format</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="rounded-lg bg-muted p-4 text-sm overflow-x-auto">
{`rainfall,humidity,temperature,previousWeekCases,floodEvent,barangay
150.5,82,28.5,2,false,Macasandig
200.3,90,27.8,5,true,Carmen
80.2,75,29.1,0,false,Lapasan
175.8,85,28.2,3,true,Bulua`}
            </pre>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
