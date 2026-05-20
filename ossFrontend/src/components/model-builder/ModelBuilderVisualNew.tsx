import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { 
  Plus, Trash2, Save, ChevronDown, ChevronRight, 
  BookOpen, Library, Package, Info, Lightbulb, 
  Database, Code, Users, Link2, TrendingUp, TrendingDown, Minus
} from "lucide-react";
import { 
  QualityModel, Characteristic, SubCharacteristic, 
  MeasurableConcept, Entity, Measure, RelationImpact, ExtendedMeasurableConcept, ExtendedMeasure
} from "../../types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "../ui/dialog";
import { iso25010Characteristics } from "../../data/iso25010Characteristics";
import { ScrollArea } from "../ui/scroll-area";
import { Alert, AlertDescription } from "../ui/alert";
import { Checkbox } from "../ui/checkbox";
import { generateId } from "../../utils/schemaAdapters";
import { useAuth } from "../../contexts/AuthContext";

interface ModelBuilderVisualNewProps {
  onSave: (model: QualityModel) => void;
  initialModel?: QualityModel;
  isSaving?: boolean;
}

interface SubCharMCLink {
  measurable_concept_id: string;
  impact_value: '+' | '-' | '0' | '++' | '--';
  rationale?: string;
}

interface ExtendedSubCharacteristic extends SubCharacteristic {
  linkedConcepts?: SubCharMCLink[];
}

interface ExtendedCharacteristic extends Characteristic {
  subCharacteristics?: ExtendedSubCharacteristic[];
}

export function ModelBuilderVisualNew({ onSave, initialModel, isSaving = false }: ModelBuilderVisualNewProps) {
  const { user } = useAuth();
  const isExpert = user?.role === "Expert" || user?.role === "Admin";
  
  // Model basic info
  const [modelName, setModelName] = useState(initialModel?.name || "");
  const [modelVersion, setModelVersion] = useState(initialModel?.version || "1.0");
  const [modelDescription, setModelDescription] = useState(initialModel?.description || "");
  const [modelAuthor, setModelAuthor] = useState(initialModel?.author || user?.name || "");
  const [modelPurpose, setModelPurpose] = useState(initialModel?.purpose || "");
  const [modelScope, setModelScope] = useState(initialModel?.scope || "");
  
  // OSS Aspect Weights
  const [codeBasedWeight, setCodeBasedWeight] = useState(
    Math.round((initialModel?.ossAspects?.find((aspect) => aspect.code_based)?.weight ?? 0.5) * 100)
  );
  const communityBasedWeight = 100 - codeBasedWeight;
  
  // Model-level Measurable Concepts
  const [measurableConcepts, setMeasurableConcepts] = useState<ExtendedMeasurableConcept[]>(
    initialModel?.measurableConcepts ?? []
  );
  
  // Characteristics
  const [characteristics, setCharacteristics] = useState<ExtendedCharacteristic[]>(
    (initialModel?.characteristics as ExtendedCharacteristic[]) ?? []
  );
  
  // UI state
  const [showISO25010Dialog, setShowISO25010Dialog] = useState(false);
  const [showLinkMCDialog, setShowLinkMCDialog] = useState(false);
  const [linkDialogContext, setLinkDialogContext] = useState<{charIndex: number, subIndex: number} | null>(null);
  const [expandedChars, setExpandedChars] = useState<Set<string>>(new Set());
  const [expandedSubChars, setExpandedSubChars] = useState<Set<string>>(new Set());
  const [expandedMCs, setExpandedMCs] = useState<Set<string>>(new Set());

  const validationIssues: string[] = [];
  if (!modelName.trim()) {
    validationIssues.push("Add a model name.");
  }
  if (!modelVersion.trim()) {
    validationIssues.push("Add a version.");
  }
  if (!modelDescription.trim()) {
    validationIssues.push("Add a description.");
  }
  if (characteristics.length === 0) {
    validationIssues.push("Add at least one characteristic.");
  }
  if (characteristics.some((char) => !char.name?.trim())) {
    validationIssues.push("Give every characteristic a name.");
  }
  if (characteristics.some((char) => (char.subCharacteristics?.length ?? 0) === 0)) {
    validationIssues.push("Each characteristic should have at least one sub-characteristic.");
  }
  if (characteristics.some((char) => (char.subCharacteristics ?? []).some((sub) => !sub.name?.trim()))) {
    validationIssues.push("Give every sub-characteristic a name.");
  }
  if (measurableConcepts.some((mc) => !mc.name?.trim())) {
    validationIssues.push("Give every measurable concept a name or remove the empty one.");
  }
  if (measurableConcepts.some((mc) => (mc.measures ?? []).some((measure) => !measure.name?.trim()))) {
    validationIssues.push("Give every measure a name or remove the empty one.");
  }

  // Toggle functions
  const toggleChar = (id: string) => {
    const newExpanded = new Set(expandedChars);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedChars(newExpanded);
  };

  const toggleSubChar = (id: string) => {
    const newExpanded = new Set(expandedSubChars);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedSubChars(newExpanded);
  };

  const toggleMC = (id: string) => {
    const newExpanded = new Set(expandedMCs);
    if (newExpanded.has(id)) newExpanded.delete(id);
    else newExpanded.add(id);
    setExpandedMCs(newExpanded);
  };

  // Measurable Concept operations
  const addMeasurableConcept = () => {
    const mcId = generateId("mc");
    const newMC: ExtendedMeasurableConcept = {
      measurable_concept_id: mcId,
      information_need_id: "implicit-from-purpose",
      parent_model_id: initialModel?.quality_model_id || "new-model",
      name: "",
      definition: "",
      oss_aspect: 'code-based',
      measures: [],
      entities: []
    };
    setMeasurableConcepts([...measurableConcepts, newMC]);
    setExpandedMCs(new Set([...expandedMCs, mcId]));
  };

  const updateMeasurableConcept = (index: number, field: keyof ExtendedMeasurableConcept, value: any) => {
    const updated = [...measurableConcepts];
    updated[index] = { ...updated[index], [field]: value };
    setMeasurableConcepts(updated);
  };

  const removeMeasurableConcept = (index: number) => {
    setMeasurableConcepts(measurableConcepts.filter((_, i) => i !== index));
  };

  // Measure operations
  const addMeasure = (mcIndex: number) => {
    const measureId = generateId("measure");
    const newMeasure: ExtendedMeasure = {
      id: measureId,
      name: "",
      description: "",
      weight: 1.0,
      unit: "",
      type: "quantitative",
      entities: []
    };
    const updated = [...measurableConcepts];
    if (!updated[mcIndex].measures) {
      updated[mcIndex].measures = [];
    }
    updated[mcIndex].measures!.push(newMeasure);
    setMeasurableConcepts(updated);
  };

  const updateMeasure = (mcIndex: number, measureIndex: number, field: keyof ExtendedMeasure, value: any) => {
    const updated = [...measurableConcepts];
    updated[mcIndex].measures![measureIndex] = {
      ...updated[mcIndex].measures![measureIndex],
      [field]: value
    };
    setMeasurableConcepts(updated);
  };

  const removeMeasure = (mcIndex: number, measureIndex: number) => {
    const updated = [...measurableConcepts];
    updated[mcIndex].measures = updated[mcIndex].measures!.filter((_, i) => i !== measureIndex);
    setMeasurableConcepts(updated);
  };

  // Entity operations (for measurable concepts)
  const addEntityToMC = (mcIndex: number) => {
    const newEntity: Entity = {
      entity_id: generateId("entity"),
      entity_type: "Repository",
      entity_name: "",
      description: "",
      data_source: "",
      parent_model_id: initialModel?.quality_model_id || "new-model",
      associated_characteristic_id: ""
    };
    const updated = [...measurableConcepts];
    if (!updated[mcIndex].entities) {
      updated[mcIndex].entities = [];
    }
    updated[mcIndex].entities!.push(newEntity);
    setMeasurableConcepts(updated);
  };

  const updateEntityInMC = (mcIndex: number, entityIndex: number, field: keyof Entity, value: any) => {
    const updated = [...measurableConcepts];
    updated[mcIndex].entities![entityIndex] = {
      ...updated[mcIndex].entities![entityIndex],
      [field]: value
    };
    setMeasurableConcepts(updated);
  };

  const removeEntityFromMC = (mcIndex: number, entityIndex: number) => {
    const updated = [...measurableConcepts];
    updated[mcIndex].entities = updated[mcIndex].entities!.filter((_, i) => i !== entityIndex);
    setMeasurableConcepts(updated);
  };

  // Characteristic operations
  const addCharacteristic = () => {
    const charId = generateId("char");
    const newCharacteristic: ExtendedCharacteristic = {
      characteristic_id: charId,
      parent_model_id: initialModel?.quality_model_id || "new-model",
      id: charId,
      name: "",
      description: "",
      weight: undefined,
      subCharacteristics: [],
      measures: [],
      source: "custom"
    };
    setCharacteristics([...characteristics, newCharacteristic]);
    setExpandedChars(new Set([...expandedChars, charId]));
  };

  const addISO25010Characteristic = (isoCharId: string) => {
    const isoChar = iso25010Characteristics.find(c => c.id === isoCharId);
    if (isoChar) {
      const charId = generateId("char");
      const newChar: ExtendedCharacteristic = {
        ...isoChar,
        characteristic_id: charId,
        parent_model_id: initialModel?.quality_model_id || "new-model",
        id: charId,
        subCharacteristics: isoChar.subCharacteristics?.map(sub => {
          const subId = generateId("subchar");
          return {
            ...sub,
            subcharacteristic_id: subId,
            parent_characteristic_id: charId,
            id: subId,
            linkedConcepts: []
          };
        })
      };
      setCharacteristics([...characteristics, newChar]);
      setShowISO25010Dialog(false);
      setExpandedChars(new Set([...expandedChars, charId]));
    }
  };

  const updateCharacteristic = (index: number, field: keyof ExtendedCharacteristic, value: any) => {
    const updated = [...characteristics];
    updated[index] = { ...updated[index], [field]: value };
    setCharacteristics(updated);
  };

  const removeCharacteristic = (index: number) => {
    setCharacteristics(characteristics.filter((_, i) => i !== index));
  };

  // Sub-characteristic operations
  const addSubCharacteristic = (charIndex: number) => {
    const subId = generateId("subchar");
    const newSubChar: ExtendedSubCharacteristic = {
      subcharacteristic_id: subId,
      parent_characteristic_id: characteristics[charIndex].characteristic_id,
      id: subId,
      name: "",
      description: "",
      weight: 1.0,
      linkedConcepts: [],
      source: "custom"
    };
    const updated = [...characteristics];
    if (!updated[charIndex].subCharacteristics) {
      updated[charIndex].subCharacteristics = [];
    }
    updated[charIndex].subCharacteristics!.push(newSubChar);
    setCharacteristics(updated);
    setExpandedSubChars(new Set([...expandedSubChars, subId]));
  };

  const updateSubCharacteristic = (charIndex: number, subIndex: number, field: keyof ExtendedSubCharacteristic, value: any) => {
    const updated = [...characteristics];
    if (updated[charIndex].subCharacteristics) {
      updated[charIndex].subCharacteristics![subIndex] = {
        ...updated[charIndex].subCharacteristics![subIndex],
        [field]: value
      };
      setCharacteristics(updated);
    }
  };

  const removeSubCharacteristic = (charIndex: number, subIndex: number) => {
    const updated = [...characteristics];
    if (updated[charIndex].subCharacteristics) {
      updated[charIndex].subCharacteristics = updated[charIndex].subCharacteristics!.filter((_, i) => i !== subIndex);
      setCharacteristics(updated);
    }
  };

  // Link measurable concept to sub-characteristic
  const openLinkMCDialog = (charIndex: number, subIndex: number) => {
    setLinkDialogContext({ charIndex, subIndex });
    setShowLinkMCDialog(true);
  };

  const linkMeasurableConcept = (mcId: string, impact: '+' | '-' | '0' | '++' | '--') => {
    if (!linkDialogContext) return;
    
    const { charIndex, subIndex } = linkDialogContext;
    const updated = [...characteristics];
    const subChar = updated[charIndex].subCharacteristics![subIndex];
    
    if (!subChar.linkedConcepts) {
      subChar.linkedConcepts = [];
    }
    
    // Check if already linked
    if (subChar.linkedConcepts.some(link => link.measurable_concept_id === mcId)) {
      return; // Already linked
    }
    
    subChar.linkedConcepts.push({
      measurable_concept_id: mcId,
      impact_value: impact,
      rationale: ""
    });
    
    setCharacteristics(updated);
  };

  const unlinkMeasurableConcept = (charIndex: number, subIndex: number, mcId: string) => {
    const updated = [...characteristics];
    const subChar = updated[charIndex].subCharacteristics![subIndex];
    subChar.linkedConcepts = subChar.linkedConcepts?.filter(link => link.measurable_concept_id !== mcId);
    setCharacteristics(updated);
  };

  const updateImpact = (charIndex: number, subIndex: number, mcId: string, impact: '+' | '-' | '0' | '++' | '--') => {
    const updated = [...characteristics];
    const subChar = updated[charIndex].subCharacteristics![subIndex];
    const link = subChar.linkedConcepts?.find(l => l.measurable_concept_id === mcId);
    if (link) {
      link.impact_value = impact;
    }
    setCharacteristics(updated);
  };

  // Get measurable concept by ID
  const getMCById = (mcId: string) => {
    return measurableConcepts.find(mc => mc.measurable_concept_id === mcId);
  };

  // Handle save
  const handleSave = () => {
    const modelId = initialModel?.quality_model_id || initialModel?.id || generateId("model");
    const impacts: RelationImpact[] = [];
    for (const characteristic of characteristics) {
      for (const subCharacteristic of characteristic.subCharacteristics ?? []) {
        for (const linkedConcept of subCharacteristic.linkedConcepts ?? []) {
          impacts.push({
            impact_id: generateId("impact"),
            source_measurable_id: linkedConcept.measurable_concept_id,
            target_subchar_id: subCharacteristic.subcharacteristic_id,
            impact_value: linkedConcept.impact_value,
            rationale: linkedConcept.rationale,
          });
        }
      }
    }

    const model: QualityModel = {
      quality_model_id: modelId,
      model_name: modelName,
      description: modelDescription,
      version: modelVersion,
      author_id: Number(user?.id ?? initialModel?.author_id ?? 1),
      creation_date: initialModel?.creation_date || new Date(),
      last_modified_date: new Date(),
      is_public: false,
      status: "draft",
      
      id: modelId,
      name: modelName,
      author: modelAuthor,
      purpose: modelPurpose,
      scope: modelScope,
      characteristics: characteristics as Characteristic[],
      totalMeasures: measurableConcepts.reduce((total, mc) => total + (mc.measures?.length || 0), 0),
      measurableConcepts,
      impacts,
      informationNeed: {
        information_need_id: initialModel?.informationNeed?.information_need_id || `IN_${modelId}`,
        viewpoint: modelScope || "OSS projects",
        quality_requirement: modelPurpose || modelDescription || "Assess OSS quality",
        description: modelDescription,
        expected_output_type: "evaluation",
      },
      ossAspects: [
        {
          oss_aspect_id: "CODE",
          aspect_name: "Code-based",
          weight: codeBasedWeight / 100,
          code_based: true,
        },
        {
          oss_aspect_id: "COMM",
          aspect_name: "Community-based",
          weight: communityBasedWeight / 100,
          code_based: false,
        },
      ],
    };

    onSave(model);
  };

  // Count concepts by OSS aspect
  const getOSSAspectCounts = () => {
    let codeCount = 0;
    let communityCount = 0;
    
    measurableConcepts.forEach(mc => {
      if (mc.oss_aspect === 'code-based') codeCount++;
      else if (mc.oss_aspect === 'community-based') communityCount++;
    });
    
    return { codeCount, communityCount };
  };

  const ossAspectCounts = getOSSAspectCounts();

  // Validation
  const isValid = validationIssues.length === 0;

  return (
    <div className="space-y-6">
      {/* 1. Model Information */}
      <Card>
        <CardHeader>
          <CardTitle>Model Information</CardTitle>
          <CardDescription>
            Basic information about your quality model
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
                placeholder="e.g., Web Application Quality Model"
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
                placeholder="Your name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="modelDescription">Description *</Label>
            <Textarea
              id="modelDescription"
              value={modelDescription}
              onChange={(e) => setModelDescription(e.target.value)}
              placeholder="Describe what this quality model evaluates..."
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
                placeholder="e.g., To assess maintainability and security"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="modelScope">Scope</Label>
              <Textarea
                id="modelScope"
                value={modelScope}
                onChange={(e) => setModelScope(e.target.value)}
                placeholder="e.g., Open-source web frameworks"
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. OSS Aspect Weights */}
      <Card className="border-[#556b2f]">
        <CardHeader>
          <CardTitle>OSS Aspect Weights</CardTitle>
          <CardDescription>
            Define the relative importance of code-based vs. community-based aspects (must total 100%)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Code className="size-4 text-blue-600" />
                  Code-Based Weight
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={codeBasedWeight}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 0;
                      setCodeBasedWeight(Math.min(100, Math.max(0, val)));
                    }}
                    className="w-24"
                  />
                  <span className="text-2xl font-bold text-blue-600">{codeBasedWeight}%</span>
                  <Badge variant="outline" className="ml-auto">
                    {ossAspectCounts.codeCount} concepts
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Users className="size-4 text-green-600" />
                  Community-Based Weight
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    value={communityBasedWeight}
                    disabled
                    className="w-24 bg-gray-50"
                  />
                  <span className="text-2xl font-bold text-green-600">{communityBasedWeight}%</span>
                  <Badge variant="outline" className="ml-auto">
                    {ossAspectCounts.communityCount} concepts
                  </Badge>
                </div>
              </div>
            </div>

            <div className="h-4 bg-gray-200 rounded-full overflow-hidden flex">
              <div 
                className="bg-blue-500 transition-all" 
                style={{ width: `${codeBasedWeight}%` }}
              />
              <div 
                className="bg-green-500 transition-all" 
                style={{ width: `${communityBasedWeight}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Measurable Concepts (Model-Level) */}
      <Card className="border-2 border-blue-200 bg-blue-50/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="size-5 text-[#556b2f]" />
                Measurable Concepts
              </CardTitle>
              <CardDescription>
                Define what can be measured (e.g., "Code complexity", "Community activity"). These will be linked to sub-characteristics later.
              </CardDescription>
            </div>
            <Button onClick={addMeasurableConcept} className="bg-[#556b2f] hover:bg-[#6b8535]">
              <Plus className="size-4 mr-2" />
              Add Concept
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {measurableConcepts.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-lg border-2 border-dashed">
              <Lightbulb className="size-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm text-muted-foreground">
                No measurable concepts yet. Add concepts that represent what you want to measure.
              </p>
            </div>
          ) : (
            measurableConcepts.map((mc, mcIndex) => {
              const isMCExpanded = expandedMCs.has(mc.measurable_concept_id);
              return (
                <Card key={mc.measurable_concept_id} className="bg-white">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto"
                        onClick={() => toggleMC(mc.measurable_concept_id)}
                      >
                        {isMCExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                      </Button>
                      
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {mc.name || "Unnamed Concept"}
                            </span>
                            <Badge 
                              variant={mc.oss_aspect === 'code-based' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {mc.oss_aspect === 'code-based' ? (
                                <><Code className="size-3 mr-1" />Code-based</>
                              ) : (
                                <><Users className="size-3 mr-1" />Community-based</>
                              )}
                            </Badge>
                            {mc.measures && mc.measures.length > 0 && (
                              <Badge variant="outline" className="text-xs">
                                {mc.measures.length} measures
                              </Badge>
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeMeasurableConcept(mcIndex)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                          <div className="space-y-2">
                            <Label className="text-sm">Concept Name *</Label>
                            <Input
                              value={mc.name}
                              onChange={(e) => updateMeasurableConcept(mcIndex, "name", e.target.value)}
                              placeholder="e.g., Code complexity"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label className="text-sm">OSS Aspect *</Label>
                            <Select
                              value={mc.oss_aspect}
                              onValueChange={(value: 'code-based' | 'community-based') => 
                                updateMeasurableConcept(mcIndex, "oss_aspect", value)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="code-based">
                                  <div className="flex items-center gap-2">
                                    <Code className="size-3" />
                                    Code-based
                                  </div>
                                </SelectItem>
                                <SelectItem value="community-based">
                                  <div className="flex items-center gap-2">
                                    <Users className="size-3" />
                                    Community-based
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {isExpert && (
                          <div className="space-y-2">
                            <Label className="text-sm">Definition (optional)</Label>
                            <Textarea
                              value={mc.definition}
                              onChange={(e) => updateMeasurableConcept(mcIndex, "definition", e.target.value)}
                              placeholder="Define what this concept represents..."
                              rows={2}
                            />
                          </div>
                        )}

                        {isMCExpanded && (
                          <>
                            <Separator />
                            
                            {/* Measures */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-semibold">Measures</Label>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => addMeasure(mcIndex)}
                                >
                                  <Plus className="size-3 mr-1" />
                                  Add Measure
                                </Button>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Specific metrics (e.g., "Cyclomatic complexity", "Number of comments")
                              </p>

                              {(!mc.measures || mc.measures.length === 0) ? (
                                <div className="text-center py-4 bg-gray-50 rounded text-xs text-muted-foreground border">
                                  No measures yet
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  {mc.measures.map((measure, measureIndex) => (
                                    <Card key={measure.id} className="bg-gray-50 border">
                                      <CardContent className="p-3 space-y-2">
                                        <div className="flex items-start gap-2">
                                          <div className="flex-1 space-y-2">
                                            <div className="grid gap-2 md:grid-cols-3">
                                              <div className="space-y-1">
                                                <Label className="text-xs">Name *</Label>
                                                <Input
                                                  value={measure.name}
                                                  onChange={(e) => updateMeasure(mcIndex, measureIndex, "name", e.target.value)}
                                                  placeholder="e.g., Cyclomatic complexity"
                                                  className="h-8 text-sm"
                                                />
                                              </div>

                                              <div className="space-y-1">
                                                <Label className="text-xs">Unit</Label>
                                                <Input
                                                  value={measure.unit}
                                                  onChange={(e) => updateMeasure(mcIndex, measureIndex, "unit", e.target.value)}
                                                  placeholder="e.g., score, count"
                                                  className="h-8 text-sm"
                                                />
                                              </div>

                                              <div className="space-y-1">
                                                <Label className="text-xs">Weight</Label>
                                                <Input
                                                  type="number"
                                                  step="0.1"
                                                  value={measure.weight}
                                                  onChange={(e) => updateMeasure(mcIndex, measureIndex, "weight", parseFloat(e.target.value))}
                                                  className="h-8 text-sm"
                                                />
                                              </div>
                                            </div>

                                            <div className="space-y-1">
                                              <Label className="text-xs">Description</Label>
                                              <Input
                                                value={measure.description}
                                                onChange={(e) => updateMeasure(mcIndex, measureIndex, "description", e.target.value)}
                                                placeholder="Brief description..."
                                                className="h-8 text-sm"
                                              />
                                            </div>
                                          </div>
                                          
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => removeMeasure(mcIndex, measureIndex)}
                                            className="text-red-600 h-8 px-2"
                                          >
                                            <Trash2 className="size-3" />
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))}
                                </div>
                              )}
                            </div>

                            <Separator />

                            {/* Entities / Data Sources */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-semibold flex items-center gap-1">
                                  <Database className="size-4" />
                                  Data Sources
                                </Label>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => addEntityToMC(mcIndex)}
                                  className="h-7 text-xs"
                                >
                                  <Plus className="size-3 mr-1" />
                                  Add Source
                                </Button>
                              </div>

                              {(!mc.entities || mc.entities.length === 0) ? (
                                <div className="text-center py-3 bg-gray-50 rounded text-xs text-muted-foreground border">
                                  No data sources defined
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  {mc.entities.map((entity, entityIndex) => (
                                    <div key={entity.entity_id} className="flex gap-2 items-center">
                                      <Select
                                        value={entity.entity_type}
                                        onValueChange={(value) => updateEntityInMC(mcIndex, entityIndex, "entity_type", value)}
                                      >
                                        <SelectTrigger className="h-8 text-xs w-32">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="Repository">Repository</SelectItem>
                                          <SelectItem value="CI/CD">CI/CD</SelectItem>
                                          <SelectItem value="Issue Tracker">Issues</SelectItem>
                                          <SelectItem value="Community">Community</SelectItem>
                                          <SelectItem value="Documentation">Docs</SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <Input
                                        value={entity.data_source}
                                        onChange={(e) => updateEntityInMC(mcIndex, entityIndex, "data_source", e.target.value)}
                                        placeholder="e.g., GitHub API"
                                        className="h-8 text-xs flex-1"
                                      />
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => removeEntityFromMC(mcIndex, entityIndex)}
                                        className="h-8 text-red-600 px-2"
                                      >
                                        <Trash2 className="size-3" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* 4. Characteristics */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Quality Characteristics</CardTitle>
              <CardDescription>
                Define quality attributes and link measurable concepts to sub-characteristics
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog open={showISO25010Dialog} onOpenChange={setShowISO25010Dialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-[#556b2f] text-[#556b2f] hover:bg-[#556b2f]/10">
                    <Library className="size-4 mr-2" />
                    ISO 25010
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[80vh] min-h-[60vh] overflow-hidden">
                  <DialogHeader>
                    <DialogTitle>ISO 25010 Quality Characteristics</DialogTitle>
                    <DialogDescription>
                      Select pre-defined characteristics with sub-characteristics
                    </DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-3">
                      {iso25010Characteristics.map((char) => (
                        <Card key={char.id} className="hover:border-[#556b2f] transition-colors">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <CardTitle className="text-base">{char.name}</CardTitle>
                                <CardDescription className="text-sm mt-1">
                                  {char.description}
                                </CardDescription>
                                <Badge variant="outline" className="text-xs mt-2">
                                  {char.subCharacteristics?.length || 0} sub-characteristics
                                </Badge>
                              </div>
                              <Button
                                size="sm"
                                onClick={() => addISO25010Characteristic(char.id)}
                                className="bg-[#556b2f] hover:bg-[#6b8535]"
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
              
              <Button onClick={addCharacteristic} className="bg-[#556b2f] hover:bg-[#6b8535]">
                <Plus className="size-4 mr-2" />
                Add Custom
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {characteristics.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
              <BookOpen className="size-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm text-muted-foreground">
                No characteristics yet. Add a custom characteristic or select from ISO 25010
              </p>
            </div>
          ) : (
            characteristics.map((char, charIndex) => {
              const isExpanded = expandedChars.has(char.id);
              return (
                <Card key={char.id} className="border-l-4 border-l-[#556b2f]">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto"
                        onClick={() => toggleChar(char.id)}
                      >
                        {isExpanded ? <ChevronDown className="size-5" /> : <ChevronRight className="size-5" />}
                      </Button>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-lg">
                              {char.name || "Unnamed Characteristic"}
                            </span>
                            {char.source && char.source !== 'custom' && (
                              <Badge variant="secondary" className="text-xs">
                                <BookOpen className="size-3 mr-1" />
                                ISO 25010
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-xs">
                              {char.subCharacteristics?.length || 0} sub-characteristics
                            </Badge>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeCharacteristic(charIndex)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>

                        {isExpanded && (
                          <div className="space-y-4 pt-3">
                            <div className="grid gap-3 md:grid-cols-2">
                              <div className="space-y-2">
                                <Label className="text-sm">Name *</Label>
                                <Input
                                  value={char.name}
                                  onChange={(e) => updateCharacteristic(charIndex, "name", e.target.value)}
                                  placeholder="e.g., Maintainability"
                                  disabled={char.source !== 'custom'}
                                />
                              </div>
                              
                              <div className="space-y-2">
                                <Label className="text-sm">Weight (optional)</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  max="1"
                                  value={char.weight || ""}
                                  onChange={(e) => updateCharacteristic(charIndex, "weight", e.target.value ? parseFloat(e.target.value) : undefined)}
                                  placeholder="0.0 - 1.0"
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm">Description</Label>
                              <Textarea
                                value={char.description}
                                onChange={(e) => updateCharacteristic(charIndex, "description", e.target.value)}
                                placeholder="Describe this characteristic..."
                                rows={2}
                                disabled={char.source !== 'custom'}
                              />
                            </div>

                            <Separator />

                            {/* Sub-Characteristics */}
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-semibold">Sub-Characteristics</Label>
                                {char.source === 'custom' && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => addSubCharacteristic(charIndex)}
                                  >
                                    <Plus className="size-3 mr-1" />
                                    Add
                                  </Button>
                                )}
                              </div>

                              {(!char.subCharacteristics || char.subCharacteristics.length === 0) ? (
                                <Alert>
                                  <Info className="h-4 w-4" />
                                  <AlertDescription>
                                    Add sub-characteristics to define evaluation aspects
                                  </AlertDescription>
                                </Alert>
                              ) : (
                                <div className="space-y-2 pl-4 border-l-2 border-gray-200">
                                  {char.subCharacteristics.map((subChar, subIndex) => {
                                    const isSubExpanded = expandedSubChars.has(subChar.id);
                                    return (
                                      <Card key={subChar.id} className="bg-white">
                                        <CardHeader className="pb-2 pt-3">
                                          <div className="flex items-start gap-2">
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="p-0 h-auto"
                                              onClick={() => toggleSubChar(subChar.id)}
                                            >
                                              {isSubExpanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                                            </Button>
                                            
                                            <div className="flex-1">
                                              <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                  <span className="font-medium text-sm">
                                                    {subChar.name || "Unnamed Sub-Characteristic"}
                                                  </span>
                                                  <Badge variant="outline" className="text-xs">
                                                    {subChar.linkedConcepts?.length || 0} linked concepts
                                                  </Badge>
                                                </div>
                                                {char.source === 'custom' && (
                                                  <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => removeSubCharacteristic(charIndex, subIndex)}
                                                    className="text-red-600 hover:bg-red-50 h-6"
                                                  >
                                                    <Trash2 className="size-3" />
                                                  </Button>
                                                )}
                                              </div>

                                              {isSubExpanded && (
                                                <div className="space-y-3 mt-3">
                                                  <div className="grid gap-2 md:grid-cols-2">
                                                    <div className="space-y-1">
                                                      <Label className="text-xs">Name *</Label>
                                                      <Input
                                                        value={subChar.name}
                                                        onChange={(e) => updateSubCharacteristic(charIndex, subIndex, "name", e.target.value)}
                                                        placeholder="e.g., Analyzability"
                                                        disabled={char.source !== 'custom'}
                                                        className="h-8"
                                                      />
                                                    </div>
                                                    
                                                    <div className="space-y-1">
                                                      <Label className="text-xs">Weight *</Label>
                                                      <Input
                                                        type="number"
                                                        step="0.1"
                                                        min="0"
                                                        max="1"
                                                        value={subChar.weight}
                                                        onChange={(e) => updateSubCharacteristic(charIndex, subIndex, "weight", parseFloat(e.target.value))}
                                                        className="h-8"
                                                      />
                                                    </div>
                                                  </div>

                                                  <div className="space-y-1">
                                                    <Label className="text-xs">Description</Label>
                                                    <Textarea
                                                      value={subChar.description}
                                                      onChange={(e) => updateSubCharacteristic(charIndex, subIndex, "description", e.target.value)}
                                                      placeholder="Describe this sub-characteristic..."
                                                      rows={2}
                                                      disabled={char.source !== 'custom'}
                                                      className="text-sm"
                                                    />
                                                  </div>

                                                  <Separator className="my-2" />

                                                  {/* Linked Measurable Concepts */}
                                                  <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                      <Label className="text-xs font-semibold flex items-center gap-1">
                                                        <Link2 className="size-3 text-[#556b2f]" />
                                                        Linked Measurable Concepts
                                                      </Label>
                                                      <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => openLinkMCDialog(charIndex, subIndex)}
                                                        className="h-6 text-xs"
                                                        disabled={measurableConcepts.length === 0}
                                                      >
                                                        <Plus className="size-3 mr-1" />
                                                        Link Concept
                                                      </Button>
                                                    </div>

                                                    {(!subChar.linkedConcepts || subChar.linkedConcepts.length === 0) ? (
                                                      <div className="text-center py-3 bg-gray-50 rounded text-xs text-muted-foreground">
                                                        No concepts linked yet
                                                        {measurableConcepts.length === 0 && (
                                                          <p className="mt-1 text-orange-600">Create measurable concepts first</p>
                                                        )}
                                                      </div>
                                                    ) : (
                                                      <div className="space-y-1">
                                                        {subChar.linkedConcepts.map((link) => {
                                                          const linkedMC = getMCById(link.measurable_concept_id);
                                                          if (!linkedMC) return null;
                                                          
                                                          return (
                                                            <div key={link.measurable_concept_id} className="flex items-center gap-2 p-2 bg-gray-50 rounded border">
                                                              <div className="flex-1">
                                                                <div className="flex items-center gap-2">
                                                                  <span className="text-xs font-medium">{linkedMC.name}</span>
                                                                  <Badge 
                                                                    variant={linkedMC.oss_aspect === 'code-based' ? 'default' : 'secondary'}
                                                                    className="text-xs h-4"
                                                                  >
                                                                    {linkedMC.oss_aspect === 'code-based' ? (
                                                                      <Code className="size-2 mr-1" />
                                                                    ) : (
                                                                      <Users className="size-2 mr-1" />
                                                                    )}
                                                                    {linkedMC.oss_aspect}
                                                                  </Badge>
                                                                </div>
                                                              </div>
                                                              
                                                              <Select
                                                                value={link.impact_value}
                                                                onValueChange={(value: any) => updateImpact(charIndex, subIndex, link.measurable_concept_id, value)}
                                                              >
                                                                <SelectTrigger className="h-7 text-xs w-32">
                                                                  <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                  <SelectItem value="++">
                                                                    <div className="flex items-center gap-1">
                                                                      <TrendingUp className="size-3 text-green-600" />
                                                                      Strong +
                                                                    </div>
                                                                  </SelectItem>
                                                                  <SelectItem value="+">
                                                                    <div className="flex items-center gap-1">
                                                                      <TrendingUp className="size-3 text-green-500" />
                                                                      Positive
                                                                    </div>
                                                                  </SelectItem>
                                                                  <SelectItem value="0">
                                                                    <div className="flex items-center gap-1">
                                                                      <Minus className="size-3 text-gray-500" />
                                                                      Neutral
                                                                    </div>
                                                                  </SelectItem>
                                                                  <SelectItem value="-">
                                                                    <div className="flex items-center gap-1">
                                                                      <TrendingDown className="size-3 text-red-500" />
                                                                      Negative
                                                                    </div>
                                                                  </SelectItem>
                                                                  <SelectItem value="--">
                                                                    <div className="flex items-center gap-1">
                                                                      <TrendingDown className="size-3 text-red-600" />
                                                                      Strong -
                                                                    </div>
                                                                  </SelectItem>
                                                                </SelectContent>
                                                              </Select>
                                                              
                                                              <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                onClick={() => unlinkMeasurableConcept(charIndex, subIndex, link.measurable_concept_id)}
                                                                className="h-7 text-red-600 px-2"
                                                              >
                                                                <Trash2 className="size-3" />
                                                              </Button>
                                                            </div>
                                                          );
                                                        })}
                                                      </div>
                                                    )}
                                                  </div>
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        </CardHeader>
                                      </Card>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Link MC Dialog */}
      <Dialog open={showLinkMCDialog} onOpenChange={setShowLinkMCDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Link Measurable Concept</DialogTitle>
            <DialogDescription>
              Select a measurable concept to link and define its impact
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-2">
              {measurableConcepts.map((mc) => {
                const isAlreadyLinked = linkDialogContext && 
                  characteristics[linkDialogContext.charIndex]?.subCharacteristics?.[linkDialogContext.subIndex]?.linkedConcepts?.some(
                    link => link.measurable_concept_id === mc.measurable_concept_id
                  );

                return (
                  <Card key={mc.measurable_concept_id} className={isAlreadyLinked ? "opacity-50" : ""}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{mc.name}</span>
                            <Badge 
                              variant={mc.oss_aspect === 'code-based' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {mc.oss_aspect === 'code-based' ? (
                                <><Code className="size-2 mr-1" />Code</>
                              ) : (
                                <><Users className="size-2 mr-1" />Community</>
                              )}
                            </Badge>
                          </div>
                          {mc.definition && (
                            <p className="text-xs text-muted-foreground">{mc.definition}</p>
                          )}
                        </div>
                        
                        {isAlreadyLinked ? (
                          <Badge variant="secondary" className="text-xs">Already Linked</Badge>
                        ) : (
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                linkMeasurableConcept(mc.measurable_concept_id, '+');
                                setShowLinkMCDialog(false);
                              }}
                              className="h-7 text-xs"
                            >
                              <TrendingUp className="size-3 mr-1 text-green-600" />
                              Positive
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                linkMeasurableConcept(mc.measurable_concept_id, '-');
                                setShowLinkMCDialog(false);
                              }}
                              className="h-7 text-xs"
                            >
                              <TrendingDown className="size-3 mr-1 text-red-600" />
                              Negative
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Save Button */}
      <div className="flex justify-between items-center">
        <div className="flex-1 space-y-3">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="outline" className="py-2 px-3">
              {characteristics.length} Characteristics
            </Badge>
            <Badge variant="outline" className="py-2 px-3">
              {measurableConcepts.length} Measurable Concepts
            </Badge>
            <Badge variant="outline" className="py-2 px-3 bg-blue-50">
              <Code className="size-3 mr-1" />
              {ossAspectCounts.codeCount} Code-based
            </Badge>
            <Badge variant="outline" className="py-2 px-3 bg-green-50">
              <Users className="size-3 mr-1" />
              {ossAspectCounts.communityCount} Community-based
            </Badge>
          </div>
          {!isValid && (
            <Alert variant="destructive" className="max-w-3xl">
              <Info className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc pl-5 space-y-1">
                  {validationIssues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
        </div>
        <Button
          onClick={handleSave}
          disabled={!isValid || isSaving}
          className="bg-[#556b2f] hover:bg-[#6b8535]"
          size="lg"
        >
          <Save className="size-4 mr-2" />
          {isSaving ? "Saving..." : "Save Model"}
        </Button>
      </div>
    </div>
  );
}
