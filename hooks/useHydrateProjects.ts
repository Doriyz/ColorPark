import { useEffect } from "react";
import { useProjectsStore } from "../store/projectsStore";

export function useHydrateProjects() {
  const hydrated = useProjectsStore((s) => s.hydrated);
  const hydrate = useProjectsStore((s) => s.hydrate);

  useEffect(() => {
    if (hydrated) return;
    void hydrate();
  }, [hydrated, hydrate]);

  return hydrated;
}

