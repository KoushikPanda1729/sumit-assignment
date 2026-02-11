import { IAuthService } from "../interfaces/IAuthService";
import { IHttpClient } from "../interfaces/IHttpClient";
import { AuthResult, TokenPair, User } from "../../types/user";
import { ApiResponse, FreeApiLoginResponse, FreeApiUser } from "../../types/api";
import { API_BASE_URL, SERVICE_KEYS } from "../../utils/constants";
import { ServiceContainer } from "../container";

function mapUser(apiUser: FreeApiUser): User {
  return {
    id: apiUser._id,
    username: apiUser.username,
    email: apiUser.email,
    avatar: apiUser.avatar?.url,
    createdAt: apiUser.createdAt,
  };
}

export class FreeApiAuthService implements IAuthService {
  private get http(): IHttpClient {
    return ServiceContainer.getInstance().resolve<IHttpClient>(SERVICE_KEYS.HTTP_CLIENT);
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const response = await this.http.post<ApiResponse<FreeApiLoginResponse>>(
      `${API_BASE_URL}/users/login`,
      { username: email, password }
    );

    if (!response.ok) {
      throw new Error((response.data as { message?: string })?.message || "Login failed");
    }

    const { user, accessToken, refreshToken } = response.data.data;
    return { user: mapUser(user), accessToken, refreshToken };
  }

  async register(
    email: string,
    password: string,
    username: string
  ): Promise<AuthResult> {
    const response = await this.http.post<ApiResponse<FreeApiLoginResponse>>(
      `${API_BASE_URL}/users/register`,
      { email, password, username, role: "ADMIN" }
    );

    if (!response.ok) {
      throw new Error((response.data as { message?: string })?.message || "Registration failed");
    }

    const { user, accessToken, refreshToken } = response.data.data;
    return { user: mapUser(user), accessToken, refreshToken };
  }

  async getCurrentUser(token: string): Promise<User> {
    const response = await this.http.get<ApiResponse<FreeApiUser>>(
      `${API_BASE_URL}/users/current-user`,
      { Authorization: `Bearer ${token}` }
    );

    if (!response.ok) {
      throw new Error("Failed to get current user");
    }

    return mapUser(response.data.data);
  }

  async refreshToken(refreshTokenValue: string): Promise<TokenPair> {
    const response = await this.http.post<
      ApiResponse<{ accessToken: string; refreshToken: string }>
    >(`${API_BASE_URL}/users/refresh-token`, {
      refreshToken: refreshTokenValue,
    });

    if (!response.ok) {
      throw new Error("Token refresh failed");
    }

    return {
      accessToken: response.data.data.accessToken,
      refreshToken: response.data.data.refreshToken,
    };
  }

  async logout(_token: string): Promise<void> {
    try {
      await this.http.post(`${API_BASE_URL}/users/logout`, undefined, {
        Authorization: `Bearer ${_token}`,
      });
    } catch {
      // Logout failure is non-critical
    }
  }
}
