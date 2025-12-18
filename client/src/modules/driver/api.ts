import { driverMockData } from "./mockData";
import type { DriverMockData } from "./types";

const DEFAULT_DELAY = 480;

const deepClone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const withLatency = async <T>(value: T, delay = DEFAULT_DELAY): Promise<T> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(deepClone(value)), delay);
  });

export const driverApi = {
  getProfile: () => withLatency(driverMockData.profile),
  getRideHistory: () => withLatency(driverMockData.rideHistory),
  getRideRequests: () => withLatency(driverMockData.rideRequests, 320),
  getEarningsSummary: () => withLatency(driverMockData.earningsSummary),
  getEarningsBreakdown: () => withLatency(driverMockData.earningsBreakdown),
  getPayments: () => withLatency(driverMockData.payments, 360),
  getNotifications: () => withLatency(driverMockData.notifications, 200),
  getLeaderboard: () => withLatency(driverMockData.leaderboard),
  getAchievements: () => withLatency(driverMockData.achievements),
  getAnalytics: () => withLatency(driverMockData.analytics),
  getAvailabilityLog: () => withLatency(driverMockData.availabilityLog),
  getSupportFaqs: () => withLatency(driverMockData.supportFaqs),
  getSupportTickets: () => withLatency(driverMockData.supportTickets),
  getRideHeatmap: () => withLatency(driverMockData.rideHeatmap, 250),
  getSettings: () => withLatency(driverMockData.settings),
};

export type DriverApi = typeof driverApi;

export type DriverQueryKey = keyof DriverMockData;
