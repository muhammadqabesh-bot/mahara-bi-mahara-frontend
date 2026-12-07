import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  getDashboardCharts,
  getDashboardPendingActions,
  getDashboardRecentActivities,
  getDashboardSummary,
} from "../api/adminDashboard.api";

export const ADMIN_DASHBOARD_QUERY_KEY = ["admin", "dashboard"];

export function useDashboardSummary(period = "30d") {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, "summary", period],
    queryFn: ({ signal }) => getDashboardSummary(period, signal),
    placeholderData: keepPreviousData,
  });
}

export function useDashboardCharts(period = "30d") {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, "charts", period],
    queryFn: ({ signal }) => getDashboardCharts(period, signal),
    placeholderData: keepPreviousData,
  });
}

export function useDashboardPendingActions() {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, "pending-actions"],
    queryFn: ({ signal }) => getDashboardPendingActions(signal),
  });
}

export function useDashboardRecentActivities(limit = 10) {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, "recent-activities", limit],
    queryFn: ({ signal }) => getDashboardRecentActivities(limit, signal),
  });
}
