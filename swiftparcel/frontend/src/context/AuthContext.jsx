import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState("customer");

  const login = (userData, jwt) => {
    setCustomer(userData);
    setToken(jwt);
    setRole(userData.role);
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole("customer");
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;