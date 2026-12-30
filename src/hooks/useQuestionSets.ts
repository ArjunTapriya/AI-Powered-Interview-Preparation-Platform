import { useQuery } from "@tanstack/react-query";
import { useApp } from "../store/AppContext";
import { apiFetch } from "../utils/apiFetch";

export function useQuestionSets(enabled = true) {
  const { user, accessToken } = useApp();
  return useQuery({
    queryKey: ["questions", "sets", user.email],
    enabled: enabled && Boolean(accessToken),
    queryFn: async ({ signal }) => {
      const response = await apiFetch("/questions/sets", { signal });
      const result = await response.json();
      if (!response.ok || !result.success || !result.data?.sets) {
        throw new Error("Unable to load question sets.");
      }
      return result.data.sets;
    },
    retry: 1,
  });
}
