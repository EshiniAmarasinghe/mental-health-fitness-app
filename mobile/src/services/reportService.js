import api from "./api";

export async function getMoodReport(period = "weekly") {
  const res = await api.get("/reports/mood", { params: { period } });
  return res.data.report;
}

export async function getWorkoutReport(period = "weekly") {
  const res = await api.get("/reports/workout", { params: { period } });
  return res.data.report;
}

export async function getDietReport(period = "weekly") {
  const res = await api.get("/reports/diet", { params: { period } });
  return res.data.report;
}

export async function getDashboardSummary() {
  const res = await api.get("/reports/dashboard");
  return res.data.summary;
}

// Goal-model weekly snapshot  — ?start=YYYY-MM-DD  (optional)
export async function getWeeklyReport(startDate) {
  const params = startDate ? { start: startDate } : {};
  const res = await api.get("/reports/weekly", { params });
  return res.data.report;
}

export async function getReportHistory() {
  const res = await api.get("/reports/history");
  return res.data;
}
