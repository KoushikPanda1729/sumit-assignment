import React, { createContext, useContext, useReducer, useCallback, useEffect } from "react";
import { Course } from "../types/course";
import { IAppStorage } from "../strategies/interfaces/IAppStorage";
import { INotificationService } from "../strategies/interfaces/INotificationService";
import { ServiceContainer } from "../strategies/container";
import { SERVICE_KEYS, STORAGE_KEYS } from "../utils/constants";

interface BookmarkState {
  bookmarks: Course[];
  isLoading: boolean;
}

type BookmarkAction =
  | { type: "SET_BOOKMARKS"; payload: Course[] }
  | { type: "ADD_BOOKMARK"; payload: Course }
  | { type: "REMOVE_BOOKMARK"; payload: string }
  | { type: "SET_LOADING"; payload: boolean };

const initialState: BookmarkState = {
  bookmarks: [],
  isLoading: true,
};

function bookmarkReducer(state: BookmarkState, action: BookmarkAction): BookmarkState {
  switch (action.type) {
    case "SET_BOOKMARKS":
      return { ...state, bookmarks: action.payload, isLoading: false };
    case "ADD_BOOKMARK":
      return { ...state, bookmarks: [...state.bookmarks, action.payload] };
    case "REMOVE_BOOKMARK":
      return {
        ...state,
        bookmarks: state.bookmarks.filter((b) => b.id !== action.payload),
      };
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

interface BookmarkContextType extends BookmarkState {
  addBookmark: (course: Course) => Promise<void>;
  removeBookmark: (courseId: string) => Promise<void>;
  isBookmarked: (courseId: string) => boolean;
  toggleBookmark: (course: Course) => Promise<void>;
}

export const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);

export function BookmarkProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(bookmarkReducer, initialState);

  const getStorage = useCallback(
    () => ServiceContainer.getInstance().resolve<IAppStorage>(SERVICE_KEYS.APP_STORAGE),
    []
  );

  const getNotifications = useCallback(
    () =>
      ServiceContainer.getInstance().resolve<INotificationService>(
        SERVICE_KEYS.NOTIFICATION_SERVICE
      ),
    []
  );

  const persistBookmarks = useCallback(
    async (bookmarks: Course[]) => {
      const storage = getStorage();
      await storage.set(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
    },
    [getStorage]
  );

  useEffect(() => {
    const loadBookmarks = async () => {
      try {
        const storage = getStorage();
        const data = await storage.get(STORAGE_KEYS.BOOKMARKS);
        if (data) {
          dispatch({ type: "SET_BOOKMARKS", payload: JSON.parse(data) });
        } else {
          dispatch({ type: "SET_LOADING", payload: false });
        }
      } catch {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };
    loadBookmarks();
  }, [getStorage]);

  const addBookmark = useCallback(
    async (course: Course) => {
      dispatch({ type: "ADD_BOOKMARK", payload: course });
      const newBookmarks = [...state.bookmarks, course];
      await persistBookmarks(newBookmarks);

      if (newBookmarks.length >= 5) {
        try {
          const notifications = getNotifications();
          await notifications.requestPermission();
          await notifications.scheduleLocal(
            "Bookmark Milestone!",
            `You've bookmarked ${newBookmarks.length} courses! Keep exploring!`
          );
        } catch {
          // Notification failure is non-critical
        }
      }
    },
    [state.bookmarks, persistBookmarks, getNotifications]
  );

  const removeBookmark = useCallback(
    async (courseId: string) => {
      dispatch({ type: "REMOVE_BOOKMARK", payload: courseId });
      const newBookmarks = state.bookmarks.filter((b) => b.id !== courseId);
      await persistBookmarks(newBookmarks);
    },
    [state.bookmarks, persistBookmarks]
  );

  const isBookmarked = useCallback(
    (courseId: string) => state.bookmarks.some((b) => b.id === courseId),
    [state.bookmarks]
  );

  const toggleBookmark = useCallback(
    async (course: Course) => {
      if (isBookmarked(course.id)) {
        await removeBookmark(course.id);
      } else {
        await addBookmark(course);
      }
    },
    [isBookmarked, removeBookmark, addBookmark]
  );

  const value: BookmarkContextType = {
    ...state,
    addBookmark,
    removeBookmark,
    isBookmarked,
    toggleBookmark,
  };

  return React.createElement(BookmarkContext.Provider, { value }, children);
}

export function useBookmarkContext(): BookmarkContextType {
  const context = useContext(BookmarkContext);
  if (!context) {
    throw new Error("useBookmarkContext must be used within a BookmarkProvider");
  }
  return context;
}
