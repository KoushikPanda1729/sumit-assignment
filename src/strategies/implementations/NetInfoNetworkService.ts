import NetInfo from "@react-native-community/netinfo";
import { INetworkService, NetworkCallback } from "../interfaces/INetworkService";

export class NetInfoNetworkService implements INetworkService {
  subscribe(callback: NetworkCallback): () => void {
    const unsubscribe = NetInfo.addEventListener((state) => {
      callback(state.isConnected ?? false);
    });
    return unsubscribe;
  }

  async isConnected(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected ?? false;
  }
}
