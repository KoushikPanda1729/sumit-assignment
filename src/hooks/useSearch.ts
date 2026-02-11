import { useState, useMemo, useCallback } from "react";
import { Course } from "../types/course";
import { debounce } from "../utils/helpers";
import { TIMEOUTS } from "../utils/constants";

export function useSearch(courses: Course[]) {
  const [query, setQuery] = useState("");
  const [filteredCourses, setFilteredCourses] = useState<Course[]>(courses);

  const performFilter = useCallback(
    (searchQuery: string, courseList: Course[]) => {
      if (!searchQuery.trim()) {
        setFilteredCourses(courseList);
        return;
      }
      const lower = searchQuery.toLowerCase();
      setFilteredCourses(
        courseList.filter(
          (c) =>
            c.title.toLowerCase().includes(lower) ||
            c.category.toLowerCase().includes(lower) ||
            c.instructor.name.toLowerCase().includes(lower)
        )
      );
    },
    []
  );

  const debouncedFilter = useMemo(
    () => debounce((q: string) => performFilter(q, courses), TIMEOUTS.SEARCH_DEBOUNCE),
    [courses, performFilter]
  );

  const onSearch = useCallback(
    (text: string) => {
      setQuery(text);
      debouncedFilter(text);
    },
    [debouncedFilter]
  );

  const clearSearch = useCallback(() => {
    setQuery("");
    setFilteredCourses(courses);
  }, [courses]);

  return { query, filteredCourses, onSearch, clearSearch };
}
