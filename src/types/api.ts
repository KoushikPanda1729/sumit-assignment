export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedData<T> {
  page: number;
  limit: number;
  totalPages: number;
  previousPage: boolean;
  nextPage: boolean;
  totalItems: number;
  currentPageItems: number;
  data: T[];
}

export interface FreeApiProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  mainImage: {
    url: string;
    localPath: string;
  };
  subImages: Array<{
    url: string;
    localPath: string;
  }>;
  stock: number;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface FreeApiUser {
  _id: string;
  username: string;
  email: string;
  avatar?: {
    url: string;
    localPath: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface FreeApiLoginResponse {
  user: FreeApiUser;
  accessToken: string;
  refreshToken: string;
}

export interface FreeApiRandomUser {
  id: number;
  name: {
    firstname: string;
    lastname: string;
  };
  login: {
    uuid: string;
    username: string;
  };
  image: {
    url: string;
  };
}
