import type { NavItem } from "@/types/navigation";

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/",
    description: "Platform overview, system status, and 15-chapter DBMS roadmap",
  },
  {
    id: "learn",
    label: "Learn DBMS",
    path: "/learn",
    description: "Structured lessons, sample tables, and animated SQL execution",
  },
  {
    id: "playground",
    label: "SQL Playground",
    path: "/playground",
    description: "Isolated SQLite sandbox for schemas, queries, and traces",
  },
  {
    id: "ai-teacher",
    label: "AI Teacher",
    path: "/ai-teacher",
    description: "Context-aware Gemini tutor grounded in live SQL results",
  },
  {
    id: "progress",
    label: "My Progress",
    path: "/progress",
    description: "Chapter mastery, exercises completed, and query milestones",
  },
];
