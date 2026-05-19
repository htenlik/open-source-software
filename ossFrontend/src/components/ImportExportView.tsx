import { useState, useRef } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { QualityModel } from "../types";
import { Upload, Download, FileJson, Copy, CheckCircle2, AlertCircle, Share2, Link2, FileText } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface ImportExportViewProps {
  models: QualityModel[];
  onImport: (model: QualityModel) => void;
}

export function ImportExportView({ models, onImport }: ImportExportViewProps) {
  const [activeTab, setActiveTab] = useState<"import" | "export">("import");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Import & Export Models</h2>
        <p className="text-muted-foreground">
          Import existing OSS quality models or export your models for sharing and collaboration
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="import">
            <Upload className="size-4 mr-2" />
            Import Models
          </TabsTrigger>
          <TabsTrigger value="export">
            <Download className="size-4 mr-2" />
            Export Models
          </TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="space-y-6 mt-6">
          <ImportSection onImport={onImport} />
        </TabsContent>

        <TabsContent value="export" className="space-y-6 mt-6">
          <ExportSection models={models} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ImportSection({ onImport }: { onImport: (model: QualityModel) => void }) {
  const [importMethod, setImportMethod] = useState<"file" | "json" | "url">("file");
  const [jsonInput, setJsonInput] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const model = JSON.parse(content) as QualityModel;
        validateAndImport(model);
      } catch (err) {
        setError("Invalid JSON file format");
      }
    };
    reader.readAsText(file);
  };

  const handleJsonImport = () => {
    setError("");
    try {
      const model = JSON.parse(jsonInput) as QualityModel;
      validateAndImport(model);
    } catch (err) {
      setError("Invalid JSON format. Please check your input.");
    }
  };

  const handleUrlImport = async () => {
    setError("");
    // Mock URL import - in production, this would fetch from the URL
    toast.info("URL import would fetch model from the provided URL");
  };

  const validateAndImport = (model: QualityModel) => {
    // Basic validation
    if (!model.name || !model.characteristics || !Array.isArray(model.characteristics)) {
      setError("Invalid model structure. Missing required fields.");
      return;
    }

    // Mark as imported and custom
    const importedModel: QualityModel = {
      ...model,
      id: `imported-${Date.now()}`,
      isCustom: true,
      createdAt: new Date(),
    };

    onImport(importedModel);
    toast.success(`Model "${model.name}" imported successfully!`);
    setJsonInput("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Import Quality Model</CardTitle>
          <CardDescription>
            Import existing OSS quality models from files, JSON, or URLs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={importMethod} onValueChange={(v) => setImportMethod(v as typeof importMethod)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="file">
                <FileJson className="size-4 mr-2" />
                File
              </TabsTrigger>
              <TabsTrigger value="json">
                <FileText className="size-4 mr-2" />
                JSON
              </TabsTrigger>
              <TabsTrigger value="url">
                <Link2 className="size-4 mr-2" />
                URL
              </TabsTrigger>
            </TabsList>

            <TabsContent value="file" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Upload JSON File</Label>
                <div className="flex gap-2">
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Select a JSON file containing the model definition
                </p>
              </div>
            </TabsContent>

            <TabsContent value="json" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Paste JSON Content</Label>
                <Textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  placeholder={`{\n  "name": "Custom Model",\n  "version": "1.0",\n  "description": "...",\n  "categories": [...]\n}`}
                  className="font-mono text-sm min-h-[300px]"
                />
              </div>
              <Button
                onClick={handleJsonImport}
                className="bg-[#556b2f] hover:bg-[#6b8535]"
                disabled={!jsonInput.trim()}
              >
                <Upload className="size-4 mr-2" />
                Import from JSON
              </Button>
            </TabsContent>

            <TabsContent value="url" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Model URL</Label>
                <Input
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/models/quality-model.json"
                />
                <p className="text-xs text-muted-foreground">
                  Enter the URL to a publicly accessible model JSON file
                </p>
              </div>
              <Button
                onClick={handleUrlImport}
                className="bg-[#556b2f] hover:bg-[#6b8535]"
                disabled={!urlInput.trim()}
              >
                <Upload className="size-4 mr-2" />
                Import from URL
              </Button>
            </TabsContent>
          </Tabs>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Import Examples */}
      <Card className="bg-[#e6e2d3] border-[#c3bfa3]">
        <CardHeader>
          <CardTitle className="text-lg">Model Sources</CardTitle>
          <CardDescription>
            You can import models from various sources
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-[#556b2f] mt-0.5" />
            <div>
              <p className="font-medium">Research Papers & Publications</p>
              <p className="text-muted-foreground text-xs">
                Import models from academic research (OpenBRR, SQO-OSS, QSOS)
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-[#556b2f] mt-0.5" />
            <div>
              <p className="font-medium">Existing Tools & Platforms</p>
              <p className="text-muted-foreground text-xs">
                Import from other quality assessment tools
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-[#556b2f] mt-0.5" />
            <div>
              <p className="font-medium">Community Repositories</p>
              <p className="text-muted-foreground text-xs">
                Import shared models from GitHub or other repositories
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ExportSection({ models }: { models: QualityModel[] }) {
  const [selectedModel, setSelectedModel] = useState<QualityModel | null>(null);
  const [exportFormat, setExportFormat] = useState<"json" | "dsl">("json");
  const [shareUrl, setShareUrl] = useState("");

  const handleExport = () => {
    if (!selectedModel) return;

    const exportData = exportFormat === "json" 
      ? JSON.stringify(selectedModel, null, 2)
      : convertToDSL(selectedModel);

    // Create download
    const blob = new Blob([exportData], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedModel.name.replace(/\s+/g, "-").toLowerCase()}.${exportFormat}`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success(`Model exported as ${exportFormat.toUpperCase()}`);
  };

  const handleCopyToClipboard = () => {
    if (!selectedModel) return;

    const exportData = exportFormat === "json"
      ? JSON.stringify(selectedModel, null, 2)
      : convertToDSL(selectedModel);

    navigator.clipboard.writeText(exportData);
    toast.success("Copied to clipboard!");
  };

  const handleGenerateShareUrl = () => {
    if (!selectedModel) return;
    // Mock share URL generation
    const mockUrl = `https://ossquality.app/models/${selectedModel.id}`;
    setShareUrl(mockUrl);
    toast.success("Share URL generated!");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Export Quality Model</CardTitle>
          <CardDescription>
            Export your models for sharing, versioning, or publication
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Model Selection */}
          <div className="space-y-2">
            <Label>Select Model to Export</Label>
            <div className="grid grid-cols-1 gap-2">
              {models.filter(m => m.isCustom).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No custom models available to export
                </p>
              ) : (
                models.filter(m => m.isCustom).map((model) => (
                  <button
                    key={model.id}
                    onClick={() => setSelectedModel(model)}
                    className={`text-left p-3 rounded-lg border-2 transition-all ${
                      selectedModel?.id === model.id
                        ? "border-[#556b2f] bg-[#e6e2d3]"
                        : "border-gray-200 hover:border-[#c3bfa3]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{model.name}</p>
                        <p className="text-xs text-muted-foreground">
                          v{model.version} • {model.characteristics?.length || 0} characteristics
                        </p>
                      </div>
                      <Badge className="bg-[#8a9a5b]">Custom</Badge>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {selectedModel && (
            <>
              {/* Export Format */}
              <div className="space-y-2">
                <Label>Export Format</Label>
                <Tabs value={exportFormat} onValueChange={(v) => setExportFormat(v as typeof exportFormat)}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="json">JSON Format</TabsTrigger>
                    <TabsTrigger value="dsl">DSL Format</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={handleExport}
                  className="bg-[#556b2f] hover:bg-[#6b8535]"
                >
                  <Download className="size-4 mr-2" />
                  Download File
                </Button>
                <Button
                  onClick={handleCopyToClipboard}
                  variant="outline"
                >
                  <Copy className="size-4 mr-2" />
                  Copy to Clipboard
                </Button>
                <Button
                  onClick={handleGenerateShareUrl}
                  variant="outline"
                >
                  <Share2 className="size-4 mr-2" />
                  Generate Share URL
                </Button>
              </div>

              {/* Share URL */}
              {shareUrl && (
                <div className="space-y-2">
                  <Label>Share URL</Label>
                  <div className="flex gap-2">
                    <Input value={shareUrl} readOnly />
                    <Button
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl);
                        toast.success("URL copied!");
                      }}
                    >
                      <Copy className="size-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Share this URL with others to collaborate
                  </p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Export Info */}
      <Card className="bg-[#e6e2d3] border-[#c3bfa3]">
        <CardHeader>
          <CardTitle className="text-lg">Export Uses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-[#556b2f] mt-0.5" />
            <div>
              <p className="font-medium">Version Control</p>
              <p className="text-muted-foreground text-xs">
                Store models in Git repositories for versioning
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-[#556b2f] mt-0.5" />
            <div>
              <p className="font-medium">Team Collaboration</p>
              <p className="text-muted-foreground text-xs">
                Share models with team members and stakeholders
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="size-4 text-[#556b2f] mt-0.5" />
            <div>
              <p className="font-medium">Publication & Research</p>
              <p className="text-muted-foreground text-xs">
                Publish models for academic or community use
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Helper function to convert model to DSL format
function convertToDSL(model: QualityModel): string {
  let dsl = `model ${model.name.replace(/\s+/g, '')} {\n`;
  dsl += `  version: "${model.version}"\n`;
  dsl += `  description: "${model.description}"\n\n`;
  
  model.characteristics?.forEach(characteristic => {
    dsl += `  characteristic ${characteristic.name.replace(/\s+/g, '')} (weight: ${characteristic.weight}) {\n`;
    dsl += `    description: "${characteristic.description}"\n\n`;
    
    characteristic.measures?.forEach(measure => {
      dsl += `    measure ${measure.name.replace(/\s+/g, '')} (weight: ${measure.weight}, unit: "${measure.unit || 'score'}") {\n`;
      dsl += `      description: "${measure.description}"\n`;
      dsl += `    }\n\n`;
    });
    
    dsl += `  }\n\n`;
  });
  
  dsl += `}`;
  return dsl;
}