type QueryValue = string | string[] | undefined;

/** Turns `?q=a&q=b` into "a,b", the same as `?q=a,b`. */
export const getQueryValue = (value: QueryValue) =>
  (Array.isArray(value) ? value.join(",") : (value ?? "")).trim();
