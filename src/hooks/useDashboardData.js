import { useQuery } from "@tanstack/react-query";
import { getDashboardData } from "../api/dashboard.api";

export default function useDashboardData() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboardData,
  });
}
