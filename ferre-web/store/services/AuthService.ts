import { api } from "@/store/services/api";
import { LoginRequest, LoginResponse } from "@/types/api";

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({ url: "/auth/login", method: "POST", body })
    }),
    logout: builder.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "PUT" })
    })
  })
});

export const { useLoginMutation, useLogoutMutation } = authApi;
