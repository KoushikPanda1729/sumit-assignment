import React from "react";
import { View, Text, Pressable } from "react-native";

interface Props {
  message: string;
  onRetry?: () => void;
}

export const ErrorView = React.memo(function ErrorView({ message, onRetry }: Props) {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="mb-2 text-5xl">!</Text>
      <Text className="mb-2 text-center text-lg font-semibold text-gray-800">
        Something went wrong
      </Text>
      <Text className="mb-6 text-center text-sm text-gray-500">{message}</Text>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          className="rounded-lg bg-primary px-6 py-3 active:opacity-80"
        >
          <Text className="text-sm font-semibold text-white">Try Again</Text>
        </Pressable>
      )}
    </View>
  );
});
