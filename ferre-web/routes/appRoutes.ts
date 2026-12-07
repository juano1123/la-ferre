/* eslint-disable import/no-anonymous-default-export */

import { memoize } from "@/utils/memoize";

export default {
  rootPath: () => "/",
  articlesPath: () => "/articulos",
  categoriesPath: () => "/categorias",
  customersPath: () => "/clientes",
  movementsPath: () => "/movimientos",
  loginPath: () => "/login",

  /* examples */
  todosPath: () => "/todos",
  exampleRouteWithAppRouter: () => "/example",
  exampleDynamicRouteWithParam: memoize((param: string) => `/route/${param}/`)
};
