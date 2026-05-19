import { apiClient } from "./apiClient";
import { UserRole } from "../types/auth";

export type LoginResponse = {
  success: boolean;
  userId: number | null;
  role: UserRole | null;
  message: string;
};

export type RegisterResponse = {
  success: boolean;
  userId: number | null;
  message: string;
};

export async function loginUser(email: string, password: string) {
  return apiClient<LoginResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export async function registerUser(
  email: string,
  password: string,
  username: string,
  role: UserRole
) {
  return apiClient<RegisterResponse>("/auth/register", {
    method: "POST",
    body: { email, password, username, role },
  });
}
