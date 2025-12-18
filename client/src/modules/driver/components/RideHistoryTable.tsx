import type { RideHistoryItem } from "../types";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { IndianRupee, Star } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface RideHistoryTableProps {
  rides: RideHistoryItem[];
  onViewDetails?: (ride: RideHistoryItem) => void;
  emptyState?: string;
}

const paymentLabels: Record<RideHistoryItem["paymentMethod"], string> = {
  cash: "Cash",
  card: "Card",
  upi: "UPI",
  wallet: "Wallet",
};

const statusStyles: Record<RideHistoryItem["status"], string> = {
  completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  cancelled: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  ongoing: "bg-blue-500/10 text-blue-600 border-blue-500/30",
  "no-show": "bg-amber-500/10 text-amber-600 border-amber-500/30",
};

export function RideHistoryTable({ rides, onViewDetails, emptyState }: RideHistoryTableProps) {
  if (!rides.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/40 p-10 text-center">
        <h3 className="text-lg font-semibold">No rides found</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          {emptyState ??
            "Try adjusting your filters or expand the date range to see completed trips."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border shadow-sm">
      <Table>
        <TableCaption>Your most recent trips are listed here.</TableCaption>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead className="w-[140px]">Trip</TableHead>
            <TableHead className="min-w-[180px]">Ride</TableHead>
            <TableHead className="min-w-[180px]">Completed</TableHead>
            <TableHead className="min-w-[140px]">Distance</TableHead>
            <TableHead className="min-w-[120px]" colSpan={2}>
              Fare & Payment
            </TableHead>
            <TableHead className="min-w-[120px]">Rating</TableHead>
            <TableHead className="text-right" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rides.map((ride) => (
            <TableRow key={ride.id} className="hover:bg-muted/30">
              <TableCell>
                <div>
                  <p className="font-medium">{ride.id}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(ride.startedAt), "MMM d, yyyy")}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{ride.pickup}</p>
                  <p className="text-xs text-muted-foreground">{ride.dropoff}</p>
                </div>
              </TableCell>
              <TableCell>
                <p className="text-sm font-medium">
                  {format(new Date(ride.completedAt), "MMM d, h:mm a")}
                </p>
                <p className="text-xs text-muted-foreground">
                  Duration {Math.max(5, Math.round((new Date(ride.completedAt).getTime() - new Date(ride.startedAt).getTime()) / (1000 * 60)))} mins
                </p>
              </TableCell>
              <TableCell>
                <p className="font-medium">{ride.distanceKm.toFixed(1)} km</p>
              </TableCell>
              <TableCell className="font-semibold">
                <span className="inline-flex items-center gap-1">
                  <IndianRupee className="h-4 w-4 text-muted-foreground" />
                  {ride.fare}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{paymentLabels[ride.paymentMethod]}</Badge>
              </TableCell>
              <TableCell>
                {ride.rating ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-600">
                    <Star className="h-3.5 w-3.5" />
                    {ride.rating.toFixed(1)}
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">Awaiting</span>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium",
                      statusStyles[ride.status],
                    )}
                  >
                    {ride.status}
                  </Badge>
                  {onViewDetails ? (
                    <Button variant="ghost" size="sm" onClick={() => onViewDetails(ride)}>
                      Details
                    </Button>
                  ) : null}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
