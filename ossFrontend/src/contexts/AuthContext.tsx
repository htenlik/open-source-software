import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { loginUser, registerUser } from "../api/authApi";
import { User, AuthState } from "../types/auth";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: User["role"]) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_STORAGE_KEY = "oss-auth-user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });

  useEffect(() => {
    const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!storedUser) {
      return;
    }

    try {
      const user = JSON.parse(storedUser) as User;
      setAuthState({ user, isAuthenticated: true });
    } catch {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await loginUser(email, password);

    if (!response.success || !response.userId || !response.role) {
      throw new Error(response.message);
    }

    const user: User = {
      id: String(response.userId),
      email,
      name: email.split("@")[0],
      role: response.role,
      createdAt: new Date().toISOString(),
    };

    persistUser(user);
  };

  const register = async (email: string, password: string, name: string, role: User["role"]) => {
    const response = await registerUser(email, password, name, role);

    if (!response.success || !response.userId) {
      throw new Error(response.message);
    }

    const user: User = {
      id: String(response.userId),
      email,
      name,
      role,
      createdAt: new Date().toISOString(),
    };

    persistUser(user);
  };

  const logout = () => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.localStorage.removeItem("oss-auth-token");
    setAuthState({
      user: null,
      isAuthenticated: false,
    });
  };

  const persistUser = (user: User) => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    setAuthState({
      user,
      isAuthenticated: true,
    });
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
