import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Input } from "./ui/input";
import { QualityModel } from "../types";
import { Code2, Edit, Trash2, Search, Plus, Info, Layers, Target } from "lucide-react";

interface MyModelsProps {
  models: QualityModel[];
  isLoading?: boolean;
  onEdit: (model: QualityModel) => void;
  onDelete: (modelId: string) => void | Promise<void>;
  onCreateNew: () => void;
  deletingModelId?: string | null;
}

export function MyModels({
  models,
  isLoading = false,
  onEdit,
  onDelete,
  onCreateNew,
  deletingModelId = null,
}: MyModelsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filteredModels = models.filter((model) =>
    (model.name ?? model.model_name).toLowerCase().includes(searchQuery.toLowerCase()) ||
    (model.description ?? "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl mb-2">My Custom Models</h2>
          <p className="text-muted-foreground">
            Manage your custom quality evaluation models
          </p>
        </div>
        <Button
          onClick={onCreateNew}
          className="bg-[#556b2f] hover:bg-[#6b8535]"
        >
          <Plus className="size-4 mr-2" />
          Create New Model
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Search your models..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Models List */}
      {isLoading ? (
        <Card className="border-dashed border-2 border-[#c3bfa3] bg-[#e6e2d3]">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Code2 className="size-12 text-[#556b2f] mb-4" />
            <h3 className="text-lg mb-2">Loading your models...</h3>
          </CardContent>
        </Card>
      ) : filteredModels.length === 0 ? (
        <Card className="border-dashed border-2 border-[#c3bfa3] bg-[#e6e2d3]">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Code2 className="size-12 text-[#556b2f] mb-4" />
            <h3 className="text-lg mb-2">No custom models yet</h3>
            <p className="text-sm text-muted-foreground text-center max-w-md mb-4">
              Create your first custom quality model using the visual editor or DSL
            </p>
            <Button
              onClick={onCreateNew}
              className="bg-[#556b2f] hover:bg-[#6b8535]"
            >
              <Plus className="size-4 mr-2" />
              Create Your First Model
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredModels.map((model) => {
            const modelId = model.id ?? model.quality_model_id;
            const isDeleting = deletingModelId === modelId;

            return (
              <Card key={modelId} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      {model.name ?? model.model_name}
                      <Badge variant="outline">v{model.version}</Badge>
                      <Badge className="bg-[#8a9a5b] hover:bg-[#556b2f]">
                        Custom
                      </Badge>
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {model.description}
                    </CardDescription>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Layers className="size-4 text-[#556b2f]" />
                    <span>{model.characteristics?.length || 0} characteristics</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Target className="size-4 text-[#556b2f]" />
                    <span>{model.totalMeasures || 0} measures</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {model.characteristics?.map((characteristic) => (
                    <Badge
                      key={characteristic.id ?? characteristic.characteristic_id}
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
                    onClick={() => onEdit(model)}
                    disabled={isDeleting}
                  >
                    <Edit className="size-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteConfirm(modelId)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    disabled={isDeleting}
                  >
                    <Trash2 className="size-4 mr-2" />
                    {isDeleting ? "Deleting..." : "Delete"}
                  </Button>
                </div>
              </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Model?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your custom model and remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (deleteConfirm) {
                  await onDelete(deleteConfirm);
                  setDeleteConfirm(null);
                }
              }}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleteConfirm === deletingModelId}
            >
              {deleteConfirm === deletingModelId ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
