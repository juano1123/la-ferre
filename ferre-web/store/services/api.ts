import {
  buildSession,
  clearSession,
  readSession,
  Session,
  writeSession
} from "@/store/auth";
import { LoginResponse } from "@/types/api";
import {
  BaseQueryFn,
  createApi,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError
} from "@reduxjs/toolkit/query/react";

const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers) => {
    const session = readSession();
    if (session?.accessToken)
      headers.set("authorization", `Bearer ${session.accessToken}`);
    return headers;
  }
});

function isAuthRequest(args: string | FetchArgs): boolean {
  const url = typeof args === "string" ? args : args.url;
  return url.includes("/auth/login") || url.includes("/auth/refresh-token");
}

async function refreshSession(): Promise<Session | null> {
  const session = readSession();
  if (!session?.refreshToken) return null;

  try {
    const response = await fetch(`${baseUrl}/auth/refresh-token`, {
      method: "GET",
      headers: { Authorization: `Bearer ${session.refreshToken}` }
    });
    if (!response.ok) return null;

    const data = (await response.json()) as LoginResponse;
    if (!data.accessToken) return null;

    const nextSession: Session = {
      ...session,
      ...buildSession(data, session.email),
      email: session.email
    };
    writeSession(nextSession);
    return nextSession;
  } catch {
    return null;
  }
}

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401 && !isAuthRequest(args)) {
    const refreshed = await refreshSession();
    if (refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      clearSession();
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
      ) {
        window.location.assign("/login");
      }
    }
  }

  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Article",
    "Category",
    "Customer",
    "StockMovement",
    "StockBalance",
    "Session"
  ],
  endpoints: () => ({})
});
