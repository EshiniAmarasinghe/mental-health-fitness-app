import api from "./api";

export const moodApi = {
  getMoods: () => api.get("/moods").then((res) => res.data),

  createMood: (payload) => api.post("/moods", payload).then((res) => res.data),

  updateMood: (id, payload) =>
    api.put(`/moods/${id}`, payload).then((res) => res.data),

  deleteMood: (id) => api.delete(`/moods/${id}`).then((res) => res.data),
};
