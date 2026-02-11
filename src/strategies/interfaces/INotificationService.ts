export interface INotificationService {
  requestPermission(): Promise<boolean>;
  scheduleLocal(title: string, body: string, delaySeconds?: number): Promise<string>;
  cancelAll(): Promise<void>;
}
