import React, { useCallback } from "react";
import { View, Text, Pressable, Image } from "react-native";
import { Course } from "../types/course";
import { BookmarkButton } from "./BookmarkButton";
import { truncate, formatPrice } from "../utils/helpers";

interface Props {
  course: Course;
  isBookmarked: boolean;
  onPress: (course: Course) => void;
  onToggleBookmark: (course: Course) => void;
}

export const CourseCard = React.memo(function CourseCard({
  course,
  isBookmarked,
  onPress,
  onToggleBookmark,
}: Props) {
  const handlePress = useCallback(() => onPress(course), [course, onPress]);
  const handleBookmark = useCallback(
    () => onToggleBookmark(course),
    [course, onToggleBookmark]
  );

  return (
    <Pressable
      onPress={handlePress}
      className="mx-4 mb-3 overflow-hidden rounded-2xl bg-white shadow-sm active:opacity-90"
      style={{ elevation: 2 }}
    >
      <Image
        source={{ uri: course.thumbnail }}
        className="h-40 w-full bg-gray-200"
        resizeMode="cover"
      />
      <View className="p-4">
        <View className="mb-1 flex-row items-center justify-between">
          <View className="rounded-full bg-primary/10 px-2.5 py-1">
            <Text className="text-xs font-medium text-primary">
              {course.category}
            </Text>
          </View>
          <BookmarkButton isBookmarked={isBookmarked} onToggle={handleBookmark} />
        </View>

        <Text className="mb-1 text-base font-bold text-gray-900">
          {truncate(course.title, 50)}
        </Text>

        <Text className="mb-2 text-xs text-gray-500" numberOfLines={2}>
          {course.description}
        </Text>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Image
              source={{ uri: course.instructor.avatar }}
              className="mr-2 h-6 w-6 rounded-full bg-gray-200"
            />
            <Text className="text-xs text-gray-600">{course.instructor.name}</Text>
          </View>
          <Text className="text-sm font-bold text-primary">
            {formatPrice(course.price)}
          </Text>
        </View>

        {course.duration && (
          <Text className="mt-1 text-xs text-gray-400">{course.duration}</Text>
        )}
      </View>
    </Pressable>
  );
});
