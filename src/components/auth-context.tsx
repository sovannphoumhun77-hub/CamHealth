import { createContext, useContext } from 'react';

type AuthContextType = {
  signOut: () => void;
};

export const AuthContext = createContext<AuthContextType>({
  signOut: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
