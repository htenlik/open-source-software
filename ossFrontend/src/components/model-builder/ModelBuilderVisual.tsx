import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { Plus, Trash2, Save, GripVertical, ChevronDown, ChevronRight, Database, Scale as ScaleIcon, Target, Settings, BookOpen, Library, Package, Info, Lightbulb } from "lucide-react";
import { QualityModel, Characteristic, Measure, SubCharacteristic, EvaluationMethod, DataSource, Scale, Threshold, Entity, InformationNeed, MeasurableConcept } from "../../types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { iso25010Characteristics, getISO25010CharacteristicNames } from "../../data/iso25010Characteristics";
import { ScrollArea } from "../ui/scroll-area";

interface ModelBuilderVisualProps {
  onSave: (model: QualityModel) => void;
  initialModel?: QualityModel;
}

export function ModelBuilderVisual({ onSave, initialModel }: ModelBuilderVisualProps) {
  const [modelName, setModelName] = useState(initialModel?.name || "");
  const [modelVersion, setModelVersion] = useState(initialModel?.version || "1.0");
  const [modelDescription, setModelDescription] = useState(initialModel?.description || "");
  const [modelAuthor, setModelAuthor] = useState(initialModel?.author || "");
  const [modelPurpose, setModelPurpose] = useState(initialModel?.purpose || "");
  const [modelScope, setModelScope] = useState(initialModel?.scope || "");
  const [characteristics, setCharacteristics] = useState<Characteristic[]>(initialModel?.characteristics || []);
  const [entities, setEntities] = useState<Entity[]>([]);
  const [informationNeeds, setInformationNeeds] = useState<InformationNeed[]>([]);
  const [measurableConcepts, setMeasurableConcepts] = useState<MeasurableConcept[]>([]);
  const [expandedMeasures, setExpandedMeasures] = useState<Set<string>>(new Set());
  const [showISO25010Dialog, setShowISO25010Dialog] = useState(false);

  const toggleMeasureAdvanced = (measureId: string) => {
    const newExpanded = new Set(expandedMeasures);
    if (newExpanded.has(measureId)) {
      newExpanded.delete(measureId);
    } else {
      newExpanded.add(measureId);
    }
    setExpandedMeasures(newExpanded);
  };

  const addCharacteristic = () => {
    const newCharacteristic: Characteristic = {
      id: `characteristic-${Date.now()}`,
      name: "",
      description: "",
      weight: 0.25,
      measures: [],
      subCharacteristics: [],
      source: "custom"
    };
    setCharacteristics([...characteristics, newCharacteristic]);
  };

  const addISO25010Characteristic = (isoCharId: string) => {
    const isoChar = iso25010Characteristics.find(c => c.id === isoCharId);
    if (isoChar) {
      // Create a deep copy with new IDs to avoid conflicts
      const newChar: Characteristic = {
        ...isoChar,
        id: `${isoChar.id}-${Date.now()}`,
        subCharacteristics: isoChar.subCharacteristics?.map(sub => ({
          ...sub,
          id: `${sub.id}-${Date.now()}`,
          measures: sub.measures.map(measure => ({
            ...measure,
            id: `${measure.id}-${Date.now()}`
          }))
        }))
      };
      setCharacteristics([...characteristics, newChar]);
      setShowISO25010Dialog(false);
    }
  };

  const updateCharacteristic = (index: number, field: keyof Characteristic, value: any) => {
    const updated = [...characteristics];
    updated[index] = { ...updated[index], [field]: value };
    setCharacteristics(updated);
  };

  const removeCharacteristic = (index: number) => {
    setCharacteristics(characteristics.filter((_, i) => i !== index));
  };

  const addSubCharacteristic = (characteristicIndex: number) => {
    const newSubCharacteristic: SubCharacteristic = {
      id: `subcharacteristic-${Date.now()}`,
      name: "",
      description: "",
      weight: 0.5,
      measures: [],
      source: "custom"
    };
    const updated = [...characteristics];
    if (!updated[characteristicIndex].subCharacteristics) {
      updated[characteristicIndex].subCharacteristics = [];
    }
    updated[characteristicIndex].subCharacteristics!.push(newSubCharacteristic);
    setCharacteristics(updated);
  };

  const updateSubCharacteristic = (characteristicIndex: number, subIndex: number, field: keyof SubCharacteristic, value: any) => {
    const updated = [...characteristics];
    if (updated[characteristicIndex].subCharacteristics) {
      updated[characteristicIndex].subCharacteristics![subIndex] = {
        ...updated[characteristicIndex].subCharacteristics![subIndex],
        [field]: value
      };
      setCharacteristics(updated);
    }
  };

  const removeSubCharacteristic = (characteristicIndex: number, subIndex: number) => {
    const updated = [...characteristics];
    if (updated[characteristicIndex].subCharacteristics) {
      updated[characteristicIndex].subCharacteristics = updated[characteristicIndex].subCharacteristics!.filter((_, i) => i !== subIndex);
      setCharacteristics(updated);
    }
  };

  const addMeasure = (characteristicIndex: number, subCharacteristicIndex?: number) => {
    const newMeasure: Measure = {
      id: `measure-${Date.now()}`,
      name: "",
      description: "",
      weight: 0.33,
      unit: "score",
      type: "quantitative"
    };
    const updated = [...characteristics];
    
    if (subCharacteristicIndex !== undefined && updated[characteristicIndex].subCharacteristics) {
      updated[characteristicIndex].subCharacteristics![subCharacteristicIndex].measures.push(newMeasure);
    } else {
      updated[characteristicIndex].measures.push(newMeasure);
    }
    setCharacteristics(updated);
  };

  const updateMeasure = (characteristicIndex: number, measureIndex: number, field: string, value: any, subCharacteristicIndex?: number) => {
    const updated = [...characteristics];
    
    if (subCharacteristicIndex !== undefined && updated[characteristicIndex].subCharacteristics) {
      const measure = updated[characteristicIndex].subCharacteristics![subCharacteristicIndex].measures[measureIndex];
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        updated[characteristicIndex].subCharacteristics![subCharacteristicIndex].measures[measureIndex] = {
          ...measure,
          [parent]: { ...(measure[parent as keyof Measure] as any), [child]: value }
        };
      } else {
        updated[characteristicIndex].subCharacteristics![subCharacteristicIndex].measures[measureIndex] = {
          ...measure,
          [field]: value
        };
      }
    } else {
      const measure = updated[characteristicIndex].measures[measureIndex];
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        updated[characteristicIndex].measures[measureIndex] = {
          ...measure,
          [parent]: { ...(measure[parent as keyof Measure] as any), [child]: value }
        };
      } else {
        updated[characteristicIndex].measures[measureIndex] = {
          ...measure,
          [field]: value
        };
      }
    }
    setCharacteristics(updated);
  };

  const removeMeasure = (characteristicIndex: number, measureIndex: number, subCharacteristicIndex?: number) => {
    const updated = [...characteristics];
    if (subCharacteristicIndex !== undefined && updated[characteristicIndex].subCharacteristics) {
      updated[characteristicIndex].subCharacteristics![subCharacteristicIndex].measures = 
        updated[characteristicIndex].subCharacteristics![subCharacteristicIndex].measures.filter((_, i) => i !== measureIndex);
    } else {
      updated[characteristicIndex].measures = updated[characteristicIndex].measures.filter((_, i) => i !== measureIndex);
    }
    setCharacteristics(updated);
  };

  const updateEvaluationMethod = (characteristicIndex: number, field: keyof EvaluationMethod, value: any) => {
    const updated = [...characteristics];
    if (!updated[characteristicIndex].evaluationMethod) {
      updated[characteristicIndex].evaluationMethod = {
        id: `evalmethod-${Date.now()}`,
        type: 'automated',
        procedure: '',
        tools: []
      };
    }
    updated[characteristicIndex].evaluationMethod = {
      ...updated[characteristicIndex].evaluationMethod!,
      [field]: value
    };
    setCharacteristics(updated);
  };

  const handleSave = () => {
    const totalMeasures = characteristics.reduce((sum, char) => {
      const charMeasures = char.measures.length;
      const subMeasures = char.subCharacteristics?.reduce((subSum, sub) => subSum + sub.measures.length, 0) || 0;
      return sum + charMeasures + subMeasures;
    }, 0);
    
    const model: QualityModel = {
      id: initialModel?.id || `custom-${Date.now()}`,
      name: modelName,
      version: modelVersion,
      description: modelDescription,
      totalMeasures,
      author: modelAuthor,
      purpose: modelPurpose,
      scope: modelScope,
      createdDate: initialModel?.createdDate || new Date(),
      lastModified: new Date(),
      characteristics: characteristics.map(char => ({
        ...char,
        id: char.id || `characteristic-${Date.now()}`
      }))
    };

    onSave(model);
  };

  const isValid = modelName && modelDescription && characteristics.length > 0 && 
                  characteristics.every(char => char.name);

  const renderMeasure = (measure: Measure, characteristicIndex: number, measureIndex: number, subCharacteristicIndex?: number) => {
    const isExpanded = expandedMeasures.has(measure.id);

    return (
      <div key={measure.id} className="bg-white rounded-lg p-4 space-y-3 border border-gray-200">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="space-y-1">
            <Label className="text-xs">Measure Name *</Label>
            <Input
              value={measure.name}
              onChange={(e) => updateMeasure(characteristicIndex, measureIndex, "name", e.target.value, subCharacteristicIndex)}
              placeholder="e.g., Code Coverage"
            />
          </div>
          
          <div className="space-y-1">
            <Label className="text-xs">Type</Label>
            <Select
              value={measure.type || 'quantitative'}
              onValueChange={(value) => updateMeasure(characteristicIndex, measureIndex, "type", value, subCharacteristicIndex)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="quantitative">Quantitative</SelectItem>
                <SelectItem value="qualitative">Qualitative</SelectItem>
                <SelectItem value="binary">Binary</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-1">
            <Label className="text-xs">Weight (0-1)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              max="1"
              value={measure.weight}
              onChange={(e) => updateMeasure(characteristicIndex, measureIndex, "weight", parseFloat(e.target.value), subCharacteristicIndex)}
            />
          </div>
          
          <div className="space-y-1">
            <Label className="text-xs">Unit</Label>
            <Input
              value={measure.unit || ""}
              onChange={(e) => updateMeasure(characteristicIndex, measureIndex, "unit", e.target.value, subCharacteristicIndex)}
              placeholder="%, score, count"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Description</Label>
          <Input
            value={measure.description}
            onChange={(e) => updateMeasure(characteristicIndex, measureIndex, "description", e.target.value, subCharacteristicIndex)}
            placeholder="Describe this measure..."
          />
        </div>

        <Collapsible open={isExpanded} onOpenChange={() => toggleMeasureAdvanced(measure.id)}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full justify-between">
              <span className="text-xs flex items-center gap-1">
                <Settings className="size-3" />
                Advanced Properties
              </span>
              {isExpanded ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 pt-3">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs flex items-center gap-1">
                  <Database className="size-3" />
                  Data Source
                </Label>
                <Select
                  value={measure.dataSource?.type || 'repository'}
                  onValueChange={(value) => {
                    const dataSource: DataSource = {
                      id: measure.dataSource?.id || `datasource-${Date.now()}`,
                      type: value as any,
                      location: measure.dataSource?.location || ''
                    };
                    updateMeasure(characteristicIndex, measureIndex, "dataSource", dataSource, subCharacteristicIndex);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="repository">Repository</SelectItem>
                    <SelectItem value="documentation">Documentation</SelectItem>
                    <SelectItem value="community">Community</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Data Location</Label>
                <Input
                  value={measure.dataSource?.location || ""}
                  onChange={(e) => {
                    const dataSource: DataSource = {
                      id: measure.dataSource?.id || `datasource-${Date.now()}`,
                      type: measure.dataSource?.type || 'repository',
                      location: e.target.value
                    };
                    updateMeasure(characteristicIndex, measureIndex, "dataSource", dataSource, subCharacteristicIndex);
                  }}
                  placeholder="e.g., GitHub API"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Calculation Method</Label>
              <Textarea
                value={measure.calculationMethod || ""}
                onChange={(e) => updateMeasure(characteristicIndex, measureIndex, "calculationMethod", e.target.value, subCharacteristicIndex)}
                placeholder="Describe how this measure is calculated..."
                rows={2}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs flex items-center gap-1">
                  <ScaleIcon className="size-3" />
                  Scale Type
                </Label>
                <Select
                  value={measure.scale?.type || 'numeric'}
                  onValueChange={(value) => {
                    const scale: Scale = {
                      id: measure.scale?.id || `scale-${Date.now()}`,
                      type: value as any,
                      minValue: measure.scale?.minValue,
                      maxValue: measure.scale?.maxValue
                    };
                    updateMeasure(characteristicIndex, measureIndex, "scale", scale, subCharacteristicIndex);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select scale" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="numeric">Numeric</SelectItem>
                    <SelectItem value="ordinal">Ordinal</SelectItem>
                    <SelectItem value="nominal">Nominal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {measure.scale?.type === 'numeric' && (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs">Min Value</Label>
                    <Input
                      type="number"
                      value={measure.scale?.minValue || 0}
                      onChange={(e) => {
                        const scale: Scale = {
                          id: measure.scale?.id || `scale-${Date.now()}`,
                          type: 'numeric',
                          minValue: parseFloat(e.target.value),
                          maxValue: measure.scale?.maxValue
                        };
                        updateMeasure(characteristicIndex, measureIndex, "scale", scale, subCharacteristicIndex);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Max Value</Label>
                    <Input
                      type="number"
                      value={measure.scale?.maxValue || 100}
                      onChange={(e) => {
                        const scale: Scale = {
                          id: measure.scale?.id || `scale-${Date.now()}`,
                          type: 'numeric',
                          minValue: measure.scale?.minValue,
                          maxValue: parseFloat(e.target.value)
                        };
                        updateMeasure(characteristicIndex, measureIndex, "scale", scale, subCharacteristicIndex);
                      }}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-xs flex items-center gap-1">
                  <Target className="size-3" />
                  Threshold Value
                </Label>
                <Input
                  type="number"
                  value={measure.threshold?.value || 0}
                  onChange={(e) => {
                    const threshold: Threshold = {
                      id: measure.threshold?.id || `threshold-${Date.now()}`,
                      value: parseFloat(e.target.value),
                      condition: measure.threshold?.condition || 'greater_than'
                    };
                    updateMeasure(characteristicIndex, measureIndex, "threshold", threshold, subCharacteristicIndex);
                  }}
                  placeholder="e.g., 80"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Condition</Label>
                <Select
                  value={measure.threshold?.condition || 'greater_than'}
                  onValueChange={(value) => {
                    const threshold: Threshold = {
                      id: measure.threshold?.id || `threshold-${Date.now()}`,
                      value: measure.threshold?.value || 0,
                      condition: value as any
                    };
                    updateMeasure(characteristicIndex, measureIndex, "threshold", threshold, subCharacteristicIndex);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="greater_than">Greater Than</SelectItem>
                    <SelectItem value="less_than">Less Than</SelectItem>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="range">Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Interpretation</Label>
                <Input
                  value={measure.threshold?.interpretation || ""}
                  onChange={(e) => {
                    const threshold: Threshold = {
                      id: measure.threshold?.id || `threshold-${Date.now()}`,
                      value: measure.threshold?.value || 0,
                      condition: measure.threshold?.condition || 'greater_than',
                      interpretation: e.target.value
                    };
                    updateMeasure(characteristicIndex, measureIndex, "threshold", threshold, subCharacteristicIndex);
                  }}
                  placeholder="e.g., Good"
                />
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        <div className="flex justify-end pt-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => removeMeasure(characteristicIndex, measureIndex, subCharacteristicIndex)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="size-3 mr-1" />
            Remove Measure
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Model Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Model Information</CardTitle>
          <CardDescription>
            Define the basic information about your quality model based on the metamodel specification
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="modelName">Model Name *</Label>
              <Input
                id="modelName"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="e.g., Custom Quality Model"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="modelVersion">Version *</Label>
              <Input
                id="modelVersion"
                value={modelVersion}
                onChange={(e) => setModelVersion(e.target.value)}
                placeholder="e.g., 1.0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="modelAuthor">Author</Label>
              <Input
                id="modelAuthor"
                value={modelAuthor}
                onChange={(e) => setModelAuthor(e.target.value)}
                placeholder="e.g., John Doe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="modelDescription">Description *</Label>
            <Textarea
              id="modelDescription"
              value={modelDescription}
              onChange={(e) => setModelDescription(e.target.value)}
              placeholder="Describe the purpose and scope of this quality model..."
              rows={3}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="modelPurpose">Purpose</Label>
              <Textarea
                id="modelPurpose"
                value={modelPurpose}
                onChange={(e) => setModelPurpose(e.target.value)}
                placeholder="Describe the purpose of this quality model..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="modelScope">Scope</Label>
              <Textarea
                id="modelScope"
                value={modelScope}
                onChange={(e) => setModelScope(e.target.value)}
                placeholder="Define the scope and applicability..."
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Characteristics */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Quality Characteristics</CardTitle>
              <CardDescription>
                Define evaluation characteristics with their measures and optional sub-characteristics
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={showISO25010Dialog} onOpenChange={setShowISO25010Dialog}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-[#556b2f] text-[#556b2f] hover:bg-[#556b2f]/10"
                  >
                    <Library className="size-4 mr-2" />
                    ISO 25010
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>ISO 25010 Quality Characteristics</DialogTitle>
                    <DialogDescription>
                      Select pre-defined characteristics from the ISO 25010 standard
                    </DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-3">
                      {iso25010Characteristics.map((char) => (
                        <Card key={char.id} className="hover:border-[#556b2f] transition-colors">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <CardTitle className="text-base">{char.name}</CardTitle>
                                <CardDescription className="text-sm mt-1">
                                  {char.description}
                                </CardDescription>
                                <div className="flex gap-2 mt-2">
                                  <Badge variant="outline" className="text-xs">
                                    {char.subCharacteristics?.length || 0} sub-characteristics
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {char.subCharacteristics?.reduce((sum, sub) => sum + sub.measures.length, 0) || 0} measures
                                  </Badge>
                                </div>
                              </div>
                              <Button
                                size="sm"
                                onClick={() => addISO25010Characteristic(char.id)}
                                className="bg-[#556b2f] hover:bg-[#6b8535] ml-2"
                              >
                                <Plus className="size-3 mr-1" />
                                Add
                              </Button>
                            </div>
                          </CardHeader>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
              
              <Button
                onClick={addCharacteristic}
                className="bg-[#556b2f] hover:bg-[#6b8535]"
              >
                <Plus className="size-4 mr-2" />
                Add Custom
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {characteristics.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No characteristics yet. Click "Add Custom" or select from "ISO 25010" to get started.</p>
            </div>
          ) : (
            characteristics.map((characteristic, charIndex) => (
              <div key={characteristic.id} className="border-2 border-[#556b2f]/20 rounded-lg p-5 bg-[#f4f1ea] space-y-4">
                <div className="flex items-start gap-3">
                  <GripVertical className="size-5 text-muted-foreground mt-2" />
                  <div className="flex-1 space-y-4">
                    {/* Characteristic Header */}
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label>Characteristic Name *</Label>
                          {characteristic.source && characteristic.source !== 'custom' && (
                            <Badge variant="secondary" className="text-xs">
                              <BookOpen className="size-3 mr-1" />
                              {characteristic.source.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                        <Input
                          value={characteristic.name}
                          onChange={(e) => updateCharacteristic(charIndex, "name", e.target.value)}
                          placeholder="e.g., Security"
                          disabled={characteristic.source !== 'custom'}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Weight (0-1) *</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          max="1"
                          value={characteristic.weight}
                          onChange={(e) => updateCharacteristic(charIndex, "weight", parseFloat(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description *</Label>
                      <Textarea
                        value={characteristic.description}
                        onChange={(e) => updateCharacteristic(charIndex, "description", e.target.value)}
                        placeholder="Describe this quality characteristic..."
                        rows={2}
                        disabled={characteristic.source !== 'custom'}
                      />
                    </div>

                    {/* Evaluation Method */}
                    <Card className="bg-white/50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Evaluation Method (Optional)</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid gap-3 md:grid-cols-2">
                          <div className="space-y-2">
                            <Label className="text-xs">Method Type</Label>
                            <Select
                              value={characteristic.evaluationMethod?.type || 'automated'}
                              onValueChange={(value) => updateEvaluationMethod(charIndex, "type", value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select method" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="automated">Automated</SelectItem>
                                <SelectItem value="manual">Manual</SelectItem>
                                <SelectItem value="hybrid">Hybrid</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs">Procedure</Label>
                            <Input
                              value={characteristic.evaluationMethod?.procedure || ""}
                              onChange={(e) => updateEvaluationMethod(charIndex, "procedure", e.target.value)}
                              placeholder="e.g., Static analysis"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Separator />

                    {/* Tabs for Direct Measures and Sub-Characteristics */}
                    <Tabs defaultValue="measures" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="measures">
                          Direct Measures ({characteristic.measures.length})
                        </TabsTrigger>
                        <TabsTrigger value="subcharacteristics">
                          Sub-Characteristics ({characteristic.subCharacteristics?.length || 0})
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="measures" className="space-y-3 mt-4">
                        <div className="flex items-center justify-between">
                          <Label>Measures for this Characteristic</Label>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addMeasure(charIndex)}
                          >
                            <Plus className="size-3 mr-1" />
                            Add Measure
                          </Button>
                        </div>

                        {characteristic.measures.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4 bg-white rounded-lg">
                            No direct measures yet
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {characteristic.measures.map((measure, measureIndex) => 
                              renderMeasure(measure, charIndex, measureIndex)
                            )}
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="subcharacteristics" className="space-y-3 mt-4">
                        <div className="flex items-center justify-between">
                          <Label>Sub-Characteristics</Label>
                          {characteristic.source === 'custom' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => addSubCharacteristic(charIndex)}
                            >
                              <Plus className="size-3 mr-1" />
                              Add Sub-Characteristic
                            </Button>
                          )}
                        </div>

                        {(!characteristic.subCharacteristics || characteristic.subCharacteristics.length === 0) ? (
                          <p className="text-sm text-muted-foreground text-center py-4 bg-white rounded-lg">
                            No sub-characteristics yet
                          </p>
                        ) : (
                          <div className="space-y-4">
                            {characteristic.subCharacteristics.map((subCharacteristic, subIndex) => (
                              <div key={subCharacteristic.id} className="bg-white rounded-lg p-4 border border-gray-200 space-y-3">
                                <div className="flex items-start gap-2">
                                  <div className="flex-1 space-y-3">
                                    <div className="grid gap-3 md:grid-cols-2">
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                          <Label className="text-xs">Sub-Characteristic Name *</Label>
                                          {subCharacteristic.source && subCharacteristic.source !== 'custom' && (
                                            <Badge variant="secondary" className="text-xs h-4">
                                              {subCharacteristic.source.toUpperCase()}
                                            </Badge>
                                          )}
                                        </div>
                                        <Input
                                          value={subCharacteristic.name}
                                          onChange={(e) => updateSubCharacteristic(charIndex, subIndex, "name", e.target.value)}
                                          placeholder="e.g., Vulnerability Management"
                                          disabled={subCharacteristic.source !== 'custom'}
                                        />
                                      </div>
                                      
                                      <div className="space-y-1">
                                        <Label className="text-xs">Weight (0-1)</Label>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          min="0"
                                          max="1"
                                          value={subCharacteristic.weight}
                                          onChange={(e) => updateSubCharacteristic(charIndex, subIndex, "weight", parseFloat(e.target.value))}
                                        />
                                      </div>
                                    </div>

                                    <div className="space-y-1">
                                      <Label className="text-xs">Description</Label>
                                      <Input
                                        value={subCharacteristic.description}
                                        onChange={(e) => updateSubCharacteristic(charIndex, subIndex, "description", e.target.value)}
                                        placeholder="Describe this sub-characteristic..."
                                        disabled={subCharacteristic.source !== 'custom'}
                                      />
                                    </div>

                                    <Separator />

                                    {/* Sub-Characteristic Measures */}
                                    <div className="space-y-2">
                                      <div className="flex items-center justify-between">
                                        <Label className="text-xs">Measures ({subCharacteristic.measures.length})</Label>
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => addMeasure(charIndex, subIndex)}
                                        >
                                          <Plus className="size-3 mr-1" />
                                          Add
                                        </Button>
                                      </div>

                                      {subCharacteristic.measures.length === 0 ? (
                                        <p className="text-xs text-muted-foreground text-center py-2">
                                          No measures yet
                                        </p>
                                      ) : (
                                        <div className="space-y-2">
                                          {subCharacteristic.measures.map((measure, measureIndex) => 
                                            renderMeasure(measure, charIndex, measureIndex, subIndex)
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {characteristic.source === 'custom' && (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => removeSubCharacteristic(charIndex, subIndex)}
                                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    >
                                      <Trash2 className="size-4" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </TabsContent>
                    </Tabs>
                  </div>
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeCharacteristic(charIndex)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Badge variant="outline" className="py-2 px-3">
          Total Measures: {characteristics.reduce((sum, char) => {
            const charMeasures = char.measures.length;
            const subMeasures = char.subCharacteristics?.reduce((subSum, sub) => subSum + sub.measures.length, 0) || 0;
            return sum + charMeasures + subMeasures;
          }, 0)}
        </Badge>
        <Button
          onClick={handleSave}
          disabled={!isValid}
          className="bg-[#556b2f] hover:bg-[#6b8535]"
          size="lg"
        >
          <Save className="size-4 mr-2" />
          Save Model
        </Button>
      </div>
    </div>
  );
}