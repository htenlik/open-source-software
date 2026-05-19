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
import { Separator } from "./ui/separator";
import { CheckCircle2, Layers, Target, Weight } from "lucide-react";

interface ModelDetailsDialogProps {
  model: QualityModel | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (modelId: string) => void;
  isSelected?: boolean;
}

export function ModelDetailsDialog({
  model,
  isOpen,
  onClose,
  onSelect,
  isSelected,
}: ModelDetailsDialogProps) {
  if (!model) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh]">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl flex items-center gap-3">
                {model.name}
                <Badge variant="outline">v{model.version}</Badge>
                {isSelected && (
                  <Badge className="bg-[#556b2f] hover:bg-[#6b8535]">
                    <CheckCircle2 className="size-3 mr-1" />
                    Selected
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription className="mt-2">
                {model.description}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(85vh-180px)]">
          <div className="space-y-6 pr-4">
            {/* Overview */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#e6e2d3] p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Layers className="size-4 text-[#556b2f]" />
                  <span className="text-sm text-muted-foreground">Characteristics</span>
                </div>
                <p className="text-2xl">{model.characteristics?.length || 0}</p>
              </div>
              <div className="bg-[#e6e2d3] p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="size-4 text-[#556b2f]" />
                  <span className="text-sm text-muted-foreground">Total Measures</span>
                </div>
                <p className="text-2xl">{model.totalMeasures || 0}</p>
              </div>
            </div>

            <Separator />

            {/* Characteristics Detail */}
            <div>
              <h3 className="mb-4 flex items-center gap-2">
                <Layers className="size-5 text-[#556b2f]" />
                Quality Characteristics
              </h3>
              <div className="space-y-4">
                {model.characteristics?.map((characteristic) => (
                  <div
                    key={characteristic.id}
                    className="border rounded-lg p-4 bg-white"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="flex items-center gap-2">
                          {characteristic.name}
                          <Badge variant="secondary" className="text-xs">
                            {characteristic.measures?.length || 0} measures
                          </Badge>
                        </h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {characteristic.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground ml-4">
                        <Weight className="size-3" />
                        <span>{(characteristic.weight * 100).toFixed(0)}%</span>
                      </div>
                    </div>

                    {/* Measures */}
                    <div className="mt-3 space-y-2">
                      {characteristic.measures?.map((measure) => (
                        <div
                          key={measure.id}
                          className="flex items-start justify-between text-sm bg-[#f4f1ea] p-2 rounded"
                        >
                          <div className="flex-1">
                            <span className="font-medium">{measure.name}</span>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {measure.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 ml-4 text-xs text-muted-foreground">
                            {measure.unit && (
                              <Badge variant="outline" className="text-xs">
                                {measure.unit}
                              </Badge>
                            )}
                            <span className="flex items-center gap-1">
                              <Weight className="size-3" />
                              {(measure.weight * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {onSelect && (
            <Button
              onClick={() => {
                onSelect(model.id);
                onClose();
              }}
              className="bg-[#556b2f] hover:bg-[#6b8535]"
              disabled={isSelected}
            >
              {isSelected ? "Already Selected" : "Select This Model"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}