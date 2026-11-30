// Servicios protegidos del panel admin (requieren JWT).
import { http } from "./http";

export const faqAdminService = {
  getAll: () => http.get("/admin/faqs", { auth: true }),
  create: (entry) => http.post("/admin/faqs", entry, { auth: true }),
  update: (id, entry) => http.put(`/admin/faqs/${id}`, entry, { auth: true }),
  delete: (id) => http.del(`/admin/faqs/${id}`, { auth: true }),
  reorder: (orderedIds) => http.put("/admin/faqs/reorder", { orderedIds }, { auth: true })
};

export const newsAdminService = {
  create: (entry) => http.post("/admin/news", entry, { auth: true }),
  update: (id, entry) => http.put(`/admin/news/${id}`, entry, { auth: true }),
  delete: (id) => http.del(`/admin/news/${id}`, { auth: true })
};

export const userAdminService = {
  list: () => http.get("/admin/users", { auth: true }),
  create: (entry) => http.post("/admin/users", entry, { auth: true }),
  remove: (username) => http.del(`/admin/users/${encodeURIComponent(username)}`, { auth: true }),
  setEnabled: (username, enabled) =>
    http.put(`/admin/users/${encodeURIComponent(username)}/status`, { enabled }, { auth: true }),
  resend: (username) => http.post(`/admin/users/${encodeURIComponent(username)}/resend`, {}, { auth: true })
};

export const submissionAdminService = {
  list: (nextToken, type) => {
    const qs = new URLSearchParams();
    if (nextToken) qs.set("nextToken", nextToken);
    if (type) qs.set("type", type);
    const q = qs.toString();
    return http.get(`/admin/submissions${q ? `?${q}` : ""}`, { auth: true });
  },
  getDetail: (id) => http.get(`/admin/submissions/${id}`, { auth: true }),
  getDownloadUrl: (id) =>
    http.get(`/admin/submissions/${id}/download`, { auth: true }).then((r) => r.url)
};
