import type { ErrorResponse } from "../types/auth";

const API_BASE_URL = getApiBaseUrl();

function isLocalHost(hostname: string) {
  return (
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1"
  );
}

function isLocalApiUrl(value: string) {
  try {
    return isLocalHost(new URL(value).hostname);
  } catch {
    return false;
  }
}

function getApiBaseUrl() {
  const configuredUrl = import.meta.env.VITE_API_URL;

  if (typeof window === "undefined") {
    return configuredUrl ?? "http://localhost:3000";
  }

  const currentHost = window.location.hostname;
  if (
    configuredUrl &&
    (!isLocalApiUrl(configuredUrl) || isLocalHost(currentHost))
  ) {
    return configuredUrl;
  }

  return `${window.location.protocol}//${currentHost}:3000`;
}

function readErrorMessage(data: unknown) {
  if (typeof data !== "object" || data === null || !("error" in data)) {
    return null;
  }

  const errorResponse = data as ErrorResponse;
  return typeof errorResponse.error === "string" ? errorResponse.error : null;
}

export function apiUrl(path: string) {
  return new URL(path, API_BASE_URL).toString();
}

export async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(apiUrl(path), {
    credentials: "include",
    ...init,
    headers,
    credentials: "include",
  });

  const text = await response.text();
  let data: unknown = {};

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Server returned invalid JSON.");
    }
  }

  if (!response.ok) {
    throw new Error(
      readErrorMessage(data) ?? `Request failed with status ${response.status}`,
    );
  }

  return data as T;
}
