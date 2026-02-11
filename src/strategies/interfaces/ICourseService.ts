import { Course } from "../../types/course";

export interface ICourseService {
  fetchCourses(page: number, limit: number): Promise<{ courses: Course[]; hasMore: boolean; total: number }>;
  fetchCourseById(id: string): Promise<Course>;
}
