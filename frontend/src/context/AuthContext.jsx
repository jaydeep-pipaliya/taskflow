import { createContext, useContext, useState, useEffect } from "react";
import { getCurrentSession, signOut as cognitoSignOut } from "../services/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const session = await getCurrentSession();
      const payload = session.getIdToken().payload;
      setUser({ email: payload.email, name: payload.name, sub: payload.sub });
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    cognitoSignOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
