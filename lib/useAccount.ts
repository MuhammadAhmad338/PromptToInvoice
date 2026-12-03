"use client";

import { useCallback, useEffect, useState } from "react";
import { ENTITLEMENTS, type AccountInfo } from "@/lib/plans";

/** While loading we assume Starter, so nothing paid flashes on screen. */
export const STARTER_INFO: AccountInfo = {
  plan: "starter",
  planName: "Starter",
  role: "none",
  entitlements: ENTITLEMENTS.starter,
  usage: { used: 0, limit: ENTITLEMENTS.starter.monthlyInvoiceLimit, month: "" },
};

export function useAccount() {
  const [account, setAccount] = useState<AccountInfo | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/account", { cache: "no-store" });
      if (res.ok) setAccount((await res.json()) as AccountInfo);
    } catch {
      /* keep the previous value */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/account", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<AccountInfo>) : null))
      .then((info) => {
        if (!cancelled && info) setAccount(info);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return { account: account ?? STARTER_INFO, loaded: account !== null, refresh, setAccount };
}
