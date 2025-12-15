import { useState, useMemo, useEffect, useRef } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Database, Search, Filter, Download, ChevronLeft, ChevronRight, Upload, FileSpreadsheet, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useModelStore } from '@/lib/store/modelStore';
import { generateSampleData, barangays, BarangayData } from '@/lib/data/barangays';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function Dataset() {
  const { dataset, setDataset } = useModelStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBarangay, setSelectedBarangay] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [dataSource, setDataSource] = useState<'sample' | 'uploaded'>('sample');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemsPerPage = 50;

  useEffect(() => {
    if (dataset.length === 0) {
      const data = generateSampleData();
      setDataset(data);
      setDataSource('sample');
    }
  }, [dataset.length, setDataset]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));

      const parsedData: BarangayData[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/['"]/g, ''));
        const row: any = {};

        headers.forEach((header, index) => {
          const value = values[index];
          if (header === 'barangay' || header === 'brgy') row.barangay = value;
          else if (header === 'year') row.year = parseInt(value) || 2020;
          else if (header === 'week') row.week = parseInt(value) || 1;
          else if (header === 'rainfall' || header === 'rain') row.rainfall = parseFloat(value) || 0;
          else if (header === 'humidity') row.humidity = parseFloat(value) || 0;
          else if (header === 'temperature' || header === 'temp') row.temperature = parseFloat(value) || 0;
          else if (header === 'previousweekcases' || header === 'previous_week_cases' || header === 'prev_cases') row.previousWeekCases = parseInt(value) || 0;
          else if (header === 'floodevent' || header === 'flood_event' || header === 'flood') row.floodEvent = value.toLowerCase() === 'true' || value === '1' || value.toLowerCase() === 'yes';
          else if (header === 'cases') row.cases = parseInt(value) || 0;
          else if (header === 'outbreak') row.outbreak = parseInt(value) || (row.cases >= 3 ? 1 : 0);
        });

        // Validate required fields
        if (row.barangay && row.rainfall !== undefined) {
          // Set defaults for missing fields
          row.year = row.year || 2020;
          row.week = row.week || 1;
          row.humidity = row.humidity || 80;
          row.temperature = row.temperature || 28;
          row.previousWeekCases = row.previousWeekCases || 0;
          row.floodEvent = row.floodEvent || false;
          row.cases = row.cases || 0;
          row.outbreak = row.outbreak !== undefined ? row.outbreak : (row.cases >= 3 ? 1 : 0);
          
          parsedData.push(row as BarangayData);
        }
      }

      if (parsedData.length === 0) {
        toast({
          title: 'Invalid File',
          description: 'No valid records found. Ensure your CSV has the required columns.',
          variant: 'destructive',
        });
        return;
      }

      setDataset(parsedData);
      setDataSource('uploaded');
      setCurrentPage(1);

      toast({
        title: 'Dataset Uploaded',
        description: `Successfully loaded ${parsedData.length.toLocaleString()} records from ${file.name}`,
      });
    } catch (error) {
      console.error('Error parsing CSV:', error);
      toast({
        title: 'Upload Failed',
        description: 'Error parsing the CSV file. Please check the format.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleLoadSampleData = () => {
    const data = generateSampleData();
    setDataset(data);
    setDataSource('sample');
    setCurrentPage(1);
    toast({
      title: 'Sample Data Loaded',
      description: `Generated ${data.length.toLocaleString()} sample records for 80 barangays.`,
    });
  };

  const years = useMemo(() => {
    const uniqueYears = [...new Set(dataset.map(d => d.year))].sort((a, b) => b - a);
    return uniqueYears;
  }, [dataset]);

  const filteredData = useMemo(() => {
    return dataset.filter(d => {
      const matchesSearch = d.barangay.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBarangay = selectedBarangay === 'all' || d.barangay === selectedBarangay;
      const matchesYear = selectedYear === 'all' || d.year.toString() === selectedYear;
      return matchesSearch && matchesBarangay && matchesYear;
    });
  }, [dataset, searchTerm, selectedBarangay, selectedYear]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const stats = useMemo(() => {
    const outbreaks = filteredData.filter(d => d.outbreak === 1).length;
    const totalCases = filteredData.reduce((sum, d) => sum + d.cases, 0);
    const avgRainfall = filteredData.reduce((sum, d) => sum + d.rainfall, 0) / filteredData.length || 0;
    return { outbreaks, totalCases, avgRainfall };
  }, [filteredData]);

  const handleDownload = () => {
    const headers = ['Barangay', 'Year', 'Week', 'Rainfall', 'Humidity', 'Temperature', 'Previous Cases', 'Flood Event', 'Cases', 'Outbreak'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map(row => [
        row.barangay,
        row.year,
        row.week,
        row.rainfall.toFixed(2),
        row.humidity.toFixed(2),
        row.temperature.toFixed(2),
        row.previousWeekCases,
        row.floodEvent,
        row.cases,
        row.outbreak,
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leptospirosis_dataset.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <Database className="h-8 w-8 text-primary" />
              Dataset Viewer
            </h1>
            <p className="text-muted-foreground mt-1">
              {dataSource === 'uploaded' ? 'Your uploaded dataset' : 'Sample data for 80 barangays (2003-2022)'}
            </p>
          </div>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              id="dataset-upload"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              Upload Dataset
            </Button>
            <Button variant="outline" onClick={handleLoadSampleData}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Load Sample
            </Button>
            <Button variant="outline" onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Data Source Info */}
        {dataSource === 'uploaded' && (
          <div className="flex items-center gap-2 rounded-lg bg-success-light border border-success/30 px-4 py-3">
            <CheckCircle2 className="h-5 w-5 text-success" />
            <span className="text-sm font-medium">Using your uploaded dataset</span>
            <span className="text-sm text-muted-foreground">• {dataset.length.toLocaleString()} records loaded</span>
          </div>
        )}

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <p className="text-2xl font-bold">{filteredData.length.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Records</p>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <p className="text-2xl font-bold text-danger">{stats.outbreaks.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Outbreak Weeks</p>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <p className="text-2xl font-bold">{stats.totalCases.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Cases</p>
            </CardContent>
          </Card>
          <Card className="card-shadow">
            <CardContent className="pt-6">
              <p className="text-2xl font-bold">{stats.avgRainfall.toFixed(1)}mm</p>
              <p className="text-sm text-muted-foreground">Avg Rainfall</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="card-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search barangay..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="pl-9"
                />
              </div>
              <Select value={selectedBarangay} onValueChange={(v) => { setSelectedBarangay(v); setCurrentPage(1); }}>
                <SelectTrigger>
                  <SelectValue placeholder="All Barangays" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Barangays</SelectItem>
                  {barangays.map(b => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedYear} onValueChange={(v) => { setSelectedYear(v); setCurrentPage(1); }}>
                <SelectTrigger>
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {years.map(y => (
                    <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                onClick={() => { 
                  setSearchTerm(''); 
                  setSelectedBarangay('all'); 
                  setSelectedYear('all'); 
                  setCurrentPage(1); 
                }}
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card className="card-shadow">
          <CardContent className="p-0">
            <div className="rounded-lg overflow-hidden">
              <div className="max-h-[500px] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-card">
                    <TableRow>
                      <TableHead>Barangay</TableHead>
                      <TableHead className="text-center">Year</TableHead>
                      <TableHead className="text-center">Week</TableHead>
                      <TableHead className="text-right">Rainfall</TableHead>
                      <TableHead className="text-right">Humidity</TableHead>
                      <TableHead className="text-right">Temp</TableHead>
                      <TableHead className="text-center">Flood</TableHead>
                      <TableHead className="text-center">Cases</TableHead>
                      <TableHead className="text-center">Outbreak</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedData.map((row, index) => (
                      <TableRow 
                        key={`${row.barangay}-${row.year}-${row.week}`}
                        className={cn(row.outbreak === 1 && 'bg-danger-light')}
                      >
                        <TableCell className="font-medium">{row.barangay}</TableCell>
                        <TableCell className="text-center">{row.year}</TableCell>
                        <TableCell className="text-center">{row.week}</TableCell>
                        <TableCell className="text-right">{row.rainfall.toFixed(1)}</TableCell>
                        <TableCell className="text-right">{row.humidity.toFixed(1)}%</TableCell>
                        <TableCell className="text-right">{row.temperature.toFixed(1)}°C</TableCell>
                        <TableCell className="text-center">
                          {row.floodEvent ? (
                            <span className="text-danger font-medium">Yes</span>
                          ) : (
                            <span className="text-muted-foreground">No</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center font-medium">{row.cases}</TableCell>
                        <TableCell className="text-center">
                          {row.outbreak === 1 ? (
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-danger text-danger-foreground">
                              YES
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground">
                              NO
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-border p-4">
              <p className="text-sm text-muted-foreground">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} records
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CSV Format Guide */}
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              CSV Format Guide
            </CardTitle>
            <CardDescription>Upload your own dataset in this format</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <h4 className="font-medium mb-2">Required Columns:</h4>
                <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3 text-sm">
                  <div><code className="bg-background px-1 rounded">barangay</code> - Barangay name</div>
                  <div><code className="bg-background px-1 rounded">rainfall</code> - Weekly rainfall (mm)</div>
                  <div><code className="bg-background px-1 rounded">humidity</code> - Relative humidity (%)</div>
                  <div><code className="bg-background px-1 rounded">temperature</code> - Temperature (°C)</div>
                  <div><code className="bg-background px-1 rounded">cases</code> - Reported cases</div>
                  <div><code className="bg-background px-1 rounded">year</code> - Year (optional)</div>
                  <div><code className="bg-background px-1 rounded">week</code> - Week number (optional)</div>
                  <div><code className="bg-background px-1 rounded">flood_event</code> - true/false (optional)</div>
                  <div><code className="bg-background px-1 rounded">outbreak</code> - 0 or 1 (optional)</div>
                </div>
              </div>
              <div>
                <h4 className="font-medium mb-2">Example CSV:</h4>
                <pre className="rounded-lg bg-muted p-4 text-sm overflow-x-auto">
{`barangay,year,week,rainfall,humidity,temperature,flood_event,cases,outbreak
Macasandig,2022,25,180.5,85,28.2,true,4,1
Carmen,2022,25,150.3,82,27.8,false,1,0
Lapasan,2022,25,200.8,90,28.5,true,5,1
Bulua,2022,25,120.2,78,29.1,false,0,0`}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
