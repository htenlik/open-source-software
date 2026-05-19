import { AssessmentResult, OSSProject } from "../types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LineChart, Line } from "recharts";
import { Badge } from "./ui/badge";
import { Trophy, TrendingUp } from "lucide-react";

interface ResultsDashboardProps {
  results: AssessmentResult[];
  projects: OSSProject[];
  modelName: string;
}

export function ResultsDashboard({ results, projects, modelName }: ResultsDashboardProps) {
  // Prepare data for overall score comparison
  const overallScoreData = results.map((result) => {
    const project = projects.find((p) => p.id === result.projectId);
    return {
      name: project?.name || result.projectId,
      score: result.overallScore
    };
  });

  // Prepare data for category comparison
  const categoryData = results[0]?.categoryScores.map((cat) => {
    const dataPoint: any = { category: cat.categoryName };
    results.forEach((result) => {
      const project = projects.find((p) => p.id === result.projectId);
      const categoryScore = result.categoryScores.find((c) => c.categoryId === cat.categoryId);
      dataPoint[project?.name || result.projectId] = categoryScore?.score || 0;
    });
    return dataPoint;
  }) || [];

  // Prepare data for radar chart
  const radarData = results[0]?.categoryScores.map((cat, index) => {
    const dataPoint: any = { category: cat.categoryName };
    results.forEach((result) => {
      const project = projects.find((p) => p.id === result.projectId);
      const categoryScore = result.categoryScores[index];
      dataPoint[project?.name || result.projectId] = categoryScore?.score || 0;
    });
    return dataPoint;
  }) || [];

  // Find winner
  const winner = results.reduce((max, result) => 
    result.overallScore > max.overallScore ? result : max
  , results[0]);
  const winnerProject = projects.find((p) => p.id === winner?.projectId);

  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444"];

  return (
    <div className="space-y-6">
      {/* Winner Card */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="size-6 text-yellow-500" />
            <CardTitle>Best Overall Score</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{winnerProject?.name}</span>
                <Badge>Winner</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Using {modelName} evaluation model
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl">{winner?.overallScore.toFixed(1)}</div>
              <div className="text-sm text-muted-foreground">Overall Score</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="radar">Radar View</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Overall Score Comparison</CardTitle>
              <CardDescription>
                Compare the overall quality scores across selected projects
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={overallScoreData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.map((result, index) => {
              const project = projects.find((p) => p.id === result.projectId);
              return (
                <Card key={result.projectId}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {project?.name}
                      {index === 0 && <Trophy className="size-5 text-yellow-500" />}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl mb-4">{result.overallScore.toFixed(1)}</div>
                    <div className="space-y-2">
                      {result.categoryScores.map((cat) => (
                        <div key={cat.categoryId} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{cat.categoryName}</span>
                          <span>{cat.score.toFixed(1)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>Category Scores Comparison</CardTitle>
              <CardDescription>
                Detailed comparison across different quality categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  {projects.map((project, index) => (
                    <Bar 
                      key={project.id} 
                      dataKey={project.name} 
                      fill={colors[index % colors.length]}
                      radius={[8, 8, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="radar">
          <Card>
            <CardHeader>
              <CardTitle>Radar Chart Comparison</CardTitle>
              <CardDescription>
                Multi-dimensional view of quality across categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={500}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="category" />
                  <PolarRadiusAxis domain={[0, 100]} />
                  {projects.map((project, index) => (
                    <Radar
                      key={project.id}
                      name={project.name}
                      dataKey={project.name}
                      stroke={colors[index % colors.length]}
                      fill={colors[index % colors.length]}
                      fillOpacity={0.3}
                    />
                  ))}
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Metrics Comparison</CardTitle>
              <CardDescription>
                Side-by-side comparison of individual metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Category</th>
                      <th className="text-left p-3">Metric</th>
                      {projects.map((project) => (
                        <th key={project.id} className="text-right p-3">
                          {project.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results[0]?.metricValues.map((metric, index) => {
                      // Find category name
                      const category = results[0].categoryScores.find(
                        (cat) => cat.categoryId === metric.categoryId
                      );
                      
                      return (
                        <tr key={metric.metricId} className="border-b hover:bg-muted/50">
                          <td className="p-3 text-sm text-muted-foreground">
                            {category?.categoryName}
                          </td>
                          <td className="p-3">{metric.metricName}</td>
                          {results.map((result) => {
                            const metricValue = result.metricValues.find(
                              (m) => m.metricId === metric.metricId
                            );
                            const isHighest = results.every((r) => {
                              const v = r.metricValues.find((m) => m.metricId === metric.metricId);
                              return !v || (metricValue?.value || 0) >= v.value;
                            });
                            
                            return (
                              <td key={result.projectId} className="p-3 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <span className={isHighest ? "" : "text-muted-foreground"}>
                                    {metricValue?.value.toFixed(1)}
                                  </span>
                                  {isHighest && <TrendingUp className="size-4 text-green-500" />}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
