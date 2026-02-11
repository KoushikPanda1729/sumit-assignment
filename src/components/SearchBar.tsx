import React from "react";
import { View, TextInput, Pressable, Text } from "react-native";

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  placeholder?: string;
}

export const SearchBar = React.memo(function SearchBar({
  value,
  onChangeText,
  onClear,
  placeholder = "Search courses...",
}: Props) {
  return (
    <View className="mx-4 my-3 flex-row items-center rounded-xl bg-gray-100 px-4 py-2.5">
      <Text className="mr-2 text-gray-400">Search</Text>
      <TextInput
        className="flex-1 text-base text-gray-800"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        returnKeyType="search"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <Pressable onPress={onClear} hitSlop={8}>
          <Text className="text-lg text-gray-400">x</Text>
        </Pressable>
      )}
    </View>
  );
});
