import { useState } from "react";
import { QualityModel } from "../types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Input } from "./ui/input";
import { Search, CheckCircle2, Layers, Target } from "lucide-react";

interface ModelLibraryDialogProps {
  models: QualityModel[];
  isOpen: boolean;
  onClose: () => void;
  onSelect: (modelId: string) => void;
  selectedModelId: string | null;
  onViewDetails: (model: QualityModel) => void;
}

export function ModelLibraryDialog({
  models,
  isOpen,
  onClose,
  onSelect,
  selectedModelId,
  onViewDetails,
}: ModelLibraryDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredModels = models.filter(
    (model) =>
      model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.characteristics?.some((char) =>
        char.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  const handleSelect = (modelId: string) => {
    onSelect(modelId);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Model Library</DialogTitle>
          <DialogDescription>
            Browse and select from {models.length} available evaluation models
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search models, categories, or descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <ScrollArea className="max-h-[calc(85vh-220px)]">
          <div className="space-y-3 pr-4">
            {filteredModels.map((model) => {
              const isSelected = selectedModelId === model.id;
              return (
                <div
                  key={model.id}
                  className={`border rounded-lg p-4 bg-white transition-all ${
                    isSelected ? "ring-2 ring-[#556b2f]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg">{model.name}</h3>
                        <Badge variant="outline" className="text-xs">
                          v{model.version}
                        </Badge>
                        {isSelected && (
                          <Badge className="bg-[#556b2f] hover:bg-[#6b8535] text-xs">
                            <CheckCircle2 className="size-3 mr-1" />
                            Selected
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {model.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 mb-3 text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Layers className="size-4 text-[#556b2f]" />
                      <span>
                        {model.characteristics?.length || 0} characteristics
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Target className="size-4 text-[#556b2f]" />
                      <span>{model.totalMeasures || 0} measures</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {model.characteristics?.map((characteristic) => (
                      <Badge
                        key={characteristic.id}
                        variant="secondary"
                        className="text-xs bg-[#e6e2d3] text-[#556b2f]"
                      >
                        {characteristic.name}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewDetails(model)}
                    >
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleSelect(model.id)}
                      className="bg-[#556b2f] hover:bg-[#6b8535]"
                      disabled={isSelected}
                    >
                      {isSelected ? "Selected" : "Select Model"}
                    </Button>
                  </div>
                </div>
              );
            })}

            {filteredModels.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p>No models found matching "{searchQuery}"</p>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}