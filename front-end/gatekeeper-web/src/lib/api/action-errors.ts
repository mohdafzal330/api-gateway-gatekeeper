import "server-only";
import { ApiError } from "./client";
import type { ActionState } from "./action-state";

export type { ActionState };

/** Maps a backend message to the form field it is about, e.g. [/username/i, "username"]. Checked in order. */
export type FieldMatcher<F extends string> = readonly [RegExp, F];

type Options<F extends string> = {
  /** Applied to 400 and 409 messages, so the error shows next to its field. */
  fields?: readonly FieldMatcher<F>[];
  notFound?: string;
  forbidden?: string;
};

/**
 * Converts an error from apiFetch into form feedback for a Server Action.
 * Anything that isn't an ApiError (e.g. Next.js redirects) is rethrown.
 */
export function toActionState<F extends string>(error: unknown, options: Options<F> = {}): ActionState<F> {
  if (!(error instanceof ApiError)) throw error;
  const at = Date.now();
  const { message, status } = error;

  if (error.isNetworkError) return { error: message, at };

  if (status === 400 || status === 409) {
    const field = options.fields?.find(([pattern]) => pattern.test(message))?.[1];
    if (field) return { fieldErrors: { [field]: message } as Partial<Record<F, string>>, at };
    if (status === 409) return { error: message, at };
    return { error: message && message !== "Bad Request" ? message : "Please check the form and try again.", at };
  }
  if (status === 404) return { error: options.notFound ?? "This item no longer exists. Refresh the page.", at };
  if (status === 403) return { error: options.forbidden ?? "You don't have permission to do that.", at };
  return { error: "Something went wrong on our side. Please try again.", at };
}
