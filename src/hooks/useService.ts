import { useMemo } from "react";
import { ServiceContainer } from "../strategies/container";

export function useService<T>(key: string): T {
  return useMemo(() => ServiceContainer.getInstance().resolve<T>(key), [key]);
}
