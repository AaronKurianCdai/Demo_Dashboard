import React, { createContext, useContext, useMemo } from "react";

// Import JS data; TypeScript will infer as any[], which is acceptable for UI-only dummy data
// If types are desired later, we can add d.ts definitions without changing this file's API
import { projects as rawProjects } from "../data/index.js";

export type ProjectRow = {
  id: number;
  domain: string;
  userName: string;
  userEmail: string;
  createdAt: string;
  dnsVerified: boolean;
  txtVerified: boolean;
  actions: string[];
};

type TestContextValue = {
  projects: ProjectRow[];
};

const TestContext = createContext<TestContextValue | undefined>(undefined);

export const TestDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const projects = useMemo<ProjectRow[]>(() => rawProjects as ProjectRow[], []);

  return (
    <TestContext.Provider value={{ projects }}>{children}</TestContext.Provider>
  );
};

export function useTestData(): TestContextValue {
  const ctx = useContext(TestContext);
  // Be resilient during Fast Refresh: return a safe default instead of throwing
  return ctx ?? { projects: [] };
}

