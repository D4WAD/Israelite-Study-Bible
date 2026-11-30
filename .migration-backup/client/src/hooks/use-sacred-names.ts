import { useCallback } from "react";
import { useVersion } from "@/lib/version-context";
import { transformSacredNames, transformDeep } from "@/lib/sacred-names";

export function useSacredNames() {
  const { sacredNameStyle, customSacredNames } = useVersion();

  const transform = useCallback(
    (text: string): string =>
      transformSacredNames(text, sacredNameStyle, customSacredNames),
    [sacredNameStyle, customSacredNames]
  );

  const transformData = useCallback(
    <T,>(data: T): T =>
      transformDeep(data, sacredNameStyle, customSacredNames),
    [sacredNameStyle, customSacredNames]
  );

  return { sn: transform, transformData, sacredNameStyle, customSacredNames };
}
