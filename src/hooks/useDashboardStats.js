import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "../api/dashboard.api";

export default function useDashboardStats() {
  return useQuery({
    queryKey: ["wallet", "dashboard"],
    queryFn: getDashboardStats,
    enabled: !!localStorage.getItem("token"),
  });
}
