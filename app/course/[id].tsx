import React, { useEffect, useState, useCallback } from "react";
import { View, Text, Image, ScrollView, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Course } from "../../src/types/course";
import { ICourseService } from "../../src/strategies/interfaces/ICourseService";
import { ServiceContainer } from "../../src/strategies/container";
import { SERVICE_KEYS } from "../../src/utils/constants";
import { useBookmarkContext } from "../../src/store/bookmarkStore";
import { BookmarkButton } from "../../src/components/BookmarkButton";
import { LoadingView } from "../../src/components/LoadingView";
import { ErrorView } from "../../src/components/ErrorView";
import { formatPrice } from "../../src/utils/helpers";

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isBookmarked, toggleBookmark } = useBookmarkContext();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrolled, setEnrolled] = useState(false);

  const fetchCourse = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const courseService = ServiceContainer.getInstance().resolve<ICourseService>(
        SERVICE_KEYS.COURSE_SERVICE
      );
      const data = await courseService.fetchCourseById(id);
      setCourse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load course");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const handleEnroll = useCallback(() => {
    setEnrolled(true);
    Alert.alert("Enrolled!", "You have successfully enrolled in this course.", [
      { text: "OK" },
    ]);
  }, []);

  const handleViewContent = useCallback(() => {
    if (course) {
      router.push(`/webview/${course.id}`);
    }
  }, [course, router]);

  if (loading) return <LoadingView message="Loading course..." />;
  if (error || !course) {
    return <ErrorView message={error || "Course not found"} onRetry={fetchCourse} />;
  }

  const bookmarked = isBookmarked(course.id);

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
          headerTransparent: true,
          headerBackTitle: "Back",
        }}
      />
      <ScrollView className="flex-1 bg-white">
        <Image
          source={{ uri: course.thumbnail }}
          className="h-56 w-full bg-gray-200"
          resizeMode="cover"
        />

        <View className="px-5 pt-5 pb-10">
          <View className="mb-2 flex-row items-center justify-between">
            <View className="rounded-full bg-primary/10 px-3 py-1">
              <Text className="text-xs font-medium text-primary">{course.category}</Text>
            </View>
            <BookmarkButton
              isBookmarked={bookmarked}
              onToggle={() => toggleBookmark(course)}
              size="lg"
            />
          </View>

          <Text className="mb-2 text-2xl font-bold text-gray-900">{course.title}</Text>

          <View className="mb-4 flex-row items-center">
            <Image
              source={{ uri: course.instructor.avatar }}
              className="mr-2.5 h-10 w-10 rounded-full bg-gray-200"
            />
            <View>
              <Text className="text-sm font-semibold text-gray-800">
                {course.instructor.name}
              </Text>
              <Text className="text-xs text-gray-500">Instructor</Text>
            </View>
          </View>

          <View className="mb-4 flex-row rounded-xl bg-gray-50 p-4">
            <View className="flex-1 items-center">
              <Text className="text-lg font-bold text-primary">
                {formatPrice(course.price)}
              </Text>
              <Text className="text-xs text-gray-500">Price</Text>
            </View>
            {course.duration && (
              <>
                <View className="w-px bg-gray-200" />
                <View className="flex-1 items-center">
                  <Text className="text-lg font-bold text-gray-800">{course.duration}</Text>
                  <Text className="text-xs text-gray-500">Duration</Text>
                </View>
              </>
            )}
          </View>

          <Text className="mb-1 text-base font-semibold text-gray-800">About</Text>
          <Text className="mb-6 text-sm leading-5 text-gray-600">
            {course.description}
          </Text>

          <Pressable
            onPress={handleEnroll}
            disabled={enrolled}
            className={`mb-3 rounded-xl py-4 ${enrolled ? "bg-green-500" : "bg-primary active:bg-primary/90"}`}
          >
            <Text className="text-center text-base font-semibold text-white">
              {enrolled ? "Enrolled" : "Enroll Now"}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleViewContent}
            className="rounded-xl border border-primary py-4 active:bg-primary/5"
          >
            <Text className="text-center text-base font-semibold text-primary">
              View Course Content
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}
