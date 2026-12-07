import { useQuery } from "@tanstack/react-query";
import { getSkills } from "../api/discovery.api";

export const ALL_SKILLS_QUERY_KEY = ["skills"];

export function useAllSkills() {
  return useQuery({
    queryKey: ALL_SKILLS_QUERY_KEY,
    queryFn: ({ signal }) => getSkills(signal),
  });
}
