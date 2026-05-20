import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AuthScreen } from "./components/auth/AuthScreen";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppNavigation, AppView } from "./components/AppNavigation";
import { ModelCard } from "./components/ModelCard";
import { ModelDetailsDialog } from "./components/ModelDetailsDialog";
import { ModelLibraryDialog } from "./components/ModelLibraryDialog";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { Alert, AlertDescription } from "./components/ui/alert";
import { Progress } from "./components/ui/progress";
import { Badge } from "./components/ui/badge";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner@2.0.3";
import { createFullModel, deleteModel, getFullModel, getMyModels, updateFullModel } from "./api/modelApi";
import { mockModels } from "./data/mockModels";
import { mockResults, mockProjects as sampleProjects } from "./data/mockResults";
import { OSSProject, AssessmentResult, QualityModel } from "./types";
import { FileCode2, BarChart3, Sparkles, ArrowRight, Info, Library, Star, CheckCircle2 } from "lucide-react";

type Step = "model" | "projects" | "results";

const ModelLibraryView = lazy(() =>
  import("./components/ModelLibraryView").then((module) => ({ default: module.ModelLibraryView }))
);
const ModelBuilder = lazy(() =>
  import("./components/model-builder/ModelBuilder").then((module) => ({ default: module.ModelBuilder }))
);
const MyModels = lazy(() =>
  import("./components/MyModels").then((module) => ({ default: module.MyModels }))
);
const ImportExportView = lazy(() =>
  import("./components/ImportExportView").then((module) => ({ default: module.ImportExportView }))
);
const DocumentationView = lazy(() =>
  import("./components/DocumentationView").then((module) => ({ default: module.DocumentationView }))
);
const OSSInput = lazy(() =>
  import("./components/OSSInput").then((module) => ({ default: module.OSSInput }))
);
const ResultsDashboard = lazy(() =>
  import("./components/ResultsDashboard").then((module) => ({ default: module.ResultsDashboard }))
);

function ViewLoadingFallback() {
  return (
    <Card className="border-dashed border-2 border-[#c3bfa3] bg-[#e6e2d3]">
      <CardContent className="py-12 text-center text-muted-foreground">
        Loading view...
      </CardContent>
    </Card>
  );
}

function AppContent() {
  const { user, login, register, isAuthenticated } = useAuth();
  
  // App state
  const [currentView, setCurrentView] = useState<AppView>("evaluate");
  const [currentStep, setCurrentStep] = useState<Step>("model");
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [selectedProjects, setSelectedProjects] = useState<OSSProject[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [results, setResults] = useState<AssessmentResult[]>([]);
  const [detailsDialogModel, setDetailsDialogModel] = useState<QualityModel | null>(null);
  const [isLoadingModelDetails, setIsLoadingModelDetails] = useState(false);
  const [isLibraryDialogOpen, setIsLibraryDialogOpen] = useState(false);
  
  // Custom models state
  const [customModels, setCustomModels] = useState<QualityModel[]>([]);
  const [editingModel, setEditingModel] = useState<QualityModel | null>(null);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isSavingModel, setIsSavingModel] = useState(false);
  const [deletingModelId, setDeletingModelId] = useState<string | null>(null);

  // Combine system and custom models
  const allModels = [...mockModels, ...customModels];
  const selectedModel = allModels.find((m) => m.id === selectedModelId);
  const featuredModels = mockModels.filter((m) => m.featured);

  const loadCustomModels = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setCustomModels([]);
      return;
    }

    setIsLoadingModels(true);
    try {
      setCustomModels(await getMyModels(user.id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load custom models");
    } finally {
      setIsLoadingModels(false);
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    void loadCustomModels();
  }, [loadCustomModels]);

  // Model handlers
  const handleSelectModel = (modelId: string) => {
    setSelectedModelId(modelId);
  };

  const handleViewDetails = async (model: QualityModel) => {
    if (!model.isCustom) {
      setDetailsDialogModel(model);
      return;
    }

    try {
      setIsLoadingModelDetails(true);
      setDetailsDialogModel(model);
      setDetailsDialogModel(await getFullModel(model.id ?? model.quality_model_id));
    } catch (error) {
      setDetailsDialogModel(null);
      toast.error(error instanceof Error ? error.message : "Could not load model details");
    } finally {
      setIsLoadingModelDetails(false);
    }
  };

  const handleSaveModel = async (model: QualityModel) => {
    if (!user?.id) {
      toast.error("Please log in before saving a model");
      return;
    }

    try {
      setIsSavingModel(true);
      if (editingModel) {
        await updateFullModel(model, user.id);
        toast.success("Model updated successfully!");
        setEditingModel(null);
      } else {
        await createFullModel(model, user.id);
        toast.success("Model created successfully!");
      }
      await loadCustomModels();
      setCurrentView("my-models");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save model");
    } finally {
      setIsSavingModel(false);
    }
  };

  const handleEditModel = (model: QualityModel) => {
    setEditingModel(model);
    setCurrentView("create-model");
  };

  const handleDeleteModel = async (modelId: string) => {
    try {
      setDeletingModelId(modelId);
      await deleteModel(modelId);
      setCustomModels((previousModels) =>
        previousModels.filter((m) => (m.id ?? m.quality_model_id) !== modelId)
      );
      if (selectedModelId === modelId) {
        setSelectedModelId(null);
      }
      toast.success("Model deleted successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete model");
    } finally {
      setDeletingModelId(null);
    }
  };

  const handleCreateNew = () => {
    setEditingModel(null);
    setCurrentView("create-model");
  };

  const handleImportModel = (model: QualityModel) => {
    setCustomModels([...customModels, model]);
  };

  const handleSelectForEvaluation = (modelId: string) => {
    setSelectedModelId(modelId);
    setCurrentView("evaluate");
    setCurrentStep("projects");
  };

  // Project handlers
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

    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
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

  return (
    <ProtectedRoute
      isAuthenticated={isAuthenticated}
      fallback={<AuthScreen onLogin={login} onRegister={register} />}
    >
    <div className="flex h-screen overflow-hidden bg-[#f4f1ea]">
      <Toaster />
      
      {/* Navigation Sidebar */}
      <AppNavigation currentView={currentView} onViewChange={setCurrentView} />

      {/* Dialogs */}
      <ModelDetailsDialog
        model={detailsDialogModel}
        isOpen={detailsDialogModel !== null}
        onClose={() => setDetailsDialogModel(null)}
        onSelect={handleSelectModel}
        isSelected={detailsDialogModel?.id === selectedModelId}
        isLoading={isLoadingModelDetails}
      />

      <ModelLibraryDialog
        models={allModels}
        isOpen={isLibraryDialogOpen}
        onClose={() => setIsLibraryDialogOpen(false)}
        onSelect={handleSelectModel}
        selectedModelId={selectedModelId}
        onViewDetails={handleViewDetails}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="border-b bg-white/70 backdrop-blur-md shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#556b2f] rounded-xl shadow-lg">
                  <BarChart3 className="size-7 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl text-[#2e352a]">
                    {currentView === "evaluate" && "OSS Quality Assessment"}
                    {currentView === "model-library" && "Model Library"}
                    {currentView === "create-model" && (editingModel ? "Edit Model" : "Create Model")}
                    {currentView === "my-models" && "My Models"}
                    {currentView === "import-export" && "Import & Export"}
                    {currentView === "documentation" && "Documentation"}
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    {currentView === "evaluate" && "Industry-standard evaluation framework"}
                    {currentView === "model-library" && "Browse all quality models"}
                    {currentView === "create-model" && "Define custom quality models"}
                    {currentView === "my-models" && "Manage your custom models"}
                    {currentView === "import-export" && "Share and import models"}
                    {currentView === "documentation" && "Guides and tutorials"}
                  </p>
                </div>
              </div>

              {/* Step Indicator - Only show for evaluate view */}
              {currentView === "evaluate" && (
                <div className="flex items-center gap-6">
                  <div className={`flex items-center gap-2 ${currentStep === "model" ? "" : "opacity-50"}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      selectedModelId ? "bg-[#8a9a5b]" : "bg-[#556b2f]"
                    } text-white shadow-md`}>
                      {selectedModelId ? "✓" : "1"}
                    </div>
                    <span className="text-sm">Model</span>
                  </div>

                  <div className="h-px w-12 bg-[#c3bfa3]" />

                  <div className={`flex items-center gap-2 ${currentStep === "projects" ? "" : "opacity-50"}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      selectedProjects.length > 0 ? "bg-[#8a9a5b]" : "bg-[#556b2f]"
                    } text-white shadow-md`}>
                      {selectedProjects.length > 0 ? "✓" : "2"}
                    </div>
                    <span className="text-sm">Projects</span>
                  </div>

                  <div className="h-px w-12 bg-[#c3bfa3]" />

                  <div className={`flex items-center gap-2 ${currentStep === "results" ? "" : "opacity-50"}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      results.length > 0 ? "bg-[#8a9a5b]" : "bg-[#556b2f]"
                    } text-white shadow-md`}>
                      {results.length > 0 ? "✓" : "3"}
                    </div>
                    <span className="text-sm">Results</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="px-8 py-8">
            {/* Evaluate View */}
            {currentView === "evaluate" && (
              <>
                {currentStep === "model" && (
                  <div className="space-y-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <Star className="size-6 text-[#556b2f]" />
                          <h2 className="text-2xl">Select Evaluation Model</h2>
                        </div>
                        <p className="text-muted-foreground">
                          Choose from our most popular models or browse the complete library
                        </p>
                      </div>
                      
                      <Button
                        variant="outline"
                        onClick={() => setIsLibraryDialogOpen(true)}
                        className="border-[#556b2f] text-[#556b2f] hover:bg-[#556b2f] hover:text-white"
                      >
                        <Library className="size-4 mr-2" />
                        Browse All Models
                      </Button>
                    </div>

                    {selectedModel && (
                      <Alert className="bg-[#e6e2d3] border-[#c3bfa3]">
                        <Info className="size-4 text-[#556b2f]" />
                        <AlertDescription>
                          <span className="font-medium">{selectedModel.name}</span> selected with{" "}
                          {selectedModel.characteristics?.length || 0} characteristics and {selectedModel.totalMeasures || 0} measures.
                          {selectedModel.isCustom ? " (Custom Model)" : " Imported from MetaEdit+ model definitions."}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* Featured Models */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Star className="size-5 text-[#8a9a5b] fill-[#8a9a5b]" />
                        <h3 className="text-lg">Featured Models</h3>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                        {featuredModels.map((model) => (
                          <ModelCard
                            key={model.id}
                            model={model}
                            isSelected={selectedModelId === model.id}
                            onSelect={handleSelectModel}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button
                        size="lg"
                        disabled={!canProceedToProjects}
                        onClick={() => setCurrentStep("projects")}
                        className="bg-[#556b2f] hover:bg-[#6b8535] shadow-lg"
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
                        <h2 className="text-2xl mb-2">Add OSS Projects</h2>
                        <p className="text-muted-foreground">
                          Add at least 2 projects to compare using{" "}
                          <span className="font-medium text-[#556b2f]">{selectedModel?.name}</span>
                        </p>
                      </div>
                      <Button variant="outline" onClick={() => setCurrentStep("model")}>
                        Change Model
                      </Button>
                    </div>

                    {selectedProjects.length === 0 && (
                      <Card className="border-dashed border-2 border-[#c3bfa3] bg-[#e6e2d3]">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-3">
                            <Sparkles className="size-5 text-[#556b2f] mt-0.5" />
                            <div className="flex-1">
                              <h3 className="font-medium mb-1">Quick Start with Samples</h3>
                              <p className="text-sm text-muted-foreground mb-3">
                                Load sample projects (React, Vue.js, Angular) to see the tool in action
                              </p>
                              <Button
                                onClick={handleLoadSample}
                                className="bg-[#556b2f] hover:bg-[#6b8535]"
                                size="sm"
                              >
                                <Sparkles className="size-4 mr-2" />
                                Load Sample Projects
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    <Suspense fallback={<ViewLoadingFallback />}>
                      <OSSInput
                        projects={selectedProjects}
                        onAddProject={handleAddProject}
                        onRemoveProject={handleRemoveProject}
                      />
                    </Suspense>

                    <div className="flex justify-between pt-4">
                      <Button variant="outline" onClick={() => setCurrentStep("model")}>
                        Back to Model Selection
                      </Button>
                      <Button
                        size="lg"
                        disabled={!canAnalyze}
                        onClick={handleAnalyze}
                        className="bg-[#556b2f] hover:bg-[#6b8535] shadow-lg"
                      >
                        <FileCode2 className="size-5 mr-2" />
                        Analyze Projects ({selectedProjects.length})
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === "results" && (
                  <div className="space-y-6">
                    {isAnalyzing ? (
                      <Card className="bg-[#e6e2d3]">
                        <CardContent className="p-6 space-y-4">
                          <h3 className="text-lg">Analyzing Projects...</h3>
                          <p className="text-sm text-muted-foreground">
                            Running {selectedModel?.name} evaluation on {selectedProjects.length} projects
                          </p>
                          <Progress value={analysisProgress} className="h-3" />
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
                            <h2 className="text-2xl mb-2">Assessment Results</h2>
                            <p className="text-muted-foreground">
                              Comprehensive comparison using{" "}
                              <span className="font-medium text-[#556b2f]">{selectedModel?.name}</span> model
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setCurrentStep("projects")}>
                              Add Projects
                            </Button>
                            <Button variant="outline" onClick={() => setCurrentStep("model")}>
                              Change Model
                            </Button>
                          </div>
                        </div>

                        <Suspense fallback={<ViewLoadingFallback />}>
                          <ResultsDashboard
                            results={results}
                            projects={selectedProjects}
                            modelName={selectedModel?.name || ""}
                          />
                        </Suspense>
                      </>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Model Library View */}
            {currentView === "model-library" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <ModelLibraryView
                  models={allModels}
                  onViewDetails={handleViewDetails}
                  onSelectForEvaluation={handleSelectForEvaluation}
                />
              </Suspense>
            )}

            {/* Create/Edit Model View */}
            {currentView === "create-model" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <ModelBuilder
                  onSave={handleSaveModel}
                  initialModel={editingModel || undefined}
                  mode={editingModel ? "edit" : "create"}
                  isSaving={isSavingModel}
                />
              </Suspense>
            )}

            {/* My Models View */}
            {currentView === "my-models" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <MyModels
                  models={customModels}
                  isLoading={isLoadingModels}
                  onEdit={handleEditModel}
                  onDelete={handleDeleteModel}
                  onCreateNew={handleCreateNew}
                  deletingModelId={deletingModelId}
                />
              </Suspense>
            )}

            {/* Import/Export View */}
            {currentView === "import-export" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <ImportExportView
                  models={customModels}
                  onImport={handleImportModel}
                />
              </Suspense>
            )}

            {/* Documentation View */}
            {currentView === "documentation" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <DocumentationView />
              </Suspense>
            )}
          </div>
        </main>
      </div>
    </div>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
