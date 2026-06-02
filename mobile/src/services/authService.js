import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "./api";

// Storage helpers
export async function saveAuthData(token, user) {
  await AsyncStorage.setItem("token", token);
  await AsyncStorage.setItem("user", JSON.stringify(user));
}

export async function getStoredUser() {
  const user = await AsyncStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

export async function getStoredToken() {
  return await AsyncStorage.getItem("token");
}

export async function clearAuthData() {
  await AsyncStorage.removeItem("token");
  await AsyncStorage.removeItem("user");
}

// Auth Part
export async function registerUser(data) {
  const response = await api.post("/auth/register", {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    countryCode: data.countryCode,
    phone: data.phone,
    password: data.password,
  });
  return response.data;
}

export async function loginUser(email, password) {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
}

export async function logoutUser() {
  const response = await api.post("/auth/logout");
  await clearAuthData();
  return response.data;
}

// GET /auth/me
export async function fetchMe() {
  const response = await api.get("/auth/me");
  return response.data;
}

// GET /users/profile
export async function getProfile() {
  const response = await api.get("/users/profile");
  return response.data;
}

// PUT /users/profile
export async function updateProfile(data) {
  const response = await api.put("/users/profile", data);
  // Keep AsyncStorage in sync with the latest user object
  if (response.data?.user) {
    await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
}

// DELETE /users/profile
export async function deleteAccount() {
  const response = await api.delete("/users/profile");
  await clearAuthData();
  return response.data;
}

export async function changePassword(
  currentPassword,
  newPassword,
  confirmPassword,
) {
  const response = await api.put("/auth/change-password", {
    currentPassword,
    newPassword,
    confirmPassword,
  });
  return response.data;
}

// Upload a profile photo
export async function uploadProfilePhoto(localUri) {
  const formData = new FormData();
  const filename = localUri.split("/").pop();
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : "image/jpeg";

  formData.append("photo", { uri: localUri, name: filename, type });

  const response = await api.post("/users/profile/photo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (response.data?.user) {
    await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
  }

  return response.data;
}

// Remove the profile photo
export const deleteProfilePhoto = async () => {
  const { data } = await api.delete("/users/profile/photo");
  return data;
};

// GET /users/goals
export async function getGoals() {
  const response = await api.get("/users/goals");
  return response.data;
}

// PUT /users/goals
export async function updateGoals(goals) {
  const response = await api.put("/users/goals", goals);
  return response.data;
}

// GET /users/sleep
export async function getSleepSchedule() {
  const response = await api.get("/users/sleep");
  return response.data; // { sleepSchedules: [...] }
}

// PUT /users/sleep
export async function updateSleepSchedule(sleepData) {
  const response = await api.put("/users/sleep", sleepData);
  return response.data;
}

// DELETE /users/sleep/:id
export async function deleteSleepSchedule(id) {
  const response = await api.delete(`/users/sleep/${id}`);
  return response.data;
}
