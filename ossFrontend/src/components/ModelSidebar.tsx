import { QualityModel } from "../types";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { ChevronRight, Check, Library, Info } from "lucide-react";

interface ModelSidebarProps {
  models: QualityModel[];
  selectedModelId: string | null;
  onViewDetails: (model: QualityModel) => void;
}

export function ModelSidebar({ models, selectedModelId, onViewDetails }: ModelSidebarProps) {
  return (
    <div className="w-80 border-r bg-[#ece9df] flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b bg-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-[#556b2f] rounded-lg">
            <Library className="size-5 text-white" />
          </div>
          <h2 className="text-xl">Model Library</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          {models.length} evaluation models available
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {models.map((model) => {
            const isSelected = selectedModelId === model.id;
            return (
              <button
                key={model.id}
                onClick={() => onViewDetails(model)}
                className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                  isSelected
                    ? "border-[#556b2f] bg-white shadow-md"
                    : "border-transparent bg-white/60 hover:bg-white hover:shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1">
                    {isSelected && <Check className="size-4 text-[#556b2f] flex-shrink-0" />}
                    <span className={isSelected ? "font-medium" : ""}>{model.name}</span>
                    <Badge variant="outline" className="text-xs">
                      v{model.version}
                    </Badge>
                  </div>
                  <Info className={`size-4 flex-shrink-0 transition-transform ${isSelected ? "text-[#556b2f]" : "text-muted-foreground"}`} />
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {model.characteristics?.map((characteristic) => (
                    <Badge 
                      key={characteristic.id} 
                      variant="secondary" 
                      className="text-xs py-0 px-2 bg-[#e6e2d3] text-[#556b2f] hover:bg-[#d9d4c4]"
                    >
                      {characteristic.name}
                    </Badge>
                  ))}
                </div>
                <div className="text-xs text-muted-foreground">
                  {model.totalMeasures || 0} measures total
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-4 border-t bg-white/50 backdrop-blur-sm">
        <div className="text-xs text-muted-foreground">
          <p>Models imported from</p>
          <p className="mt-1">MetaEdit+ definitions</p>
        </div>
      </div>
    </div>
  );
}