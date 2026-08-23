import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { createJob } from "@/lib/actions/jobs";

export default async function NewJobPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  const session = await requireSession();
  const { customerId } = await searchParams;

  const [customers, techs] = await Promise.all([
    prisma.customer.findMany({
      where: { organizationId: session.user.organizationId },
      orderBy: { name: "asc" },
    }),
    prisma.user.findMany({
      where: { organizationId: session.user.organizationId },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-semibold text-zinc-900">New job</h1>

      {customers.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">
          Add a customer first before scheduling a job.
        </p>
      ) : (
        <form action={createJob} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Customer</span>
            <select
              name="customerId"
              required
              defaultValue={customerId ?? ""}
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            >
              <option value="" disabled>
                Select a customer
              </option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Job title</span>
            <input
              name="title"
              required
              placeholder="Water heater replacement"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Description</span>
            <textarea
              name="description"
              rows={3}
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">
              Job address (defaults to customer address)
            </span>
            <input
              name="address"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Assign technician</span>
            <select
              name="assignedTechId"
              defaultValue=""
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            >
              <option value="">Unassigned</option>
              {techs.map((tech) => (
                <option key={tech.id} value={tech.id}>
                  {tech.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Scheduled for</span>
            <input
              type="datetime-local"
              name="scheduledAt"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Create job
          </button>
        </form>
      )}
    </div>
  );
}
