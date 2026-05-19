import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ModelBuilderDSL } from "./ModelBuilderDSL";
import { ModelBuilderVisualNew } from "./ModelBuilderVisualNew";
import { Alert, AlertDescription } from "../ui/alert";
import { Code2, Wand2, Info } from "lucide-react";
import { QualityModel } from "../../types";
import { useAuth } from "../../contexts/AuthContext";

interface ModelBuilderProps {
  onSave: (model: QualityModel) => void;
  initialModel?: QualityModel;
  mode?: "create" | "edit";
  isSaving?: boolean;
}

export function ModelBuilder({ onSave, initialModel, mode = "create", isSaving = false }: ModelBuilderProps) {
  const { user } = useAuth();
  const isExpert = user?.role === "Expert" || user?.role === "Admin";
  const [activeTab, setActiveTab] = useState<"visual" | "dsl">(isExpert ? "dsl" : "visual");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">
          {mode === "edit" ? "Edit Quality Model" : "Create Quality Model"}
        </h2>
        <p className="text-muted-foreground">
          {mode === "edit" 
            ? "Modify your quality model to update metrics, weights, or criteria"
            : "Define a custom quality model tailored to your specific evaluation needs"
          }
        </p>
      </div>

      {!isExpert && (
        <Alert className="bg-[#e6e2d3] border-[#c3bfa3]">
          <Info className="size-4 text-[#556b2f]" />
          <AlertDescription>
            You're using the visual editor. Expert users can also use the DSL editor for advanced model definitions.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Model Editor</CardTitle>
          <CardDescription>
            {isExpert 
              ? "Choose between visual editor or DSL for model definition"
              : "Use the visual form builder to create your model"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isExpert ? (
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "visual" | "dsl")}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="visual">
                  <Wand2 className="size-4 mr-2" />
                  Visual Editor
                </TabsTrigger>
                <TabsTrigger value="dsl">
                  <Code2 className="size-4 mr-2" />
                  DSL Editor
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="visual">
                <ModelBuilderVisualNew onSave={onSave} initialModel={initialModel} isSaving={isSaving} />
              </TabsContent>
              
              <TabsContent value="dsl">
                <ModelBuilderDSL onSave={onSave} initialModel={initialModel} isSaving={isSaving} />
              </TabsContent>
            </Tabs>
          ) : (
            <ModelBuilderVisualNew onSave={onSave} initialModel={initialModel} isSaving={isSaving} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
