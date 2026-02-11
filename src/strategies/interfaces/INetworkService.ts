export type NetworkCallback = (isConnected: boolean) => void;

export interface INetworkService {
  subscribe(callback: NetworkCallback): () => void;
  isConnected(): Promise<boolean>;
}
