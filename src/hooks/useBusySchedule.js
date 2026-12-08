import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getUserBusySchedule } from "../api/schedule.api";

export function useBusySchedule({
  userId,
  from,
  to,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: ["busy-schedule", userId, from, to],
    queryFn: ({ signal }) =>
      getUserBusySchedule({ userId, from, to }, signal),
    enabled: Boolean(userId && from && to && enabled),
    placeholderData: keepPreviousData,
  });
}
