import { QualityModel } from "../types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { CheckCircle2, BookOpen } from "lucide-react";

interface ModelCardProps {
  model: QualityModel;
  isSelected?: boolean;
  onSelect: (modelId: string) => void;
}

export function ModelCard({ model, isSelected, onSelect }: ModelCardProps) {
  return (
    <Card className={`cursor-pointer transition-all hover:shadow-lg ${isSelected ? 'ring-2 ring-[#556b2f]' : ''}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              {model.name}
              {isSelected && <CheckCircle2 className="size-5 text-[#556b2f]" />}
            </CardTitle>
            <CardDescription className="mt-2">{model.description}</CardDescription>
          </div>
          <Badge variant="outline">v{model.version}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <BookOpen className="size-4" />
              <span>{model.characteristics?.length || 0} Characteristics</span>
            </div>
            <div>
              <span>{model.totalMeasures || 0} Measures</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {model.characteristics?.map((characteristic) => (
              <Badge key={characteristic.id} variant="secondary">
                {characteristic.name}
              </Badge>
            ))}
          </div>

          <Button 
            className={`w-full ${isSelected ? 'bg-[#556b2f] hover:bg-[#6b8535]' : ''}`}
            variant={isSelected ? "default" : "outline"}
            onClick={() => onSelect(model.id)}
          >
            {isSelected ? "Selected" : "Select Model"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}