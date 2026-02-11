import React from "react";
import { View, Text } from "react-native";
import { useNetwork } from "../hooks/useNetwork";

export const OfflineBanner = React.memo(function OfflineBanner() {
  const { isConnected } = useNetwork();

  if (isConnected) return null;

  return (
    <View className="bg-red-500 px-4 py-2">
      <Text className="text-center text-xs font-semibold text-white">
        No internet connection
      </Text>
    </View>
  );
});
