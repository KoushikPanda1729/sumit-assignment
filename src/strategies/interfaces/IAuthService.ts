import { AuthResult, TokenPair } from "../../types/user";
import { User } from "../../types/user";

export interface IAuthService {
  login(email: string, password: string): Promise<AuthResult>;
  register(email: string, password: string, username: string): Promise<AuthResult>;
  getCurrentUser(token: string): Promise<User>;
  refreshToken(refreshToken: string): Promise<TokenPair>;
  logout(token: string): Promise<void>;
}
