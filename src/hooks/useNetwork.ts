import { useState, useEffect, useCallback } from "react";
import { INetworkService } from "../strategies/interfaces/INetworkService";
import { ServiceContainer } from "../strategies/container";
import { SERVICE_KEYS } from "../utils/constants";

export function useNetwork() {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const networkService = ServiceContainer.getInstance().resolve<INetworkService>(
      SERVICE_KEYS.NETWORK_SERVICE
    );

    const unsubscribe = networkService.subscribe((connected) => {
      setIsConnected(connected);
    });

    networkService.isConnected().then(setIsConnected);

    return unsubscribe;
  }, []);

  const checkConnection = useCallback(async () => {
    const networkService = ServiceContainer.getInstance().resolve<INetworkService>(
      SERVICE_KEYS.NETWORK_SERVICE
    );
    const connected = await networkService.isConnected();
    setIsConnected(connected);
    return connected;
  }, []);

  return { isConnected, checkConnection };
}
