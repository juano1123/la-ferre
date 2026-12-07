import { api } from "@/store/services/api";
import {
  Article,
  ArticleInput,
  ArticleQuery,
  ArticleUpdateInput,
  PageQuery,
  Paginated,
  StockBalance
} from "@/types/api";

export const articleApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getArticles: builder.query<Paginated<Article>, ArticleQuery | void>({
      query: (params) => ({ url: "/article", params: params ?? {} }),
      providesTags: ["Article"]
    }),
    getLowStockArticles: builder.query<Paginated<Article>, PageQuery | void>({
      query: (params) => ({ url: "/article/low-stock", params: params ?? {} }),
      providesTags: ["Article"]
    }),
    getArticle: builder.query<Article, string>({
      query: (id) => `/article/${id}`,
      providesTags: ["Article"]
    }),
    getStockBalance: builder.query<StockBalance, void>({
      query: () => "/article/stock-balance",
      providesTags: ["StockBalance"]
    }),
    createArticle: builder.mutation<Article, ArticleInput>({
      query: (body) => ({ url: "/article", method: "POST", body }),
      invalidatesTags: ["Article", "StockBalance"]
    }),
    updateArticle: builder.mutation<
      Article,
      { id: string; body: ArticleUpdateInput }
    >({
      query: ({ id, body }) => ({
        url: `/article/${id}`,
        method: "PATCH",
        body
      }),
      invalidatesTags: ["Article", "StockBalance"]
    }),
    deleteArticle: builder.mutation<Article, string>({
      query: (id) => ({ url: `/article/${id}`, method: "DELETE" }),
      invalidatesTags: ["Article", "StockBalance", "StockMovement"]
    })
  })
});

export const {
  useGetArticlesQuery,
  useGetLowStockArticlesQuery,
  useGetArticleQuery,
  useGetStockBalanceQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation
} = articleApi;
