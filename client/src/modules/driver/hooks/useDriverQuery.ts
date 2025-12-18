import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import type { DriverQueryKey } from "../api";

export const driverQueryKeys = {
  profile: ["driver", "profile"] as const,
  rideHistory: ["driver", "rideHistory"] as const,
  rideRequests: ["driver", "rideRequests"] as const,
  earningsSummary: ["driver", "earnings", "summary"] as const,
  earningsBreakdown: ["driver", "earnings", "breakdown"] as const,
  payments: ["driver", "payments"] as const,
  notifications: ["driver", "notifications"] as const,
  leaderboard: ["driver", "leaderboard"] as const,
  achievements: ["driver", "achievements"] as const,
  analytics: ["driver", "analytics"] as const,
  availabilityLog: ["driver", "availabilityLog"] as const,
  supportFaqs: ["driver", "support", "faqs"] as const,
  supportTickets: ["driver", "support", "tickets"] as const,
  rideHeatmap: ["driver", "analytics", "heatmap"] as const,
  settings: ["driver", "settings"] as const,
};

type QueryResult<Key extends DriverQueryKey, Data> = UseQueryOptions<Data, Error, Data> & {
  select?: (data: Data) => Data;
};

export function useDriverQuery<Key extends DriverQueryKey, Data>(
  key: Key,
  fetcher: () => Promise<Data>,
  options?: QueryResult<Key, Data>,
) {
  return useQuery({
    queryKey: driverQueryKeys[key],
    queryFn: fetcher,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    ...options,
  });
}
