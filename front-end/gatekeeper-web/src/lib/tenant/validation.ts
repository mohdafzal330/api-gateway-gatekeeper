/**
 * Mirrors RouteRequest / HeaderRuleRequest annotations and RouteService.validate,
 * so tenants get precise feedback before a round trip. The backend still validates.
 * Shared by the route form (client) and the Server Actions.
 */
import { HEADER_ACTIONS, HEADER_DIRECTIONS, HTTP_METHODS, type RouteField, type RouteInput } from "./types";

export const ROUTE_LIMITS = {
  routeId: 100,
  name: 200,
  pathPattern: 500,
  targetBaseUrl: 1000,
  targetPathPrefix: 500,
  headerName: 200,
  headerValue: 2000,
  orgName: 100,
} as const;

/** UI rule for new routes (the backend accepts any non-blank ID): keeps IDs URL- and log-friendly. */
export const ROUTE_ID_PATTERN = /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/;
const HEADER_NAME_PATTERN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/; // RFC 9110 token

export function tenantPathPrefix(slug: string) {
  return `/${slug}/`;
}

/**
 * @param mode "update" skips the route ID format check: the ID can't change after
 * creation, and routes created through the API may predate this UI rule.
 */
export function validateRoute(
  input: RouteInput,
  slug: string,
  mode: "create" | "update" = "create",
): Partial<Record<RouteField, string>> {
  const e: Partial<Record<RouteField, string>> = {};
  const max = (field: keyof typeof ROUTE_LIMITS, value: string) =>
    value.length > ROUTE_LIMITS[field] ? `Use at most ${ROUTE_LIMITS[field]} characters.` : undefined;

  if (!input.name) e.name = "Name is required.";
  else e.name = max("name", input.name);

  if (!input.routeId) e.routeId = "Route ID is required.";
  else if (mode === "create" && !ROUTE_ID_PATTERN.test(input.routeId)) e.routeId = "Use lowercase letters, numbers, and - _ . between them.";
  else e.routeId = max("routeId", input.routeId);

  const prefix = tenantPathPrefix(slug);
  if (!input.pathPattern.startsWith(prefix) || input.pathPattern.length === prefix.length) {
    e.pathPattern = `Add a path after ${prefix}`;
  } else if (/\s/.test(input.pathPattern)) e.pathPattern = "Paths can't contain spaces.";
  else e.pathPattern = max("pathPattern", input.pathPattern);

  if (!input.targetBaseUrl) e.targetBaseUrl = "Upstream URL is required.";
  else if (!isHttpUrl(input.targetBaseUrl)) e.targetBaseUrl = "Use a full http:// or https:// URL.";
  else e.targetBaseUrl = max("targetBaseUrl", input.targetBaseUrl);

  if (!input.targetPathPrefix.startsWith("/")) e.targetPathPrefix = "Must start with /";
  else if (/\s/.test(input.targetPathPrefix)) e.targetPathPrefix = "Paths can't contain spaces.";
  else e.targetPathPrefix = max("targetPathPrefix", input.targetPathPrefix);

  if (input.requestsPerMinute !== null && !(Number.isInteger(input.requestsPerMinute) && input.requestsPerMinute >= 1)) {
    e.requestsPerMinute = "Use a whole number of at least 1, or leave empty for no limit.";
  }
  if (!(Number.isInteger(input.responseTimeoutMs) && input.responseTimeoutMs >= 1)) {
    e.responseTimeoutMs = "Use a whole number of milliseconds (at least 1).";
  }

  if (input.allowedMethods.length === 0) e.allowedMethods = "Allow at least one HTTP method.";
  else if (input.allowedMethods.some((m) => !HTTP_METHODS.includes(m))) e.allowedMethods = "Unsupported HTTP method.";

  input.headerRules.forEach((rule, i) => {
    if (!HEADER_DIRECTIONS.includes(rule.direction) || !HEADER_ACTIONS.includes(rule.action)) {
      e.headerRules = "Header rules must be Request/Response and Add/Remove.";
    }
    if (!rule.headerName) e[`headerRules.${i}.headerName`] = "Header name is required.";
    else if (!HEADER_NAME_PATTERN.test(rule.headerName)) e[`headerRules.${i}.headerName`] = "Not a valid header name.";
    else if (rule.headerName.length > ROUTE_LIMITS.headerName) e[`headerRules.${i}.headerName`] = "Too long.";

    if (rule.action === "ADD" && !rule.headerValue?.trim()) e[`headerRules.${i}.headerValue`] = "A value is required when adding a header.";
    else if ((rule.headerValue?.length ?? 0) > ROUTE_LIMITS.headerValue) e[`headerRules.${i}.headerValue`] = "Too long.";
  });

  for (const key of Object.keys(e) as RouteField[]) if (!e[key]) delete e[key];
  return e;
}

export function validateOrganizationName(name: string): string | undefined {
  if (!name) return "Name is required.";
  if (name.length > ROUTE_LIMITS.orgName) return `Use at most ${ROUTE_LIMITS.orgName} characters.`;
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && !!url.hostname;
  } catch {
    return false;
  }
}
