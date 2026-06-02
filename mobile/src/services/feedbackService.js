import api from "./api";

export async function submitFeedback({ rating, category, message, name }) {
  const response = await api.post("/feedback", {
    rating,
    category,
    message,
    name: name ?? "",
  });
  return response.data; // { success, feedback }
}

export async function getPublicFeedback({ category, sort } = {}) {
  const params = new URLSearchParams({ sort: sort ?? "-createdAt" });
  if (category && category !== "all") params.append("category", category);

  const response = await api.get(`/feedback/public?${params.toString()}`);
  return response.data; // { success, count, avgRating, distribution, feedback }
}

export async function getMyFeedback() {
  const response = await api.get("/feedback/mine");
  return response.data; // { success, feedback }
}

export async function deleteMyFeedback() {
  const response = await api.delete("/feedback/mine");
  return response.data; // { success, message }
}
