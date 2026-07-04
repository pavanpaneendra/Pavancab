import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("ucab_token"));
  const [role, setRole] = useState(localStorage.getItem("ucab_role"));
  const [profile, setProfile] = useState(() => {
    const raw = localStorage.getItem("ucab_profile");
    return raw ? JSON.parse(raw) : null;
  });

  const persist = (t, r, p) => {
    localStorage.setItem("ucab_token", t);
    localStorage.setItem("ucab_role", r);
    localStorage.setItem("ucab_profile", JSON.stringify(p));
    setToken(t);
    setRole(r);
    setProfile(p);
  };

  const loginUser = useCallback(async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    persist(data.token, "user", data.user);
    return data;
  }, []);

  const registerUser = useCallback(async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    persist(data.token, "user", data.user);
    return data;
  }, []);

  const loginDriver = useCallback(async (email, password) => {
    const { data } = await api.post("/auth/driver/login", { email, password });
    persist(data.token, "driver", data.driver);
    return data;
  }, []);

  const registerDriver = useCallback(async (payload) => {
    const { data } = await api.post("/auth/driver/register", payload);
    persist(data.token, "driver", data.driver);
    return data;
  }, []);

  const logout = () => {
    localStorage.removeItem("ucab_token");
    localStorage.removeItem("ucab_role");
    localStorage.removeItem("ucab_profile");
    setToken(null);
    setRole(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, role, profile, loginUser, registerUser, loginDriver, registerDriver, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
