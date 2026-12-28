export type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};
