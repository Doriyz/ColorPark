import { LIMITS } from "../../constants/limits";
import type { Project, ProjectColor } from "../../types/domain";

export function sortColors(colors: ProjectColor[]): ProjectColor[] {
  return [...colors].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function computeProjectStatus(project: Project): Pick<
  Project,
  "status" | "completedAt"
> {
  const total = project.colors.length;
  const completedCount = project.colors.filter((c) => c.isCompleted).length;
  const isCompleted = total > 0 && completedCount === total;

  return {
    status: isCompleted ? "completed" : "active",
    completedAt: isCompleted ? project.completedAt ?? Date.now() : undefined,
  };
}

export function sanitizeProject(project: Project): Project {
  const colors = project.colors.map((c) => {
    const photos = c.photos.slice(0, LIMITS.colorPhotosMax);
    return { ...c, photos };
  });

  const next: Project = { ...project, colors };
  const status = computeProjectStatus(next);
  return { ...next, ...status };
}

export function progressOfProject(project: Project): {
  completedCount: number;
  total: number;
  ratio: number;
} {
  const total = project.colors.length;
  const completedCount = project.colors.filter((c) => c.isCompleted).length;
  const ratio = total === 0 ? 0 : completedCount / total;
  return { completedCount, total, ratio };
}

