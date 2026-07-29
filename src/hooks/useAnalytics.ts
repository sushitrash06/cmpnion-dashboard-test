import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "../api/analyticsApi";
import { QUERY_KEYS } from "../constants";

export function useAnalytics(timeRange: "7d" | "30d" = "30d") {
  return useQuery({
    queryKey: [QUERY_KEYS.analytics, timeRange],
    queryFn: () => analyticsApi.getAnalyticsData(timeRange),
    staleTime: 5 * 60 * 1000,
  });
}
