"use client";

import { useMemo, useSyncExternalStore } from "react";
import { mockDb } from "./mock-db";

export function useMockDatabase() {
  const snapshot = useSyncExternalStore(
    mockDb.subscribe,
    mockDb.getSnapshot,
    mockDb.getServerSnapshot,
  );
  return useMemo(() => mockDb.parseSnapshot(snapshot), [snapshot]);
}
