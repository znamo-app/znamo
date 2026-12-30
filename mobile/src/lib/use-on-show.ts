import { useFocusEffect } from "expo-router";
import { useCallback, useEffect } from "react";

// Runs `load` when a screen that stays open under others (Learn) first appears and each time it's shown
// again, for what changes meanwhile (an import, progress). Both are needed: a
// screen that appears because the first start ended gets no focus event. Its first
// time it may run twice, so `load` must only read. `load` gets a function
// that says whether its result is still wanted.
export function useOnShow(load: (isCurrent: () => boolean) => void): void {
  const run = useCallback(() => {
    let current = true;
    load(() => current);
    return () => {
      current = false;
    };
    // `load` changes every render; each show reads with the latest state setters.
  }, []);
  useEffect(run, [run]);
  useFocusEffect(run);
}
