import { LoginResponse } from "@/types/api";

export const AUTH_STORAGE_KEY = "laferre.session";

export interface Session {
  accessToken: string;
  refreshToken: string;
  permissions: string[];
  email: string;
  firstName?: string;
  lastName?: string;
  roleName?: string;
}

interface JwtPayload {
  email?: string;
  firstName?: string;
  lastName?: string;
  roleName?: string;
}

function decodeJwtPayload(token: string): JwtPayload {
  try {
    const base64 = token.split(".")[1]?.replace(/-/g, "+").replace(/_/g, "/");
    if (!base64) return {};
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as JwtPayload;
  } catch {
    return {};
  }
}

export function buildSession(response: LoginResponse, email: string): Session {
  const payload = decodeJwtPayload(response.accessToken);
  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    permissions: response.permissions ?? [],
    email: payload.email ?? email,
    firstName: payload.firstName,
    lastName: payload.lastName,
    roleName: payload.roleName
  };
}

export function readSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    if (!parsed.accessToken || !parsed.refreshToken) return null;
    return {
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      permissions: parsed.permissions ?? [],
      email: parsed.email ?? "",
      firstName: parsed.firstName,
      lastName: parsed.lastName,
      roleName: parsed.roleName
    };
  } catch {
    return null;
  }
}

export function writeSession(session: Session): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function hasPermission(
  session: Session | null,
  permission: string
): boolean {
  return Boolean(session?.permissions.includes(permission));
}
