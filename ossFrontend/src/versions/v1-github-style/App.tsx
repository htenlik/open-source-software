import { useState } from "react";
import { ModelCard } from "../../components/ModelCard";
import { OSSInput } from "../../components/OSSInput";
import { ResultsDashboard } from "../../components/ResultsDashboard";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { Progress } from "../../components/ui/progress";
import { mockModels } from "../../data/mockModels";
import { mockResults, mockProjects as sampleProjects } from "../../data/mockResults";
import { OSSProject, AssessmentResult } from "../../types";
import { CheckCircle2, FileCode2, BarChart3, Sparkles, ArrowRight, Info } from "lucide-react";

type Step = "model" | "projects" | "results";

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step>("model");
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [selectedProjects, setSelectedProjects] = useState<OSSProject[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [results, setResults] = useState<AssessmentResult[]>([]);

  const selectedModel = mockModels.find((m) => m.id === selectedModelId);

  const handleSelectModel = (modelId: string) => {
    setSelectedModelId(modelId);
  };

  const handleAddProject = (project: OSSProject) => {
    if (!selectedProjects.find((p) => p.id === project.id)) {
      setSelectedProjects([...selectedProjects, project]);
    }
  };

  const handleRemoveProject = (projectId: string) => {
    setSelectedProjects(selectedProjects.filter((p) => p.id !== projectId));
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);

    // Simulate analysis progress
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          // Load results for selected projects
          const projectResults = mockResults.filter(
            (r) => r.modelId === selectedModelId && 
            selectedProjects.some((p) => p.id === r.projectId)
          );
          setResults(projectResults);
          setIsAnalyzing(false);
          setCurrentStep("results");
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  const handleLoadSample = () => {
    setSelectedProjects(sampleProjects);
  };

  const canProceedToProjects = selectedModelId !== null;
  const canAnalyze = selectedProjects.length >= 2;

  const getStepStatus = (step: Step) => {
    if (step === "model") return selectedModelId ? "complete" : currentStep === "model" ? "active" : "pending";
    if (step === "projects") return selectedProjects.length > 0 ? "complete" : currentStep === "projects" ? "active" : "pending";
    if (step === "results") return results.length > 0 ? "complete" : currentStep === "results" ? "active" : "pending";
    return "pending";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <BarChart3 className="size-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl">OSS Quality Assessment Tool</h1>
                <p className="text-sm text-muted-foreground">
                  Evaluate and compare open source software using industry-standard models
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="border-b bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-8">
            <div className="flex items-center gap-2">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                getStepStatus("model") === "complete" ? "bg-green-500" :
                getStepStatus("model") === "active" ? "bg-blue-500" : "bg-gray-300"
              }`}>
                {getStepStatus("model") === "complete" ? (
                  <CheckCircle2 className="size-5 text-white" />
                ) : (
                  <span className="text-white text-sm">1</span>
                )}
              </div>
              <span className={getStepStatus("model") === "active" ? "" : "text-muted-foreground"}>
                Select Model
              </span>
            </div>

            <ArrowRight className="size-5 text-muted-foreground" />

            <div className="flex items-center gap-2">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                getStepStatus("projects") === "complete" ? "bg-green-500" :
                getStepStatus("projects") === "active" ? "bg-blue-500" : "bg-gray-300"
              }`}>
                {getStepStatus("projects") === "complete" ? (
                  <CheckCircle2 className="size-5 text-white" />
                ) : (
                  <span className="text-white text-sm">2</span>
                )}
              </div>
              <span className={getStepStatus("projects") === "active" ? "" : "text-muted-foreground"}>
                Add Projects
              </span>
            </div>

            <ArrowRight className="size-5 text-muted-foreground" />

            <div className="flex items-center gap-2">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                getStepStatus("results") === "complete" ? "bg-green-500" :
                getStepStatus("results") === "active" ? "bg-blue-500" : "bg-gray-300"
              }`}>
                {getStepStatus("results") === "complete" ? (
                  <CheckCircle2 className="size-5 text-white" />
                ) : (
                  <span className="text-white text-sm">3</span>
                )}
              </div>
              <span className={getStepStatus("results") === "active" ? "" : "text-muted-foreground"}>
                View Results
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {currentStep === "model" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl mb-2">Select Quality Evaluation Model</h2>
              <p className="text-muted-foreground">
                Choose from our library of industry-standard OSS quality evaluation models
              </p>
            </div>

            <Alert>
              <Info className="size-4" />
              <AlertDescription>
                Models are imported from MetaEdit+ definitions. Each model has different categories and metrics
                for evaluating open source software quality.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockModels.map((model) => (
                <ModelCard
                  key={model.id}
                  model={model}
                  isSelected={selectedModelId === model.id}
                  onSelect={handleSelectModel}
                />
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                size="lg"
                disabled={!canProceedToProjects}
                onClick={() => setCurrentStep("projects")}
              >
                Continue to Projects
                <ArrowRight className="size-5 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {currentStep === "projects" && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-3xl mb-2">Add OSS Projects to Compare</h2>
                <p className="text-muted-foreground">
                  Add at least 2 projects to compare using {selectedModel?.name}
                </p>
              </div>
              <Button variant="outline" onClick={() => setCurrentStep("model")}>
                Change Model
              </Button>
            </div>

            {selectedProjects.length === 0 && (
              <Card className="border-dashed">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="size-5" />
                    Try Sample Projects
                  </CardTitle>
                  <CardDescription>
                    Load sample projects (React, Vue.js, Angular) to see how the tool works
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button onClick={handleLoadSample}>
                    Load Sample Projects
                  </Button>
                </CardContent>
              </Card>
            )}

            <OSSInput
              projects={selectedProjects}
              onAddProject={handleAddProject}
              onRemoveProject={handleRemoveProject}
            />

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentStep("model")}>
                Back to Model Selection
              </Button>
              <Button
                size="lg"
                disabled={!canAnalyze}
                onClick={handleAnalyze}
              >
                <FileCode2 className="size-5 mr-2" />
                Analyze Projects
              </Button>
            </div>
          </div>
        )}

        {currentStep === "results" && (
          <div className="space-y-6">
            {isAnalyzing ? (
              <Card>
                <CardHeader>
                  <CardTitle>Analyzing Projects...</CardTitle>
                  <CardDescription>
                    Running {selectedModel?.name} evaluation on {selectedProjects.length} projects
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={analysisProgress} />
                  <p className="text-sm text-muted-foreground text-center">
                    {analysisProgress < 30 && "Fetching repository data..."}
                    {analysisProgress >= 30 && analysisProgress < 60 && "Analyzing code quality..."}
                    {analysisProgress >= 60 && analysisProgress < 90 && "Calculating metrics..."}
                    {analysisProgress >= 90 && "Generating results..."}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-3xl mb-2">Assessment Results</h2>
                    <p className="text-muted-foreground">
                      Comprehensive comparison using {selectedModel?.name} model
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setCurrentStep("projects")}>
                      Add More Projects
                    </Button>
                    <Button variant="outline" onClick={() => setCurrentStep("model")}>
                      Change Model
                    </Button>
                  </div>
                </div>

                <ResultsDashboard
                  results={results}
                  projects={selectedProjects}
                  modelName={selectedModel?.name || ""}
                />
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            OSS Quality Assessment Tool - Powered by MetaEdit+ Model Definitions
          </p>
        </div>
      </footer>
    </div>
  );
}
