import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { searchTeachers } from "../api/teachers.api";

export default function useSearchTeachers(filters, { enabled = true } = {}) {
  return useQuery({
    queryKey: ["teachers", "search", filters],
    queryFn: ({ signal }) => searchTeachers(filters, signal),
    placeholderData: keepPreviousData,
    enabled,
  });
}
