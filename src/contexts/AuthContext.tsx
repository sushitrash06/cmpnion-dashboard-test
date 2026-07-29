import React, { createContext, useContext, useState, useEffect } from "react";


interface AuthContextType {
  isAuthenticated: boolean;
  user: any;
  login: (email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("cmpnion_auth_token");
    if (token) {
      setIsAuthenticated(true);
      setUser({ email: localStorage.getItem("cmpnion_auth_user") });
    }
  }, []);

  const login = (email: string) => {
    localStorage.setItem("cmpnion_auth_token", "mock-jwt-token-12345");
    localStorage.setItem("cmpnion_auth_user", email);
    setIsAuthenticated(true);
    setUser({ email });
  };

  const logout = () => {
    localStorage.removeItem("cmpnion_auth_token");
    localStorage.removeItem("cmpnion_auth_user");
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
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
