import { cacheLife } from "next/cache";

export type PlatformStat = {
  label: string;
  value: number;
  /** Formatting hint for the counter. */
  format: "compact" | "percent" | "ms" | "integer";
  hint: string;
};

/**
 * Public platform numbers shown on the home page.
 *
 * PLACEHOLDER: these are sample figures. Replace the body with a call to the
 * analytics-service once it exposes a public stats endpoint. The function is
 * cached for an hour, so the home page stays static and fast regardless of
 * how slow that endpoint is.
 */
export async function getPlatformStats(): Promise<PlatformStat[]> {
  "use cache";
  cacheLife("hours");

  return [
    { label: "Requests served", value: 48_200_000_000, format: "compact", hint: "all-time, across every tenant" },
    { label: "Requests today", value: 182_400_000, format: "compact", hint: "rolling 24 hours" },
    { label: "Gateway overhead", value: 3.8, format: "ms", hint: "p99 added latency" },
    { label: "Uptime", value: 99.99, format: "percent", hint: "trailing 12 months" },
  ];
}
