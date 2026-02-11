import React, { createContext, useContext, useReducer, useCallback, useEffect } from "react";
import { User } from "../types/user";
import { IAuthService } from "../strategies/interfaces/IAuthService";
import { IStorageService } from "../strategies/interfaces/IStorageService";
import { ServiceContainer } from "../strategies/container";
import { SERVICE_KEYS, STORAGE_KEYS } from "../utils/constants";

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "LOGIN_SUCCESS"; payload: { user: User; token: string; refreshToken: string } }
  | { type: "LOGOUT" }
  | { type: "SET_USER"; payload: User }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "RESTORE_TOKEN"; payload: { user: User; token: string; refreshToken: string } };

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload, error: null };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case "RESTORE_TOKEN":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        isLoading: false,
      };
    case "LOGOUT":
      return { ...initialState, isLoading: false };
    case "SET_USER":
      return { ...state, user: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload, isLoading: false };
    default:
      return state;
  }
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const getAuthService = useCallback(
    () => ServiceContainer.getInstance().resolve<IAuthService>(SERVICE_KEYS.AUTH_SERVICE),
    []
  );
  const getStorage = useCallback(
    () => ServiceContainer.getInstance().resolve<IStorageService>(SERVICE_KEYS.SECURE_STORAGE),
    []
  );

  useEffect(() => {
    const restoreToken = async () => {
      try {
        const storage = getStorage();
        const token = await storage.get(STORAGE_KEYS.ACCESS_TOKEN);
        const refreshTokenVal = await storage.get(STORAGE_KEYS.REFRESH_TOKEN);

        if (token && refreshTokenVal) {
          const authService = getAuthService();
          const user = await authService.getCurrentUser(token);
          dispatch({
            type: "RESTORE_TOKEN",
            payload: { user, token, refreshToken: refreshTokenVal },
          });
        } else {
          dispatch({ type: "SET_LOADING", payload: false });
        }
      } catch {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };

    restoreToken();
  }, [getAuthService, getStorage]);

  const login = useCallback(
    async (email: string, password: string) => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const authService = getAuthService();
        const storage = getStorage();
        const result = await authService.login(email, password);

        await storage.set(STORAGE_KEYS.ACCESS_TOKEN, result.accessToken);
        await storage.set(STORAGE_KEYS.REFRESH_TOKEN, result.refreshToken);

        dispatch({
          type: "LOGIN_SUCCESS",
          payload: {
            user: result.user,
            token: result.accessToken,
            refreshToken: result.refreshToken,
          },
        });
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          payload: err instanceof Error ? err.message : "Login failed",
        });
        throw err;
      }
    },
    [getAuthService, getStorage]
  );

  const register = useCallback(
    async (email: string, password: string, username: string) => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const authService = getAuthService();
        const storage = getStorage();
        const result = await authService.register(email, password, username);

        await storage.set(STORAGE_KEYS.ACCESS_TOKEN, result.accessToken);
        await storage.set(STORAGE_KEYS.REFRESH_TOKEN, result.refreshToken);

        dispatch({
          type: "LOGIN_SUCCESS",
          payload: {
            user: result.user,
            token: result.accessToken,
            refreshToken: result.refreshToken,
          },
        });
      } catch (err) {
        dispatch({
          type: "SET_ERROR",
          payload: err instanceof Error ? err.message : "Registration failed",
        });
        throw err;
      }
    },
    [getAuthService, getStorage]
  );

  const logout = useCallback(async () => {
    try {
      const authService = getAuthService();
      const storage = getStorage();
      if (state.token) {
        await authService.logout(state.token);
      }
      await storage.delete(STORAGE_KEYS.ACCESS_TOKEN);
      await storage.delete(STORAGE_KEYS.REFRESH_TOKEN);
    } catch {
      // Logout cleanup failure is non-critical
    }
    dispatch({ type: "LOGOUT" });
  }, [state.token, getAuthService, getStorage]);

  const clearError = useCallback(() => {
    dispatch({ type: "SET_ERROR", payload: null });
  }, []);

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    clearError,
  };

  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useAuthContext(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}
