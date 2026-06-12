import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (userId, password) => {
    const res = await api.post("/auth/signin", { userId, password });
    const data = res.data;

    localStorage.setItem("accessToken", data.accessToken);
    localStorage.setItem(
      "user",
      JSON.stringify({
        name: data.name,
        userId: data.userId,
        email: data.email,
        userType: data.userType,
        userStatus: data.userStatus,
      })
    );

    setUser({
      name: data.name,
      userId: data.userId,
      email: data.email,
      userType: data.userType,
      userStatus: data.userStatus,
    });

    return data;
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    setUser(null);
  };

  const isAdmin = () => user?.userType === "ADMIN";

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
