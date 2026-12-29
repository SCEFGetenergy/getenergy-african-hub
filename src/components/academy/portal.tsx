import { cn } from "@/lib/utils";

/** Status labels for Academy records shown on the team screens. */
export const STATUS_LABEL: Record<string, string> = {
  submitted: "Submitted", in_review: "In review", contacted: "Contacted", in_progress: "In progress", closed: "Closed",
  uploaded: "Uploaded", approved: "Approved", rejected: "Needs replacing",
  pending_configuration: "Awaiting wallet launch", pending: "Pending", successful: "Paid", failed: "Failed", cancelled: "Cancelled", waiting_list: "Waiting list",
};

export function Pill({ status }: { status: string }) {
  const good = ["approved", "successful", "contacted", "in_progress"].includes(status);
  const bad = ["rejected", "failed"].includes(status);
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
      good ? "bg-brand-green-soft text-brand-green" : bad ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground")}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
