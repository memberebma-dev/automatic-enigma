import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;

  const customer = await prisma.customer.findFirst({
    where: { id, organizationId: session.user.organizationId },
    include: {
      jobs: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!customer) notFound();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">{customer.name}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {customer.phone ?? "No phone"} · {customer.email ?? "No email"}
          </p>
          {customer.address ? (
            <p className="text-sm text-zinc-500">{customer.address}</p>
          ) : null}
        </div>
        <Link
          href={`/jobs/new?customerId=${customer.id}`}
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          New job
        </Link>
      </div>

      {customer.notes ? (
        <p className="mt-4 rounded-md bg-white border border-zinc-200 p-3 text-sm text-zinc-600">
          {customer.notes}
        </p>
      ) : null}

      <h2 className="mt-8 text-lg font-medium text-zinc-900">Job history</h2>
      <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 bg-white">
        {customer.jobs.length === 0 ? (
          <p className="p-6 text-sm text-zinc-500">No jobs yet for this customer.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-2">Job</th>
                <th className="px-4 py-2">Scheduled</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {customer.jobs.map((job) => (
                <tr key={job.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/jobs/${job.id}`}
                      className="font-medium text-zinc-900 hover:underline"
                    >
                      {job.title}
                    </Link>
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
  );
}
