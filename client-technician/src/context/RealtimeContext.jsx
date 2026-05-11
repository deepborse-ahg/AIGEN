import { createContext, useContext } from "react";

export const RealtimeContext = createContext({
  counters: { pendingRequests: 0, activeJobs: 0, completedJobs: 0 },
  notificationCount: 0,
  liveStatus: "offline"
});

export function useRealtime() {
  return useContext(RealtimeContext);
}
