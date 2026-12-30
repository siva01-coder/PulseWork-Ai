import { useEffect, useState } from "react";
import api from "../services/api";
import { AuthContext } from "./authContextInstance";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("interntrack_token"))
  );

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem("interntrack_token");
      setUser(null);
      setLoading(false);
    };

    window.addEventListener("interntrack:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("interntrack:unauthorized", handleUnauthorized);
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("interntrack_token");
    if (!token) {
      return;
    }

    let cancelled = false;

    api
      .get("/api/users/me")
      .then((response) => {
        if (!cancelled) {
          setUser(response.data.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem("interntrack_token");
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/api/users/login", { email, password });
    localStorage.setItem("interntrack_token", response.data.token);
    setUser(response.data.user);
    return response.data.user;
  };

  const register = async (
    name,
    email,
    password,
    department = "Computer Science",
    role = "Member",
    adminCode = ""
  ) => {
    const normalizedRole = role === "Admin" ? "Admin" : "Member";
    const payload = {
      name,
      email,
      password,
      department: department?.trim() || "Computer Science",
      role: normalizedRole,
    };

    if (normalizedRole === "Admin" && adminCode?.trim()) {
      payload.adminCode = adminCode.trim();
    }

    const response = await api.post("/api/users/register", payload);
    localStorage.setItem("interntrack_token", response.data.token);
    setUser(response.data.user);
    return response.data.user;
  };

  const logout = () => {
    localStorage.removeItem("interntrack_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin: user?.role === "Admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
