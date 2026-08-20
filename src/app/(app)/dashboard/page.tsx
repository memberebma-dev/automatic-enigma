import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";

export default async function DashboardPage() {
  const session = await requireSession();
  const organizationId = session.user.organizationId;

  const [scheduledCount, inProgressCount, unpaidInvoices, upcomingJobs] =
    await Promise.all([
      prisma.job.count({ where: { organizationId, status: "SCHEDULED" } }),
      prisma.job.count({ where: { organizationId, status: "IN_PROGRESS" } }),
      prisma.invoice.findMany({
        where: { organizationId, status: { in: ["DRAFT", "SENT"] } },
        select: { total: true },
      }),
      prisma.job.findMany({
        where: { organizationId, status: { in: ["SCHEDULED", "IN_PROGRESS"] } },
        include: { customer: true, assignedTech: true },
        orderBy: { scheduledAt: "asc" },
        take: 8,
      }),
    ]);

  const unpaidTotal = unpaidInvoices.reduce(
    (sum, invoice) => sum + Number(invoice.total),
    0,
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {session.user.name ? `Welcome back, ${session.user.name}.` : ""}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Scheduled jobs" value={String(scheduledCount)} />
        <StatCard label="In progress" value={String(inProgressCount)} />
        <StatCard label="Outstanding invoices" value={formatMoney(unpaidTotal)} />
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-zinc-900">Upcoming jobs</h2>
          <Link
            href="/jobs/new"
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            New job
          </Link>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {upcomingJobs.length === 0 ? (
            <p className="p-6 text-sm text-zinc-500">
              No scheduled jobs yet. Create one to get started.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-2">Job</th>
                  <th className="px-4 py-2">Customer</th>
                  <th className="px-4 py-2">Tech</th>
                  <th className="px-4 py-2">Scheduled</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {upcomingJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="font-medium text-zinc-900 hover:underline"
                      >
                        {job.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{job.customer.name}</td>
                    <td className="px-4 py-3 text-zinc-600">
                      {job.assignedTech?.name ?? "Unassigned"}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {formatDateTime(job.scheduledAt)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={job.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-zinc-900">{value}</p>
    </div>
  );
}
