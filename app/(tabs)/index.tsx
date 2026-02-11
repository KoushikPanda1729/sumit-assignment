import React, { useEffect, useCallback } from "react";
import { View, Text, FlatList, RefreshControl, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useCourseContext } from "../../src/store/courseStore";
import { useBookmarkContext } from "../../src/store/bookmarkStore";
import { CourseCard } from "../../src/components/CourseCard";
import { SearchBar } from "../../src/components/SearchBar";
import { ErrorView } from "../../src/components/ErrorView";
import { LoadingView } from "../../src/components/LoadingView";
import { useSearch } from "../../src/hooks/useSearch";
import { Course } from "../../src/types/course";

export default function CoursesScreen() {
  const router = useRouter();
  const { courses, isLoading, isRefreshing, error, hasMore, fetchCourses, fetchMore, refresh, clearError } =
    useCourseContext();
  const { isBookmarked, toggleBookmark } = useBookmarkContext();
  const { query, filteredCourses, onSearch, clearSearch } = useSearch(courses);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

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
        isBookmarked={isBookmarked(item.id)}
        onPress={handlePress}
        onToggleBookmark={handleBookmark}
      />
    ),
    [isBookmarked, handlePress, handleBookmark]
  );

  const keyExtractor = useCallback((item: Course) => item.id, []);

  const renderFooter = useCallback(() => {
    if (!hasMore || query.length > 0) return null;
    return (
      <View className="py-4">
        <ActivityIndicator size="small" color="#4F46E5" />
      </View>
    );
  }, [hasMore, query]);

  const renderEmpty = useCallback(() => {
    if (isLoading) return null;
    return (
      <View className="flex-1 items-center justify-center py-20">
        <Text className="text-base text-gray-400">
          {query ? "No courses match your search" : "No courses available"}
        </Text>
      </View>
    );
  }, [isLoading, query]);

  if (isLoading && courses.length === 0) {
    return <LoadingView message="Loading courses..." />;
  }

  if (error && courses.length === 0) {
    return <ErrorView message={error} onRetry={() => { clearError(); fetchCourses(); }} />;
  }

  return (
    <View className="flex-1 bg-gray-50">
      <SearchBar
        value={query}
        onChangeText={onSearch}
        onClear={clearSearch}
      />
      <FlatList
        data={filteredCourses}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor="#4F46E5"
          />
        }
        onEndReached={query.length === 0 ? fetchMore : undefined}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
  );
}
