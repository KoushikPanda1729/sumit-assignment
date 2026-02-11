import React, { createContext, useContext, useReducer, useCallback } from "react";
import { Course } from "../types/course";
import { ICourseService } from "../strategies/interfaces/ICourseService";
import { ServiceContainer } from "../strategies/container";
import { SERVICE_KEYS, PAGINATION } from "../utils/constants";

interface CourseState {
  courses: Course[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  page: number;
  hasMore: boolean;
  total: number;
}

type CourseAction =
  | { type: "FETCH_START" }
  | { type: "REFRESH_START" }
  | { type: "FETCH_SUCCESS"; payload: { courses: Course[]; hasMore: boolean; total: number; page: number } }
  | { type: "REFRESH_SUCCESS"; payload: { courses: Course[]; hasMore: boolean; total: number } }
  | { type: "FETCH_ERROR"; payload: string }
  | { type: "CLEAR_ERROR" };

const initialState: CourseState = {
  courses: [],
  isLoading: false,
  isRefreshing: false,
  error: null,
  page: 1,
  hasMore: true,
  total: 0,
};

function courseReducer(state: CourseState, action: CourseAction): CourseState {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null };
    case "REFRESH_START":
      return { ...state, isRefreshing: true, error: null };
    case "FETCH_SUCCESS":
      return {
        ...state,
        courses: [...state.courses, ...action.payload.courses],
        hasMore: action.payload.hasMore,
        total: action.payload.total,
        page: action.payload.page,
        isLoading: false,
      };
    case "REFRESH_SUCCESS":
      return {
        ...state,
        courses: action.payload.courses,
        hasMore: action.payload.hasMore,
        total: action.payload.total,
        page: 1,
        isRefreshing: false,
        isLoading: false,
      };
    case "FETCH_ERROR":
      return { ...state, error: action.payload, isLoading: false, isRefreshing: false };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
}

interface CourseContextType extends CourseState {
  fetchCourses: () => Promise<void>;
  fetchMore: () => Promise<void>;
  refresh: () => Promise<void>;
  clearError: () => void;
}

export const CourseContext = createContext<CourseContextType | undefined>(undefined);

export function CourseProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(courseReducer, initialState);

  const getCourseService = useCallback(
    () => ServiceContainer.getInstance().resolve<ICourseService>(SERVICE_KEYS.COURSE_SERVICE),
    []
  );

  const fetchCourses = useCallback(async () => {
    dispatch({ type: "FETCH_START" });
    try {
      const courseService = getCourseService();
      const result = await courseService.fetchCourses(1, PAGINATION.PAGE_SIZE);
      dispatch({
        type: "REFRESH_SUCCESS",
        payload: result,
      });
    } catch (err) {
      dispatch({
        type: "FETCH_ERROR",
        payload: err instanceof Error ? err.message : "Failed to fetch courses",
      });
    }
  }, [getCourseService]);

  const fetchMore = useCallback(async () => {
    if (state.isLoading || !state.hasMore) return;
    dispatch({ type: "FETCH_START" });
    try {
      const courseService = getCourseService();
      const nextPage = state.page + 1;
      const result = await courseService.fetchCourses(nextPage, PAGINATION.PAGE_SIZE);
      dispatch({
        type: "FETCH_SUCCESS",
        payload: { ...result, page: nextPage },
      });
    } catch (err) {
      dispatch({
        type: "FETCH_ERROR",
        payload: err instanceof Error ? err.message : "Failed to load more courses",
      });
    }
  }, [state.isLoading, state.hasMore, state.page, getCourseService]);

  const refresh = useCallback(async () => {
    dispatch({ type: "REFRESH_START" });
    try {
      const courseService = getCourseService();
      const result = await courseService.fetchCourses(1, PAGINATION.PAGE_SIZE);
      dispatch({ type: "REFRESH_SUCCESS", payload: result });
    } catch (err) {
      dispatch({
        type: "FETCH_ERROR",
        payload: err instanceof Error ? err.message : "Failed to refresh courses",
      });
    }
  }, [getCourseService]);

  const clearError = useCallback(() => {
    dispatch({ type: "CLEAR_ERROR" });
  }, []);

  const value: CourseContextType = {
    ...state,
    fetchCourses,
    fetchMore,
    refresh,
    clearError,
  };

  return React.createElement(CourseContext.Provider, { value }, children);
}

export function useCourseContext(): CourseContextType {
  const context = useContext(CourseContext);
  if (!context) {
    throw new Error("useCourseContext must be used within a CourseProvider");
  }
  return context;
}
