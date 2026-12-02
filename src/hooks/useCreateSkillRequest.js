import { useMutation } from "@tanstack/react-query";
import { createSkillRequest } from "../api/skills.api";

export function useCreateSkillRequest() {
  return useMutation({ mutationFn: createSkillRequest });
}
