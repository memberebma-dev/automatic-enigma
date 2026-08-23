"use client";

import { useTransition } from "react";
import { updateJobStatus } from "@/lib/actions/jobs";
import type { JobStatus } from "@prisma/client";

const NEXT_STATUS: Partial<Record<JobStatus, { label: string; status: JobStatus }[]>> = {
  SCHEDULED: [
    { label: "Start job", status: "IN_PROGRESS" },
    { label: "Cancel", status: "CANCELED" },
  ],
  IN_PROGRESS: [{ label: "Mark completed", status: "COMPLETED" }],
};

export function JobStatusActions({
  jobId,
  status,
}: {
  jobId: string;
  status: JobStatus;
}) {
  const [pending, startTransition] = useTransition();
  const actions = NEXT_STATUS[status];

  if (!actions) return null;

  return (
    <div className="flex gap-2">
      {actions.map((action) => (
        <button
          key={action.status}
          disabled={pending}
          onClick={() => startTransition(() => updateJobStatus(jobId, action.status))}
          className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
