// NewsService — lectura de noticias (todos los roles con acceso a la seccion).
import { http } from "./http";

export const newsService = {
  /** @returns {Promise<Array<{id:string,title:string,summary:string,body:string,link:string,publishedAt:string}>>} */
  getAll: () => http.get("/news")
};
