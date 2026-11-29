"use client";

import { useCallback, useEffect, useState } from "react";
import { storeDatabase } from "@/lib/database/client";
import type { StoreDatabaseSnapshot, StoreSnapshot } from "@/lib/database/types";
import { mockDb } from "@/lib/mock-db";

const fallbackSnapshot: StoreSnapshot = {
  products: mockDb.products.findAll(),
  categories: mockDb.categories.findAll(),
  orders: mockDb.orders.findAll(),
  settings: mockDb.settings.get(),
};

export function useStoreDatabase() {
  const [snapshot, setSnapshot] = useState<StoreSnapshot>(fallbackSnapshot);

  const refresh = useCallback(async () => {
    storeDatabase
      .getSnapshot()
      .then((nextSnapshot) => {
        setSnapshot(nextSnapshot);
      })
      .catch(() => {
        // Keep the demo snapshot available until a database request succeeds.
      });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    ...snapshot,
    refresh,
  } satisfies StoreDatabaseSnapshot;
}

export function useMockDatabase(): StoreDatabaseSnapshot {
  return useStoreDatabase();
}
