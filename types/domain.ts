export type ProjectStatus = "active" | "completed";

export type ColorPhoto = {
  id: string;
  uri: string;
  createdAt: number;
};

export type ProjectColor = {
  id: string;
  hex: string; // #RRGGBB
  name: string; // 中文名（MVP 简化）
  sortOrder: number;
  isCompleted: boolean;
  photos: ColorPhoto[];
  completedAt?: number;
};

export type Project = {
  id: string;
  title: string;
  sourceImageUri: string;
  createdAt: number;
  updatedAt: number;
  status: ProjectStatus;
  colors: ProjectColor[];
  completedAt?: number;
};

