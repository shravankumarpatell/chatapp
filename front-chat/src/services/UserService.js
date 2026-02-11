import { httpClient } from "../config/AxiosHelper";

export const signupApi = async (user) => {
  const response = await httpClient.post("/api/auth/signup", user);
  return response.data;
};

export const loginApi = async (userData) => {
  const response = await httpClient.post("/api/auth/login", userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await httpClient.get("/api/auth/me");
  return response.data;
};
