import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { QualityModel } from "../types";
import { Search, Info, Layers, Target, Star, Code2 } from "lucide-react";

interface ModelLibraryViewProps {
  models: QualityModel[];
  onViewDetails: (model: QualityModel) => void;
  onSelectForEvaluation: (modelId: string) => void;
}

export function ModelLibraryView({ models, onViewDetails, onSelectForEvaluation }: ModelLibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "system" | "custom">("all");

  const systemModels = models.filter((m) => !m.isCustom);
  const customModels = models.filter((m) => m.isCustom);
  const featuredModels = models.filter((m) => m.featured);

  const getFilteredModels = () => {
    let filtered = models;
    if (activeTab === "system") filtered = systemModels;
    if (activeTab === "custom") filtered = customModels;
    
    if (searchQuery) {
      filtered = filtered.filter(
        (m) =>
          m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered;
  };

  const filteredModels = getFilteredModels();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Model Library</h2>
        <p className="text-muted-foreground">
          Browse and explore all quality evaluation models available in your workspace
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search models by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList>
          <TabsTrigger value="all">
            All Models ({models.length})
          </TabsTrigger>
          <TabsTrigger value="system">
            System Models ({systemModels.length})
          </TabsTrigger>
          <TabsTrigger value="custom">
            Custom Models ({customModels.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-6 mt-6">
          {/* Featured Models Section */}
          {activeTab === "all" && featuredModels.length > 0 && !searchQuery && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Star className="size-5 text-[#8a9a5b] fill-[#8a9a5b]" />
                <h3 className="text-lg">Featured Models</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {featuredModels.map((model) => (
                  <ModelLibraryCard
                    key={model.id}
                    model={model}
                    onViewDetails={onViewDetails}
                    onSelectForEvaluation={onSelectForEvaluation}
                  />
                ))}
              </div>
              <div className="my-6 border-t" />
            </div>
          )}

          {/* All Models Grid */}
          <div>
            {activeTab === "all" && !searchQuery && (
              <h3 className="text-lg mb-4">All Models</h3>
            )}
            
            {filteredModels.length === 0 ? (
              <Card className="border-dashed border-2 border-[#c3bfa3] bg-[#e6e2d3]">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Search className="size-12 text-[#556b2f] mb-4" />
                  <h3 className="text-lg mb-2">No models found</h3>
                  <p className="text-sm text-muted-foreground text-center max-w-md">
                    {searchQuery
                      ? "Try adjusting your search query"
                      : activeTab === "custom"
                      ? "You haven't created any custom models yet"
                      : "No models available"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredModels.map((model) => (
                  <ModelLibraryCard
                    key={model.id}
                    model={model}
                    onViewDetails={onViewDetails}
                    onSelectForEvaluation={onSelectForEvaluation}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ModelLibraryCard({
  model,
  onViewDetails,
  onSelectForEvaluation,
}: {
  model: QualityModel;
  onViewDetails: (model: QualityModel) => void;
  onSelectForEvaluation: (modelId: string) => void;
}) {
  return (
    <Card className="hover:shadow-lg transition-all">
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            {model.name}
            {model.featured && (
              <Star className="size-4 text-[#8a9a5b] fill-[#8a9a5b]" />
            )}
          </CardTitle>
          {model.isCustom ? (
            <Badge className="bg-[#8a9a5b] hover:bg-[#556b2f]">Custom</Badge>
          ) : (
            <Badge variant="outline">System</Badge>
          )}
        </div>
        <CardDescription className="line-clamp-2">{model.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Layers className="size-4 text-[#556b2f]" />
            <span>{model.characteristics?.length || 0} characteristics</span>
          </div>
          <div className="flex items-center gap-1">
            <Target className="size-4 text-[#556b2f]" />
            <span>{model.totalMeasures || 0} measures</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {model.characteristics?.slice(0, 3).map((characteristic) => (
            <Badge
              key={characteristic.id}
              variant="secondary"
              className="text-xs bg-[#e6e2d3] text-[#556b2f]"
            >
              {characteristic.name}
            </Badge>
          ))}
          {model.characteristics && model.characteristics.length > 3 && (
            <Badge variant="secondary" className="text-xs bg-[#e6e2d3] text-[#556b2f]">
              +{model.characteristics.length - 3} more
            </Badge>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(model)}
            className="flex-1"
          >
            <Info className="size-4 mr-1" />
            Details
          </Button>
          <Button
            size="sm"
            onClick={() => onSelectForEvaluation(model.id)}
            className="flex-1 bg-[#556b2f] hover:bg-[#6b8535]"
          >
            Use Model
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}