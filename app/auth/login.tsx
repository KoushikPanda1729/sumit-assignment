import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthContext } from "../../src/store/authStore";

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthContext();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = useCallback(async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Validation", "Please fill in all fields.");
      return;
    }
    try {
      await login(username.trim(), password);
      router.replace("/(tabs)");
    } catch {
      // Error is set in context
    }
  }, [username, password, login, router]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
          keyboardShouldPersistTaps="handled"
          className="px-6"
        >
          <View className="mb-10">
            <Text className="mb-2 text-center text-3xl font-bold text-primary">
              Mini LMS
            </Text>
            <Text className="text-center text-base text-gray-500">
              Sign in to your account
            </Text>
          </View>

          {error && (
            <View className="mb-4 rounded-lg bg-red-50 px-4 py-3">
              <Text className="text-sm text-red-600">{error}</Text>
              <Pressable onPress={clearError}>
                <Text className="mt-1 text-xs font-semibold text-red-500">Dismiss</Text>
              </Pressable>
            </View>
          )}

          <View className="mb-4">
            <Text className="mb-1.5 text-sm font-medium text-gray-700">Username</Text>
            <TextInput
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base text-gray-900"
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View className="mb-6">
            <Text className="mb-1.5 text-sm font-medium text-gray-700">Password</Text>
            <TextInput
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base text-gray-900"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
            />
          </View>

          <Pressable
            onPress={handleLogin}
            disabled={isLoading}
            className={`rounded-xl py-4 ${isLoading ? "bg-primary/60" : "bg-primary active:bg-primary/90"}`}
          >
            <Text className="text-center text-base font-semibold text-white">
              {isLoading ? "Signing in..." : "Sign In"}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/auth/register")}
            className="mt-6 py-2"
          >
            <Text className="text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <Text className="font-semibold text-primary">Sign Up</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
