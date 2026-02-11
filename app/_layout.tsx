import "../global.css";
import React, { useEffect } from "react";
import { Slot } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { bootstrapServices } from "../src/strategies/container";
import { AuthProvider } from "../src/store/authStore";
import { CourseProvider } from "../src/store/courseStore";
import { BookmarkProvider } from "../src/store/bookmarkStore";

bootstrapServices();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <CourseProvider>
          <BookmarkProvider>
            <Slot />
          </BookmarkProvider>
        </CourseProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
