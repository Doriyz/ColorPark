import type { Project } from "./domain";

export type PersistedProjectsStateV1 = {
  version: 1;
  projectsById: Record<string, Project>;
  projectOrder: string[];
  updatedAt: number;
};

