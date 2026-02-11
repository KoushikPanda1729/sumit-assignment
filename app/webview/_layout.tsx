import React from "react";
import { Stack } from "expo-router";

export default function WebViewLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#FFFFFF" },
        headerTintColor: "#4F46E5",
        headerTitleStyle: { fontWeight: "600", fontSize: 16 },
        headerBackTitle: "Back",
      }}
    />
  );
}
