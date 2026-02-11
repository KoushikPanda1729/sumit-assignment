export interface HttpResponse<T = unknown> {
  data: T;
  status: number;
  ok: boolean;
}

export interface IHttpClient {
  get<T>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>>;
  post<T>(url: string, body?: unknown, headers?: Record<string, string>): Promise<HttpResponse<T>>;
  patch<T>(url: string, body?: unknown, headers?: Record<string, string>): Promise<HttpResponse<T>>;
  delete<T>(url: string, headers?: Record<string, string>): Promise<HttpResponse<T>>;
}
