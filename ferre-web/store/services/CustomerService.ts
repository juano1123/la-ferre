import { api } from "@/store/services/api";
import {
  Customer,
  CustomerDetail,
  CustomerInput,
  CustomerUpdateInput,
  PageQuery,
  Paginated
} from "@/types/api";

export const customerApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCustomers: builder.query<Paginated<Customer>, PageQuery | void>({
      query: (params) => ({ url: "/customer", params: params ?? {} }),
      providesTags: ["Customer"]
    }),
    getCustomer: builder.query<CustomerDetail, string>({
      query: (id) => `/customer/${id}`,
      providesTags: ["Customer"]
    }),
    createCustomer: builder.mutation<Customer, CustomerInput>({
      query: (body) => ({ url: "/customer", method: "POST", body }),
      invalidatesTags: ["Customer"]
    }),
    updateCustomer: builder.mutation<
      Customer,
      { id: string; body: CustomerUpdateInput }
    >({
      query: ({ id, body }) => ({
        url: `/customer/${id}`,
        method: "PATCH",
        body
      }),
      invalidatesTags: ["Customer", "StockMovement"]
    }),
    deleteCustomer: builder.mutation<Customer, string>({
      query: (id) => ({ url: `/customer/${id}`, method: "DELETE" }),
      invalidatesTags: ["Customer", "StockMovement"]
    })
  })
});

export const {
  useGetCustomersQuery,
  useGetCustomerQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation
} = customerApi;
