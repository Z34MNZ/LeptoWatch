import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Target, 
  MapPin, 
  Brain, 
  Users, 
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Lightbulb,
} from 'lucide-react';

export default function Documentation() {
  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            Documentation
          </h1>
          <p className="text-muted-foreground mt-1">
            Learn about the LeptoWatch Early Warning System
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-none lg:flex">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="methodology">Methodology</TabsTrigger>
            <TabsTrigger value="data">Data Sources</TabsTrigger>
            <TabsTrigger value="stakeholders">Stakeholders</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Problem Definition
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <p className="text-muted-foreground">
                  Leptospirosis is a bacterial disease that spreads through contact with water contaminated 
                  by animal urine, particularly during floods. The Philippines experiences frequent outbreaks, 
                  especially during the rainy season (June-November), making it a significant public health concern.
                </p>
                
                <h4 className="font-semibold mt-6 mb-3">Key Challenges:</h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning mt-1 shrink-0" />
                    High incidence during monsoon season and typhoons
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning mt-1 shrink-0" />
                    Delayed diagnosis due to flu-like symptoms
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning mt-1 shrink-0" />
                    Limited resources for preventive measures in all barangays
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning mt-1 shrink-0" />
                    Need for early warning to enable proactive response
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Why Cagayan de Oro City?
                </CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <p className="text-muted-foreground">
                  Cagayan de Oro City is particularly vulnerable to leptospirosis outbreaks due to several factors:
                </p>
                
                <div className="grid gap-4 md:grid-cols-2 mt-4">
                  <div className="rounded-lg bg-muted p-4">
                    <h5 className="font-semibold mb-2">Geographic Factors</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Located along Cagayan de Oro River</li>
                      <li>• Prone to flooding during heavy rainfall</li>
                      <li>• Tropical climate with high humidity</li>
                      <li>• Urban-rural mix with varying sanitation</li>
                    </ul>
                  </div>
                  <div className="rounded-lg bg-muted p-4">
                    <h5 className="font-semibold mb-2">Socioeconomic Factors</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Growing urban population (700,000+)</li>
                      <li>• Informal settlements in flood-prone areas</li>
                      <li>• Agricultural activities exposing workers</li>
                      <li>• Limited healthcare access in some barangays</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
                  <h5 className="font-semibold text-primary mb-2">Historical Context</h5>
                  <p className="text-sm text-muted-foreground">
                    The city has experienced significant leptospirosis outbreaks following major flood events, 
                    including Typhoon Sendong (Washi) in 2011 and subsequent tropical storms. These events 
                    highlighted the need for an early warning system to protect vulnerable communities.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-primary" />
                  System Objectives
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    { title: 'Early Detection', desc: 'Predict outbreaks 1-2 weeks in advance' },
                    { title: 'Resource Allocation', desc: 'Prioritize high-risk barangays for intervention' },
                    { title: 'Public Awareness', desc: 'Enable timely health advisories to communities' },
                    { title: 'Data-Driven Decisions', desc: 'Support evidence-based public health policy' },
                  ].map((obj, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-lg bg-muted p-4">
                      <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                      <div>
                        <h5 className="font-semibold">{obj.title}</h5>
                        <p className="text-sm text-muted-foreground">{obj.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Methodology Tab */}
          <TabsContent value="methodology" className="space-y-6">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  Machine Learning Methodology
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-3">Task Type: Binary Classification</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg bg-success-light p-4">
                      <p className="font-semibold text-success">Class 0: Low Risk</p>
                      <p className="text-sm text-muted-foreground">No significant outbreak expected</p>
                    </div>
                    <div className="rounded-lg bg-danger-light p-4">
                      <p className="font-semibold text-danger">Class 1: High Risk</p>
                      <p className="text-sm text-muted-foreground">Outbreak likely (≥3 cases/week)</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Primary Algorithm: Logistic Regression</h4>
                  <p className="text-muted-foreground mb-4">
                    Logistic regression was chosen as the primary model due to its interpretability, 
                    computational efficiency, and reliability for binary classification tasks.
                  </p>
                  
                  <div className="rounded-lg bg-muted p-4">
                    <h5 className="font-medium mb-2">Mathematical Foundation</h5>
                    <p className="text-sm text-muted-foreground font-mono">
                      P(outbreak) = 1 / (1 + e^(-z))
                    </p>
                    <p className="text-sm text-muted-foreground font-mono mt-1">
                      where z = β₀ + β₁(rainfall) + β₂(humidity) + β₃(temp) + β₄(cases) + β₅(flood)
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Alternative Models</h4>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border border-border p-4">
                      <h5 className="font-medium">Random Forest</h5>
                      <p className="text-sm text-muted-foreground mt-1">
                        Ensemble method using multiple decision trees for improved accuracy and robustness.
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-4">
                      <h5 className="font-medium">Decision Tree</h5>
                      <p className="text-sm text-muted-foreground mt-1">
                        Simple, interpretable model that creates decision rules based on feature thresholds.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Input Features (5 Key Predictors)</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 font-semibold">Feature</th>
                          <th className="text-left py-2 font-semibold">Unit</th>
                          <th className="text-left py-2 font-semibold">Rationale</th>
                        </tr>
                      </thead>
                      <tbody className="text-muted-foreground">
                        <tr className="border-b border-border">
                          <td className="py-2">Rainfall</td>
                          <td className="py-2">mm</td>
                          <td className="py-2">High rainfall creates flooding conditions</td>
                        </tr>
                        <tr className="border-b border-border">
                          <td className="py-2">Humidity</td>
                          <td className="py-2">%</td>
                          <td className="py-2">Bacteria survive longer in humid conditions</td>
                        </tr>
                        <tr className="border-b border-border">
                          <td className="py-2">Temperature</td>
                          <td className="py-2">°C</td>
                          <td className="py-2">Affects bacterial growth rate</td>
                        </tr>
                        <tr className="border-b border-border">
                          <td className="py-2">Previous Cases</td>
                          <td className="py-2">count</td>
                          <td className="py-2">Indicates ongoing transmission</td>
                        </tr>
                        <tr>
                          <td className="py-2">Flood Event</td>
                          <td className="py-2">Yes/No</td>
                          <td className="py-2">Direct exposure to contaminated water</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Evaluation Metrics</h4>
                  <div className="grid gap-4 md:grid-cols-4">
                    {[
                      { name: 'Accuracy', desc: 'Overall correctness' },
                      { name: 'Precision', desc: 'True positives / predicted positives' },
                      { name: 'Recall', desc: 'True positives / actual positives' },
                      { name: 'F1 Score', desc: 'Harmonic mean of precision & recall' },
                    ].map((metric, i) => (
                      <div key={i} className="rounded-lg bg-muted p-3 text-center">
                        <p className="font-semibold">{metric.name}</p>
                        <p className="text-xs text-muted-foreground">{metric.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Sources Tab */}
          <TabsContent value="data" className="space-y-6">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Dataset Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg bg-primary/10 p-4 text-center">
                    <p className="text-3xl font-bold text-primary">80</p>
                    <p className="text-sm text-muted-foreground">Barangays</p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-4 text-center">
                    <p className="text-3xl font-bold text-primary">20</p>
                    <p className="text-sm text-muted-foreground">Years (2003-2022)</p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-4 text-center">
                    <p className="text-3xl font-bold text-primary">~83K</p>
                    <p className="text-sm text-muted-foreground">Weekly Records</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Data Fields</h4>
                  <div className="rounded-lg border border-border overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted">
                        <tr>
                          <th className="text-left p-3 font-semibold">Field</th>
                          <th className="text-left p-3 font-semibold">Type</th>
                          <th className="text-left p-3 font-semibold">Description</th>
                        </tr>
                      </thead>
                      <tbody className="text-muted-foreground">
                        <tr className="border-t border-border">
                          <td className="p-3">barangay</td>
                          <td className="p-3">string</td>
                          <td className="p-3">Name of the barangay</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">year</td>
                          <td className="p-3">integer</td>
                          <td className="p-3">Calendar year (2003-2022)</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">week</td>
                          <td className="p-3">integer</td>
                          <td className="p-3">Week number (1-52)</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">rainfall</td>
                          <td className="p-3">float</td>
                          <td className="p-3">Weekly rainfall in millimeters</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">humidity</td>
                          <td className="p-3">float</td>
                          <td className="p-3">Average relative humidity (%)</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">temperature</td>
                          <td className="p-3">float</td>
                          <td className="p-3">Average temperature (°C)</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">floodEvent</td>
                          <td className="p-3">boolean</td>
                          <td className="p-3">Whether flooding occurred</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">cases</td>
                          <td className="p-3">integer</td>
                          <td className="p-3">Reported cases that week</td>
                        </tr>
                        <tr className="border-t border-border">
                          <td className="p-3">outbreak</td>
                          <td className="p-3">binary</td>
                          <td className="p-3">1 if cases ≥ 3, else 0</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Stakeholders Tab */}
          <TabsContent value="stakeholders" className="space-y-6">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Intended Stakeholders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-xl border border-border p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <Target className="h-6 w-6 text-primary" />
                      </div>
                      <h4 className="font-semibold">Department of Health (DOH)</h4>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>• National disease surveillance and response</li>
                      <li>• Policy development for leptospirosis prevention</li>
                      <li>• Resource allocation for outbreak response</li>
                      <li>• Public health advisories and campaigns</li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <MapPin className="h-6 w-6 text-primary" />
                      </div>
                      <h4 className="font-semibold">City Health Office (CHO)</h4>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>• Local disease monitoring and reporting</li>
                      <li>• Barangay-level intervention planning</li>
                      <li>• Community health education programs</li>
                      <li>• Coordination with barangay health workers</li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <AlertTriangle className="h-6 w-6 text-primary" />
                      </div>
                      <h4 className="font-semibold">Hospitals & Clinics</h4>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>• Preparedness for potential case surges</li>
                      <li>• Early diagnosis and treatment protocols</li>
                      <li>• Stock management for antibiotics</li>
                      <li>• Staff training for outbreak response</li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-border p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <h4 className="font-semibold">Researchers & Academia</h4>
                    </div>
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li>• Disease modeling and prediction research</li>
                      <li>• Climate-health relationship studies</li>
                      <li>• Evaluation of intervention effectiveness</li>
                      <li>• Development of improved prediction models</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
