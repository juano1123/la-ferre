import { api } from "./api";

export const TodosService = api
  .enhanceEndpoints({ addTagTypes: ["Todo"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getTodos: builder.query({
        query: () => `todos`,
        providesTags: ["Todo"]
      }),
      addTodo: builder.mutation({
        query: ({ title, completed }) => {
          return {
            url: "todos",
            method: "POST",
            body: { title, completed }
          };
        },
        invalidatesTags: ["Todo"]
      }),
      deleteTodo: builder.mutation({
        query: ({ _id }) => {
          return {
            url: "todos",
            method: "DELETE",
            body: { _id }
          };
        },
        invalidatesTags: ["Todo"]
      }),
      updateTodo: builder.mutation({
        query: ({ _id, ...todo }) => {
          return {
            url: "todos",
            method: "PUT",
            body: { _id, todo }
          };
        },
        invalidatesTags: ["Todo"]
      })
    })
  });

export const {
  useGetTodosQuery,
  useAddTodoMutation,
  useDeleteTodoMutation,
  useUpdateTodoMutation
} = TodosService;
