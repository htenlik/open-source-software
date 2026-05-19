export interface User {
  id: string;
  email: string;
  name: string;
  role: "expert" | "non-expert" | "admin";
  createdAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
