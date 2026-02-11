import React from "react";
import { Pressable, Text } from "react-native";

interface Props {
  isBookmarked: boolean;
  onToggle: () => void;
  size?: "sm" | "lg";
}

export const BookmarkButton = React.memo(function BookmarkButton({
  isBookmarked,
  onToggle,
  size = "sm",
}: Props) {
  const iconSize = size === "lg" ? "text-2xl" : "text-lg";
  return (
    <Pressable onPress={onToggle} hitSlop={12} className="active:opacity-60">
      <Text className={`${iconSize} ${isBookmarked ? "text-accent" : "text-gray-300"}`}>
        {isBookmarked ? "★" : "☆"}
      </Text>
    </Pressable>
  );
});
