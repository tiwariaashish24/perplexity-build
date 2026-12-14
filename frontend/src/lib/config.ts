const localBackendUrl = "http://localhost:3000";
const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL;

export const BACKEND_URL = (
  configuredBackendUrl ?? (import.meta.env.DEV ? localBackendUrl : "")
).replace(/\/+$/, "");