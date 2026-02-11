import React, { useCallback } from "react";
import { View, Text, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { useBookmarkContext } from "../../src/store/bookmarkStore";
import { CourseCard } from "../../src/components/CourseCard";
import { Course } from "../../src/types/course";

export default function BookmarksScreen() {
  const router = useRouter();
  const { bookmarks, toggleBookmark } = useBookmarkContext();

  const handlePress = useCallback(
    (course: Course) => {
      router.push(`/course/${course.id}`);
    },
    [router]
  );

  const handleBookmark = useCallback(
    (course: Course) => {
      toggleBookmark(course);
    },
    [toggleBookmark]
  );

  const renderItem = useCallback(
    ({ item }: { item: Course }) => (
      <CourseCard
        course={item}
        isBookmarked={true}
        onPress={handlePress}
        onToggleBookmark={handleBookmark}
      />
    ),
    [handlePress, handleBookmark]
  );

  const keyExtractor = useCallback((item: Course) => item.id, []);

  if (bookmarks.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="mb-2 text-5xl">★</Text>
        <Text className="mb-2 text-lg font-semibold text-gray-800">
          No bookmarks yet
        </Text>
        <Text className="text-center text-sm text-gray-500">
          Bookmark courses to save them for later
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="px-4 py-3">
        <Text className="text-sm text-gray-500">
          {bookmarks.length} bookmarked course{bookmarks.length !== 1 ? "s" : ""}
        </Text>
      </View>
      <FlatList
        data={bookmarks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
