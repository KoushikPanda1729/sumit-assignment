import { IHttpClient, HttpResponse } from "../interfaces/IHttpClient";
import { TIMEOUTS } from "../../utils/constants";

export class FetchHttpClient implements IHttpClient {
  private async request<T>(
    url: string,
    options: RequestInit,
    retries: number = TIMEOUTS.MAX_RETRIES
  ): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUTS.REQUEST);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok && retries > 0 && response.status >= 500) {
        await new Promise((r) => setTimeout(r, TIMEOUTS.RETRY_DELAY));
        return this.request<T>(url, options, retries - 1);
      }

      return {
        data,
        status: response.status,
        ok: response.ok,
      };
    } catch (error) {
      clearTimeout(timeoutId);

      if (retries > 0) {
        await new Promise((r) => setTimeout(r, TIMEOUTS.RETRY_DELAY));
        return this.request<T>(url, options, retries - 1);
      }

      throw error;
    }
  }

  async get<T>(
    url: string,
    headers?: Record<string, string>
  ): Promise<HttpResponse<T>> {
    return this.request<T>(url, {
      method: "GET",
      headers: { "Content-Type": "application/json", ...headers },
    });
  }

  async post<T>(
    url: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<HttpResponse<T>> {
    return this.request<T>(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async patch<T>(
    url: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<HttpResponse<T>> {
    return this.request<T>(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete<T>(
    url: string,
    headers?: Record<string, string>
  ): Promise<HttpResponse<T>> {
    return this.request<T>(url, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", ...headers },
    });
  }
}
