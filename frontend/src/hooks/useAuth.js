import { useAuthContext } from "../context/AuthContext/AuthProvider";

export function useAuth() {
  return useAuthContext();
}