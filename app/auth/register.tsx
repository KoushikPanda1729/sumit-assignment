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

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthContext();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = useCallback(async () => {
    if (!email.trim() || !username.trim() || !password.trim()) {
      Alert.alert("Validation", "Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Validation", "Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Validation", "Password must be at least 6 characters.");
      return;
    }
    try {
      await register(email.trim(), password, username.trim());
      router.replace("/(tabs)");
    } catch {
      // Error is set in context
    }
  }, [email, username, password, confirmPassword, register, router]);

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
          <View className="mb-8">
            <Text className="mb-2 text-center text-3xl font-bold text-primary">
              Create Account
            </Text>
            <Text className="text-center text-base text-gray-500">
              Join Mini LMS today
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
            <Text className="mb-1.5 text-sm font-medium text-gray-700">Email</Text>
            <TextInput
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base text-gray-900"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View className="mb-4">
            <Text className="mb-1.5 text-sm font-medium text-gray-700">Username</Text>
            <TextInput
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base text-gray-900"
              value={username}
              onChangeText={setUsername}
              placeholder="Choose a username"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View className="mb-4">
            <Text className="mb-1.5 text-sm font-medium text-gray-700">Password</Text>
            <TextInput
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base text-gray-900"
              value={password}
              onChangeText={setPassword}
              placeholder="Min 6 characters"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
            />
          </View>

          <View className="mb-6">
            <Text className="mb-1.5 text-sm font-medium text-gray-700">
              Confirm Password
            </Text>
            <TextInput
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base text-gray-900"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
            />
          </View>

          <Pressable
            onPress={handleRegister}
            disabled={isLoading}
            className={`rounded-xl py-4 ${isLoading ? "bg-primary/60" : "bg-primary active:bg-primary/90"}`}
          >
            <Text className="text-center text-base font-semibold text-white">
              {isLoading ? "Creating account..." : "Sign Up"}
            </Text>
          </Pressable>

          <Pressable onPress={() => router.back()} className="mt-6 py-2">
            <Text className="text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Text className="font-semibold text-primary">Sign In</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
