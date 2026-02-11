export const API_BASE_URL = "https://api.freeapi.app/api/v1";

export const SERVICE_KEYS = {
  HTTP_CLIENT: "HttpClient",
  AUTH_SERVICE: "AuthService",
  COURSE_SERVICE: "CourseService",
  SECURE_STORAGE: "SecureStorage",
  APP_STORAGE: "AppStorage",
  NOTIFICATION_SERVICE: "NotificationService",
  NETWORK_SERVICE: "NetworkService",
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  USER_DATA: "user_data",
  BOOKMARKS: "bookmarks",
  ONBOARDED: "onboarded",
} as const;

export const TIMEOUTS = {
  REQUEST: 15000,
  RETRY_DELAY: 1000,
  MAX_RETRIES: 3,
  SEARCH_DEBOUNCE: 400,
} as const;

export const PAGINATION = {
  PAGE_SIZE: 10,
} as const;
