import { api } from "@/store/services/api";
import {
  Category,
  CategoryInput,
  CategoryTreeNode,
  CategoryUpdateInput,
  PageQuery,
  Paginated
} from "@/types/api";

export const categoryApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<Paginated<Category>, PageQuery | void>({
      query: (params) => ({ url: "/category", params: params ?? {} }),
      providesTags: ["Category"]
    }),
    getCategoryTree: builder.query<CategoryTreeNode[], void>({
      query: () => "/category/tree",
      providesTags: ["Category"]
    }),
    createCategory: builder.mutation<Category, CategoryInput>({
      query: (body) => ({ url: "/category", method: "POST", body }),
      invalidatesTags: ["Category"]
    }),
    updateCategory: builder.mutation<
      Category,
      { id: string; body: CategoryUpdateInput }
    >({
      query: ({ id, body }) => ({
        url: `/category/${id}`,
        method: "PATCH",
        body
      }),
      invalidatesTags: ["Category", "Article"]
    }),
    deleteCategory: builder.mutation<Category, string>({
      query: (id) => ({ url: `/category/${id}`, method: "DELETE" }),
      invalidatesTags: ["Category"]
    })
  })
});

export const {
  useGetCategoriesQuery,
  useGetCategoryTreeQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation
} = categoryApi;
