export interface Instructor {
  id: string;
  name: string;
  avatar: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  instructor: Instructor;
  duration?: string;
  enrolled?: boolean;
}
