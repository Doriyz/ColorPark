import { create } from "zustand";
import { STORAGE_KEYS } from "../constants/storageKeys";
import type { Project, ProjectColor } from "../types/domain";
import type { PersistedProjectsStateV1 } from "../types/storage";
import { newId } from "../utils/ids";
import { storageGetJson, storageSetJson } from "../utils/storage";
import { computeProjectStatus, sanitizeProject, sortColors } from "../features/projects/model";
import { LIMITS } from "../constants/limits";

type ProjectsState = {
  hydrated: boolean;
  projectsById: Record<string, Project>;
  projectOrder: string[];

  hydrate: () => Promise<void>;
  createProject: (input: {
    title?: string;
    sourceImageUri: string;
    colors: Array<Pick<ProjectColor, "hex" | "name">>;
  }) => Promise<string>;
  removeProjectColor: (projectId: string, colorId: string) => Promise<void>;
  moveProjectColor: (
    projectId: string,
    colorId: string,
    direction: "up" | "down"
  ) => Promise<void>;
  addProjectColorPhoto: (input: {
    projectId: string;
    colorId: string;
    uri: string;
  }) => Promise<void>;
  removeProjectColorPhoto: (input: {
    projectId: string;
    colorId: string;
    photoId: string;
  }) => Promise<void>;
  setProjectColorCompleted: (input: {
    projectId: string;
    colorId: string;
    isCompleted: boolean;
  }) => Promise<void>;
};

function emptyPersisted(): PersistedProjectsStateV1 {
  return {
    version: 1,
    projectsById: {},
    projectOrder: [],
    updatedAt: Date.now(),
  };
}

async function persist(state: Pick<ProjectsState, "projectsById" | "projectOrder">) {
  const payload: PersistedProjectsStateV1 = {
    version: 1,
    projectsById: state.projectsById,
    projectOrder: state.projectOrder,
    updatedAt: Date.now(),
  };
  await storageSetJson(STORAGE_KEYS.projectsState, payload);
}

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  hydrated: false,
  projectsById: {},
  projectOrder: [],

  hydrate: async () => {
    const loaded =
      (await storageGetJson<PersistedProjectsStateV1>(STORAGE_KEYS.projectsState)) ??
      emptyPersisted();

    const projectsById: Record<string, Project> = {};
    for (const [id, project] of Object.entries(loaded.projectsById ?? {})) {
      projectsById[id] = sanitizeProject(project);
    }

    const order = (loaded.projectOrder ?? []).filter((id) => Boolean(projectsById[id]));

    set({
      hydrated: true,
      projectsById,
      projectOrder: order,
    });
  },

  createProject: async ({ title, sourceImageUri, colors }) => {
    const id = newId();
    const now = Date.now();

    const projectColors: ProjectColor[] = colors.map((c, idx) => ({
      id: newId(),
      hex: c.hex,
      name: c.name,
      sortOrder: idx,
      isCompleted: false,
      photos: [],
    }));

    const base: Project = {
      id,
      title: title?.trim() || `色彩漫步 ${new Date(now).toLocaleDateString()}`,
      sourceImageUri,
      createdAt: now,
      updatedAt: now,
      status: "active",
      colors: projectColors,
    };

    const status = computeProjectStatus(base);
    const project: Project = { ...base, ...status };

    set((prev) => {
      const next = {
        ...prev,
        projectsById: { ...prev.projectsById, [id]: project },
        projectOrder: [id, ...prev.projectOrder],
      };
      void persist(next);
      return next;
    });

    return id;
  },

  removeProjectColor: async (projectId, colorId) => {
    set((prev) => {
      const project = prev.projectsById[projectId];
      if (!project) return prev;

      const nextColors = sortColors(project.colors)
        .filter((c) => c.id !== colorId)
        .map((c, idx) => ({ ...c, sortOrder: idx }));

      const nextProject: Project = {
        ...project,
        colors: nextColors,
        updatedAt: Date.now(),
      };

      const status = computeProjectStatus(nextProject);
      const finalProject: Project = { ...nextProject, ...status };

      const next = {
        ...prev,
        projectsById: { ...prev.projectsById, [projectId]: finalProject },
      };
      void persist(next);
      return next;
    });
  },

  moveProjectColor: async (projectId, colorId, direction) => {
    set((prev) => {
      const project = prev.projectsById[projectId];
      if (!project) return prev;

      const ordered = sortColors(project.colors);
      const idx = ordered.findIndex((c) => c.id === colorId);
      if (idx < 0) return prev;

      const swapWith = direction === "up" ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= ordered.length) return prev;

      const nextOrdered = [...ordered];
      const tmp = nextOrdered[idx];
      nextOrdered[idx] = nextOrdered[swapWith];
      nextOrdered[swapWith] = tmp;

      const nextColors = nextOrdered.map((c, i) => ({ ...c, sortOrder: i }));
      const nextProject: Project = {
        ...project,
        colors: nextColors,
        updatedAt: Date.now(),
      };

      const status = computeProjectStatus(nextProject);
      const finalProject: Project = { ...nextProject, ...status };

      const next = {
        ...prev,
        projectsById: { ...prev.projectsById, [projectId]: finalProject },
      };
      void persist(next);
      return next;
    });
  },

  addProjectColorPhoto: async ({ projectId, colorId, uri }) => {
    set((prev) => {
      const project = prev.projectsById[projectId];
      if (!project) return prev;
      const colors = sortColors(project.colors);
      const idx = colors.findIndex((c) => c.id === colorId);
      if (idx < 0) return prev;

      const target = colors[idx];
      if (target.photos.length >= LIMITS.colorPhotosMax) return prev;

      const now = Date.now();
      const nextPhotos = [
        { id: newId(), uri, createdAt: now },
        ...target.photos,
      ].slice(0, LIMITS.colorPhotosMax);

      const nextColors = colors.map((c) =>
        c.id === colorId ? { ...c, photos: nextPhotos } : c
      );

      const nextProject: Project = {
        ...project,
        colors: nextColors,
        updatedAt: now,
      };

      const status = computeProjectStatus(nextProject);
      const finalProject: Project = { ...nextProject, ...status };

      const next = {
        ...prev,
        projectsById: { ...prev.projectsById, [projectId]: finalProject },
      };
      void persist(next);
      return next;
    });
  },

  removeProjectColorPhoto: async ({ projectId, colorId, photoId }) => {
    set((prev) => {
      const project = prev.projectsById[projectId];
      if (!project) return prev;

      const nextColors = project.colors.map((c) => {
        if (c.id !== colorId) return c;
        const nextPhotos = c.photos.filter((p) => p.id !== photoId);
        return { ...c, photos: nextPhotos };
      });

      const now = Date.now();
      const nextProject: Project = {
        ...project,
        colors: nextColors,
        updatedAt: now,
      };

      const status = computeProjectStatus(nextProject);
      const finalProject: Project = { ...nextProject, ...status };

      const next = {
        ...prev,
        projectsById: { ...prev.projectsById, [projectId]: finalProject },
      };
      void persist(next);
      return next;
    });
  },

  setProjectColorCompleted: async ({ projectId, colorId, isCompleted }) => {
    set((prev) => {
      const project = prev.projectsById[projectId];
      if (!project) return prev;

      const now = Date.now();
      const nextColors = project.colors.map((c) => {
        if (c.id !== colorId) return c;
        return {
          ...c,
          isCompleted,
          completedAt: isCompleted ? c.completedAt ?? now : undefined,
        };
      });

      const nextProject: Project = {
        ...project,
        colors: nextColors,
        updatedAt: now,
      };

      const status = computeProjectStatus(nextProject);
      const finalProject: Project = { ...nextProject, ...status };

      const next = {
        ...prev,
        projectsById: { ...prev.projectsById, [projectId]: finalProject },
      };
      void persist(next);
      return next;
    });
  },
}));

