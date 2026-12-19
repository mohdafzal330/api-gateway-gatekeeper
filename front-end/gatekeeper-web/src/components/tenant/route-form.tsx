"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import { createRouteAction, updateRouteAction } from "@/app/(console)/tenant/actions";
import { Button, buttonClass } from "@/components/ui/button";
import { Alert, Field, Spinner, Switch, errorProps, inputClass } from "@/components/ui/form";
import { Card } from "@/components/shared/page-header";
import {
  HTTP_METHODS,
  type ActionState,
  type HeaderAction,
  type HeaderDirection,
  type HttpMethod,
  type Route,
  type RouteField,
  type RouteInput,
} from "@/lib/tenant/types";
import { ROUTE_LIMITS, tenantPathPrefix, validateRoute } from "@/lib/tenant/validation";
import { MethodBadge } from "./method-badge";

type Errors = Partial<Record<RouteField, string>>;

/** Form state: numbers stay strings while typing; rules carry a client-only key for React lists. */
type RuleDraft = { key: number; direction: HeaderDirection; action: HeaderAction; headerName: string; headerValue: string };
type Draft = {
  routeId: string;
  name: string;
  /** The part after /{slug}/. */
  pathSuffix: string;
  targetBaseUrl: string;
  targetPathPrefix: string;
  requestsPerMinute: string;
  responseTimeoutMs: string;
  idempotencyEnabled: boolean;
  active: boolean;
  allowedMethods: HttpMethod[];
  headerRules: RuleDraft[];
  /** Next React key for a new rule. Kept in state (not a module counter) so server and client render the same ids. */
  nextRuleKey: number;
};

function toDraft(route: Route | undefined, slug: string): Draft {
  const prefix = tenantPathPrefix(slug);
  return {
    routeId: route?.routeId ?? "",
    name: route?.name ?? "",
    pathSuffix: route ? (route.pathPattern.startsWith(prefix) ? route.pathPattern.slice(prefix.length) : route.pathPattern) : "",
    targetBaseUrl: route?.targetBaseUrl ?? "",
    targetPathPrefix: route?.targetPathPrefix ?? "/",
    requestsPerMinute: route?.requestsPerMinute != null ? String(route.requestsPerMinute) : "",
    responseTimeoutMs: String(route?.responseTimeoutMs ?? 10000),
    idempotencyEnabled: route?.idempotencyEnabled ?? false,
    active: route?.active ?? true,
    allowedMethods: route ? [...route.allowedMethods] : ["GET"],
    nextRuleKey: route?.headerRules.length ?? 0,
    headerRules: (route?.headerRules ?? []).map((r, i) => ({
      key: i,
      direction: r.direction,
      action: r.action,
      headerName: r.headerName,
      headerValue: r.headerValue ?? "",
    })),
  };
}

function toInput(d: Draft, slug: string): RouteInput {
  return {
    routeId: d.routeId.trim(),
    name: d.name.trim(),
    pathPattern: tenantPathPrefix(slug) + d.pathSuffix.trim().replace(/^\/+/, ""),
    targetBaseUrl: d.targetBaseUrl.trim(),
    targetPathPrefix: d.targetPathPrefix.trim(),
    requestsPerMinute: d.requestsPerMinute.trim() === "" ? null : Number(d.requestsPerMinute),
    responseTimeoutMs: Number(d.responseTimeoutMs),
    idempotencyEnabled: d.idempotencyEnabled,
    active: d.active,
    allowedMethods: d.allowedMethods,
    headerRules: d.headerRules.map((r) => ({
      direction: r.direction,
      action: r.action,
      headerName: r.headerName.trim(),
      headerValue: r.action === "REMOVE" ? null : r.headerValue,
    })),
  };
}

/** Lowercase, hyphenated suggestion for the route ID based on the name. */
function suggestRouteId(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, ROUTE_LIMITS.routeId);
}

export function RouteForm({ slug, route }: { slug: string; route?: Route }) {
  const mode = route ? "update" : "create";
  const action = useMemo(
    () => (route ? updateRouteAction.bind(null, route.id) : createRouteAction),
    [route],
  );
  const [state, submit, pending] = useActionState<ActionState<RouteField>, RouteInput>(action, {});
  const [draft, setDraft] = useState(() => toDraft(route, slug));
  const [clientErrors, setClientErrors] = useState<Errors | null>(null);
  const [routeIdTouched, setRouteIdTouched] = useState(!!route);
  const formRef = useRef<HTMLFormElement>(null);

  const errors: Errors = clientErrors ?? state.fieldErrors ?? {};
  const prefix = tenantPathPrefix(slug);

  // On edit, the route's live status is managed by the toggle in the page header (PATCH),
  // so the PUT always sends the latest server value rather than a stale copy.
  const input = toInput(route ? { ...draft, active: route.active } : draft, slug);
  const baseline = useMemo(() => (route ? JSON.stringify(toInput(toDraft(route, slug), slug)) : null), [route, slug]);
  const inputJson = JSON.stringify(input);
  const dirty = baseline !== null && inputJson !== baseline;

  // Keep the draft in step with the server. Next.js keeps visited pages mounted, and the
  // route can change elsewhere (restoring a version, another tab or admin). When the saved
  // configuration changes: adopt it if the user has no unsaved edits, otherwise keep their
  // edits and warn, so a save never silently overwrites the newer configuration.
  // (Adjusting state during render is React's recommended pattern for syncing to props.)
  const [syncedBaseline, setSyncedBaseline] = useState(baseline);
  const [changedElsewhere, setChangedElsewhere] = useState(false);
  if (route && baseline !== syncedBaseline) {
    setSyncedBaseline(baseline);
    if (inputJson === baseline) {
      setChangedElsewhere(false); // our own save, or identical values
    } else if (inputJson === syncedBaseline) {
      setDraft(toDraft(route, slug)); // no local edits: take the latest
      setChangedElsewhere(false);
    } else {
      setChangedElsewhere(true);
    }
  }

  function loadLatest() {
    if (!route) return;
    setDraft(toDraft(route, slug));
    setClientErrors(null);
    setChangedElsewhere(false);
  }

  // Move focus to the first invalid field after a failed submit.
  useEffect(() => {
    if (!state.fieldErrors && !clientErrors) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus();
  }, [state, clientErrors]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function updateRule(key: number, patch: Partial<RuleDraft>) {
    setDraft((d) => ({ ...d, headerRules: d.headerRules.map((r) => (r.key === key ? { ...r, ...patch } : r)) }));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validateRoute(input, slug, mode);
    if (Object.keys(found).length) {
      setClientErrors(found);
      return;
    }
    setClientErrors(null);
    startTransition(() => submit(input));
  }

  const toggleMethod = (m: HttpMethod) =>
    update("allowedMethods", draft.allowedMethods.includes(m) ? draft.allowedMethods.filter((x) => x !== m) : [...draft.allowedMethods, m]);

  const showSaved = state.ok && !dirty;
  const generalError = clientErrors ? "Fix the highlighted fields." : state.error;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6 pb-24">
      {changedElsewhere && dirty && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          <span className="flex-1">
            This route was changed elsewhere (now v{route?.configurationVersion}) while you were editing. Saving will replace
            those changes with yours.
          </span>
          <Button type="button" variant="secondary" onClick={loadLatest}>
            Load latest
          </Button>
        </div>
      )}
      {generalError && <Alert>{generalError}</Alert>}
      {showSaved && <Alert tone="success">Saved. The gateway now uses configuration version {route?.configurationVersion}.</Alert>}

      <Card title="Basics" description="How this route is identified in the console and in gateway logs.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="route-name" label="Name" error={errors.name}>
            <input
              id="route-name"
              value={draft.name}
              onChange={(e) => {
                update("name", e.target.value);
                if (!routeIdTouched) update("routeId", suggestRouteId(e.target.value));
              }}
              maxLength={ROUTE_LIMITS.name}
              placeholder="Orders API"
              autoFocus={!route}
              className={inputClass(!!errors.name)}
              {...errorProps("route-name", errors.name)}
            />
          </Field>
          <Field
            id="route-id"
            label="Route ID"
            error={errors.routeId}
            hint={route ? "Route IDs can't be changed after creation." : "Unique in your organization. Can't be changed later."}
          >
            <input
              id="route-id"
              value={draft.routeId}
              onChange={(e) => {
                setRouteIdTouched(true);
                update("routeId", e.target.value.toLowerCase());
              }}
              readOnly={!!route}
              maxLength={ROUTE_LIMITS.routeId}
              placeholder="orders-api"
              spellCheck={false}
              autoCapitalize="none"
              className={`${inputClass(!!errors.routeId)} font-mono ${route ? "cursor-not-allowed opacity-70" : ""}`}
              {...errorProps("route-id", errors.routeId)}
            />
          </Field>
        </div>
      </Card>

      <Card title="Matching" description="Which incoming requests this route handles.">
        <div className="space-y-5">
          <Field
            id="route-path"
            label="Path pattern"
            error={errors.pathPattern}
            hint={<>The public path clients call. It must stay under your organization prefix <code className="font-mono">{prefix}</code>.</>}
          >
            <div className="flex">
              <span className="inline-flex items-center rounded-l-xl border border-r-0 border-contrast/10 bg-contrast/[0.04] px-3 font-mono text-sm text-muted">
                {prefix}
              </span>
              <input
                id="route-path"
                value={draft.pathSuffix}
                onChange={(e) => update("pathSuffix", e.target.value.replace(/^\/+/, ""))}
                maxLength={ROUTE_LIMITS.pathPattern - prefix.length}
                placeholder="orders/**"
                spellCheck={false}
                autoCapitalize="none"
                className={`${inputClass(!!errors.pathPattern)} rounded-l-none font-mono`}
                {...errorProps("route-path", errors.pathPattern)}
              />
            </div>
          </Field>

          <div>
            <p id="methods-label" className="mb-2 text-sm font-medium text-fg-strong">Allowed methods</p>
            <div
              role="group"
              aria-labelledby="methods-label"
              aria-describedby="methods-help"
              tabIndex={-1}
              data-invalid={!!errors.allowedMethods}
              className="flex flex-wrap gap-2 rounded-lg outline-none"
            >
              {HTTP_METHODS.map((m) => {
                const on = draft.allowedMethods.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleMethod(m)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-brand-400 ${
                      on
                        ? "border-brand-400/60 bg-brand-500/10 text-accent"
                        : "border-contrast/10 text-subtle hover:border-contrast/25 hover:text-fg"
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
            {errors.allowedMethods ? (
              <p id="methods-help" role="alert" className="mt-2 text-xs text-rose-600 dark:text-rose-300">{errors.allowedMethods}</p>
            ) : (
              <p id="methods-help" className="mt-2 text-xs text-subtle">Requests with any other method are rejected by the gateway.</p>
            )}
          </div>
        </div>
      </Card>

      <Card title="Upstream" description="Where matching requests are forwarded.">
        <div className="grid gap-5 sm:grid-cols-[1fr_220px]">
          <Field id="route-target" label="Target base URL" error={errors.targetBaseUrl}>
            <input
              id="route-target"
              type="url"
              value={draft.targetBaseUrl}
              onChange={(e) => update("targetBaseUrl", e.target.value)}
              maxLength={ROUTE_LIMITS.targetBaseUrl}
              placeholder="https://orders.internal.acme.com"
              spellCheck={false}
              autoCapitalize="none"
              className={`${inputClass(!!errors.targetBaseUrl)} font-mono`}
              {...errorProps("route-target", errors.targetBaseUrl)}
            />
          </Field>
          <Field id="route-target-prefix" label="Target path prefix" error={errors.targetPathPrefix}>
            <input
              id="route-target-prefix"
              value={draft.targetPathPrefix}
              onChange={(e) => update("targetPathPrefix", e.target.value)}
              maxLength={ROUTE_LIMITS.targetPathPrefix}
              placeholder="/v1"
              spellCheck={false}
              autoCapitalize="none"
              className={`${inputClass(!!errors.targetPathPrefix)} font-mono`}
              {...errorProps("route-target-prefix", errors.targetPathPrefix)}
            />
          </Field>
        </div>

        <div className="mt-5 rounded-xl border border-contrast/[0.06] bg-contrast/[0.02] p-4">
          <p className="text-xs font-medium tracking-wide text-subtle uppercase">Preview</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs">
            <span className="flex gap-1">
              {draft.allowedMethods.length ? draft.allowedMethods.map((m) => <MethodBadge key={m} method={m} />) : <span className="text-faint">no methods</span>}
            </span>
            <span className="text-fg-strong">{input.pathPattern}</span>
            <span className="text-faint">→</span>
            <span className="break-all text-muted">
              {(draft.targetBaseUrl.trim() || "https://…").replace(/\/+$/, "")}
              {draft.targetPathPrefix.trim() === "/" ? "" : draft.targetPathPrefix.trim()}
            </span>
          </div>
        </div>
      </Card>

      <Card title="Traffic policy">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="route-rpm" label="Rate limit (requests / minute)" error={errors.requestsPerMinute} hint="Leave empty for no limit.">
            <input
              id="route-rpm"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={draft.requestsPerMinute}
              onChange={(e) => update("requestsPerMinute", e.target.value)}
              placeholder="Unlimited"
              className={inputClass(!!errors.requestsPerMinute)}
              {...errorProps("route-rpm", errors.requestsPerMinute)}
            />
          </Field>
          <Field id="route-timeout" label="Response timeout (ms)" error={errors.responseTimeoutMs} hint="How long the gateway waits for your service.">
            <input
              id="route-timeout"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={draft.responseTimeoutMs}
              onChange={(e) => update("responseTimeoutMs", e.target.value)}
              className={inputClass(!!errors.responseTimeoutMs)}
              {...errorProps("route-timeout", errors.responseTimeoutMs)}
            />
          </Field>
          <Switch
            id="route-idempotency"
            name="idempotencyEnabled"
            checked={draft.idempotencyEnabled}
            onCheckedChange={(v) => update("idempotencyEnabled", v)}
            label="Idempotency"
            description="Enable the gateway's idempotency handling, so retried requests aren't processed twice."
          />
          {!route && (
            <Switch
              id="route-active"
              name="active"
              checked={draft.active}
              onCheckedChange={(v) => update("active", v)}
              label="Active"
              description="Start serving traffic on this route as soon as it's created."
            />
          )}
        </div>
      </Card>

      <HeaderRulesCard
        rules={draft.headerRules}
        errors={errors}
        onAdd={() =>
          setDraft((d) => ({
            ...d,
            nextRuleKey: d.nextRuleKey + 1,
            headerRules: [...d.headerRules, { key: d.nextRuleKey, direction: "REQUEST", action: "ADD", headerName: "", headerValue: "" }],
          }))
        }
        onChange={updateRule}
        onRemove={(key) => update("headerRules", draft.headerRules.filter((r) => r.key !== key))}
      />

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-contrast/[0.08] bg-ink-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-6 py-3">
          {route && <span className="mr-auto text-sm text-subtle">{dirty ? "You have unsaved changes." : "All changes saved."}</span>}
          {route ? (
            <Button type="button" variant="ghost" disabled={!dirty || pending} onClick={loadLatest}>
              Discard
            </Button>
          ) : (
            <Link href="/tenant/routes" className={buttonClass({ variant: "ghost" })}>
              Cancel
            </Link>
          )}
          <Button type="submit" disabled={pending || (!!route && !dirty)}>
            {pending && <Spinner />}
            {route ? "Save changes" : "Create route"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function HeaderRulesCard({
  rules,
  errors,
  onAdd,
  onChange,
  onRemove,
}: {
  rules: RuleDraft[];
  errors: Errors;
  onAdd: () => void;
  onChange: (key: number, patch: Partial<RuleDraft>) => void;
  onRemove: (key: number) => void;
}) {
  return (
    <Card
      title="Header rules"
      description="Add or remove headers on requests sent to your service, or on responses returned to clients."
      actions={
        <Button type="button" variant="secondary" onClick={onAdd}>
          Add rule
        </Button>
      }
    >
      {errors.headerRules && <div className="mb-4"><Alert>{errors.headerRules}</Alert></div>}
      {rules.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted">No header rules. Headers pass through unchanged.</p>
      ) : (
        <ul className="space-y-3">
          {rules.map((rule, i) => {
            const nameError = errors[`headerRules.${i}.headerName`];
            const valueError = errors[`headerRules.${i}.headerValue`];
            const select = `${inputClass()} pr-8`;
            return (
              <li key={rule.key} className="grid gap-3 rounded-xl border border-contrast/[0.06] p-3 sm:grid-cols-[130px_120px_1fr_1fr_auto] sm:items-start">
                <select aria-label={`Rule ${i + 1} direction`} value={rule.direction} onChange={(e) => onChange(rule.key, { direction: e.target.value as HeaderDirection })} className={select}>
                  <option value="REQUEST">Request</option>
                  <option value="RESPONSE">Response</option>
                </select>
                <select aria-label={`Rule ${i + 1} action`} value={rule.action} onChange={(e) => onChange(rule.key, { action: e.target.value as HeaderAction })} className={select}>
                  <option value="ADD">Add</option>
                  <option value="REMOVE">Remove</option>
                </select>
                <div>
                  <input
                    id={`rule-${rule.key}-name`}
                    aria-label={`Rule ${i + 1} header name`}
                    value={rule.headerName}
                    onChange={(e) => onChange(rule.key, { headerName: e.target.value })}
                    maxLength={ROUTE_LIMITS.headerName}
                    placeholder="X-Header-Name"
                    spellCheck={false}
                    className={`${inputClass(!!nameError)} font-mono`}
                    {...errorProps(`rule-${rule.key}-name`, nameError)}
                  />
                  {nameError && <p id={`rule-${rule.key}-name-error`} className="mt-1.5 text-xs text-rose-600 dark:text-rose-300">{nameError}</p>}
                </div>
                <div>
                  <input
                    id={`rule-${rule.key}-value`}
                    aria-label={`Rule ${i + 1} header value`}
                    value={rule.action === "REMOVE" ? "" : rule.headerValue}
                    onChange={(e) => onChange(rule.key, { headerValue: e.target.value })}
                    disabled={rule.action === "REMOVE"}
                    maxLength={ROUTE_LIMITS.headerValue}
                    placeholder={rule.action === "REMOVE" ? "Not needed to remove" : "Value"}
                    spellCheck={false}
                    className={`${inputClass(!!valueError)} font-mono`}
                    {...errorProps(`rule-${rule.key}-value`, valueError)}
                  />
                  {valueError && <p id={`rule-${rule.key}-value-error`} className="mt-1.5 text-xs text-rose-600 dark:text-rose-300">{valueError}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(rule.key)}
                  aria-label={`Remove rule ${i + 1}`}
                  className="flex h-10 items-center justify-center rounded-xl px-3 text-subtle transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden>
                    <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.44c-.8.08-1.57.18-2.35.3a.75.75 0 1 0 .23 1.49l.15-.03.8 10.46A2.75 2.75 0 0 0 7.58 19h4.84a2.75 2.75 0 0 0 2.75-2.6l.8-10.45.15.02a.75.75 0 0 0 .23-1.48c-.78-.12-1.56-.22-2.35-.3v-.44A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.67.03 2.5.08v-.33c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.33C8.33 4.03 9.16 4 10 4Z" clipRule="evenodd" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
