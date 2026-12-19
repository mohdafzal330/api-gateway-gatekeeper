/** Result returned by Server Actions to their forms. Safe to import from client components. */
export type ActionState<F extends string = string> = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<F, string>>;
  /** Changes on every submission, so the UI can react to repeated results. */
  at?: number;
};
