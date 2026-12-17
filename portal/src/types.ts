export const categories = ["prd", "screens", "components", "prototypes", "app-store", "google-play", "ads"] as const;
export type Category = typeof categories[number];
export type CanvasCategory = "screens" | "app-store" | "google-play";
export interface Project {
  slug: string;
  name: string;
  desc: string;
  href: string;
  icon: string | null;
  cover: string | null;
  counts: Record<"screens" | "components" | "prd" | "prototypes",number>;
}
export interface Annotation { x: number; y: number; text: string }
export interface Entry {
  file: string;
  href: string;
  label: string;
  kind: string;
  section?: string;
  description?: string;
  filename?: string;
  version?: string;
  size?: number;
  width?: number;
  height?: number;
  configuredSize?: boolean;
  componentVersion?: string;
  componentSource?: string;
  poster?: boolean;
  order?: number;
  annotations?: Annotation[];
}
export interface Version {
  id: string;
  version: string;
  date: string;
  changelog: string;
  latest: boolean;
  legacy: boolean;
}
export interface Group { id: string; label: string; files: string[] }
export type Catalog = Record<Category, Entry[]> & {
  screenGroups: Group[];
  storeGroups: Partial<Record<CanvasCategory, Group[]>>;
  prototype: string;
  prdVersions: Version[];
  prdEntry: string;
};
export interface Route {
  category: Category;
  file?: string;
  group?: string;
  version?: string;
}
