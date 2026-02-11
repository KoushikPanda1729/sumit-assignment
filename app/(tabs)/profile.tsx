import React, { useState, useCallback } from "react";
import { View, Text, Pressable, Image, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useAuthContext } from "../../src/store/authStore";
import { useBookmarkContext } from "../../src/store/bookmarkStore";
import { useCourseContext } from "../../src/store/courseStore";

export default function ProfileScreen() {
  const { user, logout } = useAuthContext();
  const { bookmarks } = useBookmarkContext();
  const { total } = useCourseContext();

  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const pickImage = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Camera roll access is required to change your photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  }, []);

  const handleLogout = useCallback(() => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  }, [logout]);

  const displayAvatar = avatarUri || user?.avatar;

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-gray-50">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="items-center bg-white px-6 pb-6 pt-8">
          <Pressable onPress={pickImage} className="active:opacity-80">
            {displayAvatar ? (
              <Image
                source={{ uri: displayAvatar }}
                className="h-24 w-24 rounded-full bg-gray-200"
              />
            ) : (
              <View className="h-24 w-24 items-center justify-center rounded-full bg-primary/10">
                <Text className="text-3xl font-bold text-primary">
                  {user?.username?.charAt(0).toUpperCase() || "?"}
                </Text>
              </View>
            )}
            <View className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full bg-primary">
              <Text className="text-xs text-white">Edit</Text>
            </View>
          </Pressable>

          <Text className="mt-4 text-xl font-bold text-gray-900">
            {user?.username || "User"}
          </Text>
          <Text className="mt-1 text-sm text-gray-500">{user?.email}</Text>
        </View>

        <View className="mx-4 mt-4 flex-row rounded-2xl bg-white p-4" style={{ elevation: 1 }}>
          <View className="flex-1 items-center">
            <Text className="text-2xl font-bold text-primary">{total}</Text>
            <Text className="mt-1 text-xs text-gray-500">Available</Text>
          </View>
          <View className="w-px bg-gray-200" />
          <View className="flex-1 items-center">
            <Text className="text-2xl font-bold text-accent">{bookmarks.length}</Text>
            <Text className="mt-1 text-xs text-gray-500">Bookmarked</Text>
          </View>
          <View className="w-px bg-gray-200" />
          <View className="flex-1 items-center">
            <Text className="text-2xl font-bold text-secondary">0</Text>
            <Text className="mt-1 text-xs text-gray-500">Enrolled</Text>
          </View>
        </View>

        <View className="mx-4 mt-4 rounded-2xl bg-white" style={{ elevation: 1 }}>
          <View className="border-b border-gray-100 px-4 py-4">
            <Text className="text-xs text-gray-400">Member since</Text>
            <Text className="mt-0.5 text-sm text-gray-800">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "N/A"}
            </Text>
          </View>
          <View className="px-4 py-4">
            <Text className="text-xs text-gray-400">User ID</Text>
            <Text className="mt-0.5 text-xs text-gray-500">{user?.id || "N/A"}</Text>
          </View>
        </View>

        <Pressable
          onPress={handleLogout}
          className="mx-4 mt-6 rounded-xl bg-red-50 py-4 active:bg-red-100"
        >
          <Text className="text-center text-base font-semibold text-red-600">
            Sign Out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
