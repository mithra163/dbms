export type NavItemId =
  | "dashboard"
  | "learn"
  | "playground"
  | "ai-teacher"
  | "progress";

export interface NavItem {
  id: NavItemId;
  label: string;
  path: string;
  description: string;
}
