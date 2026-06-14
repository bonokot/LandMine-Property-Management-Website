import { createContext, useContext, useEffect, useState } from "react";
import { loginUser } from "../api/authApi";

const AuthContext = createContext(null);

const normaliseUser = (data) => {
  const user =
    data.user ||
    data.userData ||
    data.currentUser ||
    data.loggedInUser ||
    data;

  return {
    ...user,

    UserID: user.UserID || user.userId || user.id,
    RoleID: user.RoleID || user.roleId,

    BuyerID: user.BuyerID || user.buyerId || null,
    SellerID: user.SellerID || user.sellerId || null,
    AdminID: user.AdminID || user.adminId || null,

    FirstName:
      user.FirstName ||
      user.firstName ||
      user.Name ||
      user.name ||
      "",

    Surname:
      user.Surname ||
      user.surname ||
      user.LastName ||
      user.lastName ||
      "",

    Email:
      user.Email ||
      user.email ||
      "",

    PhoneNumber:
      user.PhoneNumber ||
      user.phoneNumber ||
      "",

    UserType:
      user.UserType ||
      user.userType ||
      user.role ||
      "",
  };
};

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("landmine_user");

    if (storedUser) {
      setAuthUser(JSON.parse(storedUser));
    }

    setIsAuthReady(true);
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);

    console.log("Login response:", data);

    const userData = normaliseUser(data);

    localStorage.setItem("landmine_user", JSON.stringify(userData));

    if (data.token) {
      localStorage.setItem("landmine_token", data.token);
    }

    setAuthUser(userData);

    return userData;
  };

  const logout = async () => {
    setIsLoggingOut(true);

    setTimeout(() => {
      localStorage.removeItem("landmine_user");
      localStorage.removeItem("landmine_token");
      setAuthUser(null);
      setIsLoggingOut(false);
    }, 900);
  };

  const value = {
    authUser,
    isAuthReady,
    isLoggedIn: Boolean(authUser),
    isLoggingOut,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}