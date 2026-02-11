import { ICourseService } from "../interfaces/ICourseService";
import { IHttpClient } from "../interfaces/IHttpClient";
import { Course } from "../../types/course";
import { ApiResponse, FreeApiProduct, PaginatedData } from "../../types/api";
import { API_BASE_URL, SERVICE_KEYS } from "../../utils/constants";
import { mapProductToCourse } from "../../utils/helpers";
import { ServiceContainer } from "../container";

export class FreeApiCourseService implements ICourseService {
  private get http(): IHttpClient {
    return ServiceContainer.getInstance().resolve<IHttpClient>(SERVICE_KEYS.HTTP_CLIENT);
  }

  async fetchCourses(
    page: number,
    limit: number
  ): Promise<{ courses: Course[]; hasMore: boolean; total: number }> {
    const response = await this.http.get<
      ApiResponse<PaginatedData<FreeApiProduct>>
    >(`${API_BASE_URL}/public/randomproducts?page=${page}&limit=${limit}`);

    if (!response.ok) {
      throw new Error("Failed to fetch courses");
    }

    const paginated = response.data.data;
    const courses = paginated.data.map((product, index) =>
      mapProductToCourse(product, (page - 1) * limit + index)
    );

    return {
      courses,
      hasMore: paginated.nextPage,
      total: paginated.totalItems,
    };
  }

  async fetchCourseById(id: string): Promise<Course> {
    const response = await this.http.get<ApiResponse<FreeApiProduct>>(
      `${API_BASE_URL}/public/randomproducts/${id}`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch course");
    }

    return mapProductToCourse(response.data.data, 0);
  }
}
