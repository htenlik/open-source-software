import { createContext, useContext, useState, ReactNode } from "react";
import { User, AuthState } from "../types/auth";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: User["role"]) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });

  const login = async (email: string, password: string) => {
    // Mock login - in production, this would call your backend API
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // Predefined demo accounts
    let mockUser: User;
    
    if (email === "admin@ossquality.com") {
      mockUser = {
        id: "admin-001",
        email: "admin@ossquality.com",
        name: "Admin User",
        role: "admin",
        createdAt: new Date(),
      };
    } else if (email === "expert@ossquality.com") {
      mockUser = {
        id: "expert-001",
        email: "expert@ossquality.com",
        name: "Expert User",
        role: "expert",
        createdAt: new Date(),
      };
    } else if (email === "user@ossquality.com") {
      mockUser = {
        id: "user-001",
        email: "user@ossquality.com",
        name: "Non-Expert User",
        role: "non-expert",
        createdAt: new Date(),
      };
    } else {
      mockUser = {
        id: "user-" + Date.now(),
        email,
        name: email.split("@")[0],
        role: "expert",
        createdAt: new Date(),
      };
    }

    setAuthState({
      user: mockUser,
      isAuthenticated: true,
    });
  };

  const register = async (email: string, password: string, name: string, role: User["role"]) => {
    // Mock registration - in production, this would call your backend API
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const mockUser: User = {
      id: "user-" + Date.now(),
      email,
      name,
      role,
      createdAt: new Date(),
    };

    setAuthState({
      user: mockUser,
      isAuthenticated: true,
    });
  };

  const logout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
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
