import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Github, Plus, X, Upload } from "lucide-react";
import { OSSProject } from "../types";

interface OSSInputProps {
  projects: OSSProject[];
  onAddProject: (project: OSSProject) => void;
  onRemoveProject: (projectId: string) => void;
}

export function OSSInput({ projects, onAddProject, onRemoveProject }: OSSInputProps) {
  const [repoUrl, setRepoUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleAddProject = async () => {
    if (!repoUrl.trim()) return;

    setIsLoading(true);
    // Simulate API call to fetch project info
    setTimeout(() => {
      // Extract project name from URL
      const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
      if (match) {
        const [, owner, repo] = match;
        const newProject: OSSProject = {
          id: repo.toLowerCase(),
          name: repo,
          repository: repoUrl,
          description: `${repo} - Open source project`,
          language: "JavaScript",
          stars: Math.floor(Math.random() * 100000),
          forks: Math.floor(Math.random() * 20000)
        };
        onAddProject(newProject);
        setRepoUrl("");
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add OSS Project</CardTitle>
          <CardDescription>
            Enter a GitHub repository URL or upload project files
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="https://github.com/username/repository"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddProject()}
              />
            </div>
            <Button onClick={handleAddProject} disabled={isLoading}>
              <Plus className="size-4 mr-2" />
              Add
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-sm text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button variant="outline" className="w-full">
            <Upload className="size-4 mr-2" />
            Upload Project Files
          </Button>
        </CardContent>
      </Card>

      {projects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Selected Projects ({projects.length})</CardTitle>
            <CardDescription>
              These projects will be assessed and compared
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-start justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Github className="size-5 text-muted-foreground" />
                      <span>{project.name}</span>
                      {project.language && (
                        <Badge variant="outline">{project.language}</Badge>
                      )}
                    </div>
                    {project.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {project.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      {project.stars && <span>★ {project.stars.toLocaleString()}</span>}
                      {project.forks && <span>⑂ {project.forks.toLocaleString()}</span>}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveProject(project.id)}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
