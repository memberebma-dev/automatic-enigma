const COLORS: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  INVOICED: "bg-purple-100 text-purple-700",
  PAID: "bg-zinc-200 text-zinc-700",
  CANCELED: "bg-red-100 text-red-700",
  DRAFT: "bg-zinc-100 text-zinc-600",
  SENT: "bg-purple-100 text-purple-700",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
        COLORS[status] ?? "bg-zinc-100 text-zinc-600"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
