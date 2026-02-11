import React from "react";
import { View, ActivityIndicator, Text } from "react-native";

interface Props {
  message?: string;
}

export const LoadingView = React.memo(function LoadingView({ message }: Props) {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator size="large" color="#4F46E5" />
      {message && (
        <Text className="mt-4 text-base text-gray-500">{message}</Text>
      )}
    </View>
  );
});
