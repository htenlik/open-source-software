import { useState } from "react";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Alert, AlertDescription } from "../ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Code2, AlertCircle, CheckCircle2, Eye } from "lucide-react";
import { QualityModel } from "../../types";
import { parseDslModel } from "../../api/modelApi";
import { useAuth } from "../../contexts/AuthContext";

interface ModelBuilderDSLProps {
  onSave: (model: QualityModel) => void;
  initialModel?: QualityModel;
  isSaving?: boolean;
}

const exampleDSL = `model OpenBRR {
  version: "1.0"
  description: "Business Readiness Rating for Open Source"
  
  characteristic Functionality (weight: 0.25) {
    description: "Measures functional completeness and correctness"
    
    measure FeatureCompleteness (weight: 0.4, unit: "%") {
      description: "Degree to which required features are implemented"
    }
    
    measure StandardsCompliance (weight: 0.3, unit: "%") {
      description: "Adherence to industry standards"
    }
  }
  
  characteristic Security (weight: 0.35) {
    description: "Measures security aspects of the software"
    
    measure VulnerabilityCount (weight: 0.4, unit: "count") {
      description: "Number of known security vulnerabilities"
    }
  }
}`;

export function ModelBuilderDSL({ onSave, initialModel, isSaving = false }: ModelBuilderDSLProps) {
  const { user } = useAuth();
  const [dslCode, setDslCode] = useState(initialModel ? generateDSLFromModel(initialModel) : exampleDSL);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [preview, setPreview] = useState<QualityModel | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const trimmedDsl = dslCode.trim();

  const handleParse = async () => {
    setError("");
    setSuccess(false);

    if (!trimmedDsl) {
      setError("Enter DSL before parsing.");
      setPreview(null);
      return;
    }
    
    try {
      setIsParsing(true);
      const parsed = await parseDslModel(trimmedDsl, user?.id);
      setPreview(parsed);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse DSL");
      setPreview(null);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSave = () => {
    if (!preview) {
      setError("Please parse the DSL first");
      return;
    }
    onSave(preview);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-[#e6e2d3] border-[#c3bfa3]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="size-5 text-[#556b2f]" />
            DSL Editor
          </CardTitle>
          <CardDescription>
            Define your quality model using the Domain-Specific Language
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea
              value={dslCode}
              onChange={(e) => {
                setDslCode(e.target.value);
                if (error) {
                  setError("");
                }
                if (success) {
                  setSuccess(false);
                }
              }}
              className="font-mono text-sm min-h-[400px] bg-white"
              placeholder="Enter DSL code..."
            />
            <p className="text-xs text-muted-foreground">
              Required: `model`, `version`, and at least one `characteristic`.
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="size-4 text-green-600" />
              <AlertDescription className="text-green-800">
                DSL parsed successfully! Review the preview below.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button
              onClick={() => void handleParse()}
              className="bg-[#556b2f] hover:bg-[#6b8535]"
              disabled={!trimmedDsl || isParsing || isSaving}
            >
              <Eye className="size-4 mr-2" />
              {isParsing ? "Parsing..." : "Parse & Preview"}
            </Button>
            
            {preview && (
              <Button
                onClick={handleSave}
                variant="outline"
                disabled={isSaving || isParsing}
              >
                <CheckCircle2 className="size-4 mr-2" />
                {isSaving ? "Saving..." : "Save Model"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {preview && (
        <Card>
          <CardHeader>
            <CardTitle>Model Preview</CardTitle>
            <CardDescription>
              Review your model before saving
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-medium">{preview.name}</h3>
              <p className="text-sm text-muted-foreground">{preview.description}</p>
              <p className="text-xs text-muted-foreground mt-1">Version: {preview.version}</p>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium">Characteristics ({preview.characteristics?.length || 0})</h4>
              {preview.characteristics?.map((characteristic) => (
                <div key={characteristic.id} className="border rounded-lg p-3 bg-[#f4f1ea]">
                  <div className="flex items-center justify-between">
                    <h5 className="font-medium">{characteristic.name}</h5>
                    <span className="text-xs text-muted-foreground">
                      Weight: {(((characteristic.weight ?? 1) as number) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{characteristic.description}</p>
                  <div className="mt-2 space-y-1">
                    {(characteristic.subCharacteristics ?? []).map((measure) => (
                      <div key={measure.id} className="text-sm pl-3 border-l-2 border-[#c3bfa3]">
                        <span className="font-medium">{measure.name}</span>
                        <span className="text-muted-foreground ml-2">
                          ({(((measure.weight ?? 1) as number) * 100).toFixed(0)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function generateDSLFromModel(model: QualityModel): string {
  let dsl = `model ${model.name} {\n`;
  dsl += `  version: "${model.version}"\n`;
  dsl += `  description: "${model.description}"\n\n`;
  
  model.characteristics?.forEach(characteristic => {
    dsl += `  characteristic ${characteristic.name.replace(/\s+/g, '')} (weight: ${characteristic.weight}) {\n`;
    dsl += `    description: "${characteristic.description}"\n\n`;
    
    characteristic.subCharacteristics?.forEach(subCharacteristic => {
      dsl += `    measure ${subCharacteristic.name.replace(/\s+/g, '')} (weight: ${subCharacteristic.weight}) {\n`;
      dsl += `      description: "${subCharacteristic.description}"\n`;
      dsl += `    }\n`;
    });
    
    dsl += `  }\n`;
  });
  
  dsl += `}`;
  return dsl;
}
