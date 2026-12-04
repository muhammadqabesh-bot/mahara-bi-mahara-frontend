import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  acceptLesson,
  cancelLesson,
  confirmLessonCompletion,
  createLesson,
  getLessonById,
  getMyLessons,
  rescheduleLesson,
} from "../api/lessons.api";

const LESSONS_QUERY_KEY = ["lessons"];
const WALLET_DASHBOARD_QUERY_KEY = ["wallet", "dashboard"];

export function useMyLessons(filters) {
  return useQuery({
    queryKey: [...LESSONS_QUERY_KEY, "me", filters],
    queryFn: ({ signal }) => getMyLessons(filters, signal),
  });
}

export function useLesson(lessonId) {
  return useQuery({
    queryKey: [...LESSONS_QUERY_KEY, lessonId],
    queryFn: ({ signal }) => getLessonById(lessonId, signal),
    enabled: lessonId !== null && lessonId !== undefined,
  });
}

function useLessonMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: LESSONS_QUERY_KEY }),
        queryClient.invalidateQueries({
          queryKey: WALLET_DASHBOARD_QUERY_KEY,
        }),
      ]);
    },
  });
}

export function useCreateLesson() {
  return useLessonMutation(createLesson);
}

export function useAcceptLesson() {
  return useLessonMutation(acceptLesson);
}

export function useRescheduleLesson() {
  return useLessonMutation(({ lessonId, payload }) =>
    rescheduleLesson(lessonId, payload),
  );
}

export function useCancelLesson() {
  return useLessonMutation(cancelLesson);
}

export function useConfirmLessonCompletion() {
  return useLessonMutation(confirmLessonCompletion);
}
