import { FreeApiProduct, FreeApiRandomUser } from "../types/api";
import { Course, Instructor } from "../types/course";

const INSTRUCTOR_NAMES = [
  "Dr. Sarah Chen",
  "Prof. James Wilson",
  "Maria Garcia",
  "Dr. Anil Kumar",
  "Emily Thompson",
  "Robert Johnson",
  "Dr. Lisa Park",
  "Michael Brown",
];

const CATEGORIES = [
  "Web Development",
  "Mobile Development",
  "Data Science",
  "Machine Learning",
  "Cloud Computing",
  "DevOps",
  "UI/UX Design",
  "Cybersecurity",
];

export function mapProductToCourse(
  product: FreeApiProduct,
  index: number
): Course {
  const instructor: Instructor = {
    id: `instructor-${index}`,
    name: INSTRUCTOR_NAMES[index % INSTRUCTOR_NAMES.length],
    avatar: `https://i.pravatar.cc/150?img=${(index % 70) + 1}`,
  };

  return {
    id: product._id,
    title: product.name,
    description: product.description,
    price: product.price,
    thumbnail: product.mainImage?.url || "https://via.placeholder.com/300x200",
    category: CATEGORIES[index % CATEGORIES.length],
    instructor,
    duration: `${Math.floor(Math.random() * 20 + 5)}h ${Math.floor(Math.random() * 60)}m`,
  };
}

export function mapRandomUserToInstructor(
  user: FreeApiRandomUser
): Instructor {
  return {
    id: user.login.uuid,
    name: `${user.name.firstname} ${user.name.lastname}`,
    avatar: user.image?.url || `https://i.pravatar.cc/150?img=${user.id}`,
  };
}

export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}
