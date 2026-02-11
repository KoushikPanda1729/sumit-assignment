import React from "react";
import { Redirect } from "expo-router";
import { useAuthContext } from "../src/store/authStore";
import { LoadingView } from "../src/components/LoadingView";

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return <LoadingView message="Loading..." />;
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/auth/login" />;
}
