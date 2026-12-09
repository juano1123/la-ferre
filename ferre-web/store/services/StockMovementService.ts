import { api } from "@/store/services/api";
import {
  Paginated,
  StockMovement,
  StockMovementInput,
  StockMovementQuery
} from "@/types/api";

export const stockMovementApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getStockMovements: builder.query<
      Paginated<StockMovement>,
      StockMovementQuery | void
    >({
      query: (params) => ({ url: "/stock-movement", params: params ?? {} }),
      providesTags: ["StockMovement"]
    }),
    createStockMovement: builder.mutation<StockMovement, StockMovementInput>({
      query: (body) => ({ url: "/stock-movement", method: "POST", body }),
      invalidatesTags: ["StockMovement", "Article", "StockBalance", "Customer"]
    })
  })
});

export const { useGetStockMovementsQuery, useCreateStockMovementMutation } =
  stockMovementApi;
