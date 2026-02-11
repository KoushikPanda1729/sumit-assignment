import { IHttpClient } from "./interfaces/IHttpClient";
import { IAuthService } from "./interfaces/IAuthService";
import { ICourseService } from "./interfaces/ICourseService";
import { IStorageService } from "./interfaces/IStorageService";
import { IAppStorage } from "./interfaces/IAppStorage";
import { INotificationService } from "./interfaces/INotificationService";
import { INetworkService } from "./interfaces/INetworkService";
import { FetchHttpClient } from "./implementations/FetchHttpClient";
import { FreeApiAuthService } from "./implementations/FreeApiAuthService";
import { FreeApiCourseService } from "./implementations/FreeApiCourseService";
import { ExpoSecureStorage } from "./implementations/ExpoSecureStorage";
import { AsyncStorageService } from "./implementations/AsyncStorageService";
import { ExpoNotificationService } from "./implementations/ExpoNotificationService";
import { NetInfoNetworkService } from "./implementations/NetInfoNetworkService";
import { SERVICE_KEYS } from "../utils/constants";

export class ServiceContainer {
  private static instance: ServiceContainer;
  private services = new Map<string, unknown>();

  private constructor() {}

  static getInstance(): ServiceContainer {
    if (!ServiceContainer.instance) {
      ServiceContainer.instance = new ServiceContainer();
    }
    return ServiceContainer.instance;
  }

  register<T>(key: string, implementation: T): void {
    this.services.set(key, implementation);
  }

  resolve<T>(key: string): T {
    const service = this.services.get(key);
    if (!service) throw new Error(`Service ${key} not registered`);
    return service as T;
  }

  static reset(): void {
    ServiceContainer.instance = new ServiceContainer();
  }
}

export function bootstrapServices(): void {
  const container = ServiceContainer.getInstance();
  container.register<IHttpClient>(SERVICE_KEYS.HTTP_CLIENT, new FetchHttpClient());
  container.register<IAuthService>(SERVICE_KEYS.AUTH_SERVICE, new FreeApiAuthService());
  container.register<ICourseService>(SERVICE_KEYS.COURSE_SERVICE, new FreeApiCourseService());
  container.register<IStorageService>(SERVICE_KEYS.SECURE_STORAGE, new ExpoSecureStorage());
  container.register<IAppStorage>(SERVICE_KEYS.APP_STORAGE, new AsyncStorageService());
  container.register<INotificationService>(SERVICE_KEYS.NOTIFICATION_SERVICE, new ExpoNotificationService());
  container.register<INetworkService>(SERVICE_KEYS.NETWORK_SERVICE, new NetInfoNetworkService());
}
