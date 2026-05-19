import { useQuery } from "@tanstack/react-query";
import { fetchRunRaw } from "@/lib/api";
import { isRunInProgress, RUN_POLL_INTERVAL_MS } from "@/lib/mappers";

export function useRunQuery(runId: string | undefined) {
  return useQuery({
    queryKey: ["run", runId],
    queryFn: () => fetchRunRaw(runId!),
    enabled: Boolean(runId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && isRunInProgress(status) ? RUN_POLL_INTERVAL_MS : false;
    },
  });
}
