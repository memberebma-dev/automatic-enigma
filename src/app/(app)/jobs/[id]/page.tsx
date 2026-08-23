import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { JobStatusActions } from "@/components/job-status-actions";
import { addLineItem, deleteLineItem } from "@/lib/actions/jobs";
import { uploadJobPhoto } from "@/lib/actions/photos";
import { generateInvoiceForJob } from "@/lib/actions/invoices";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;

  const job = await prisma.job.findFirst({
    where: { id, organizationId: session.user.organizationId },
    include: {
      customer: true,
      assignedTech: true,
      lineItems: { orderBy: { createdAt: "asc" } },
      photos: { orderBy: { createdAt: "desc" } },
      invoice: true,
    },
  });

  if (!job) notFound();

  const subtotal = job.lineItems.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.unitPrice),
    0,
  );

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-zinc-500">
            <Link href={`/customers/${job.customer.id}`} className="hover:underline">
              {job.customer.name}
            </Link>
          </p>
          <h1 className="text-2xl font-semibold text-zinc-900">{job.title}</h1>
          <div className="mt-2 flex items-center gap-3 text-sm text-zinc-500">
            <StatusBadge status={job.status} />
            <span>Scheduled {formatDateTime(job.scheduledAt)}</span>
            <span>· Tech: {job.assignedTech?.name ?? "Unassigned"}</span>
          </div>
          {job.address ? (
            <p className="mt-1 text-sm text-zinc-500">{job.address}</p>
          ) : null}
          {job.description ? (
            <p className="mt-3 text-sm text-zinc-700">{job.description}</p>
          ) : null}
        </div>
        <JobStatusActions jobId={job.id} status={job.status} />
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-medium text-zinc-900">Line items</h2>
        <div className="mt-3 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {job.lineItems.length === 0 ? (
            <p className="p-4 text-sm text-zinc-500">No line items yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2">Description</th>
                  <th className="px-4 py-2">Qty</th>
                  <th className="px-4 py-2">Unit price</th>
                  <th className="px-4 py-2">Total</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {job.lineItems.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-2 text-zinc-600">{item.type}</td>
                    <td className="px-4 py-2 text-zinc-900">{item.description}</td>
                    <td className="px-4 py-2 text-zinc-600">{Number(item.quantity)}</td>
                    <td className="px-4 py-2 text-zinc-600">
                      {formatMoney(item.unitPrice.toString())}
                    </td>
                    <td className="px-4 py-2 text-zinc-900">
                      {formatMoney(Number(item.quantity) * Number(item.unitPrice))}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {!job.invoice ? (
                        <form
                          action={deleteLineItem.bind(null, item.id, job.id)}
                        >
                          <button className="text-xs text-red-600 hover:underline">
                            Remove
                          </button>
                        </form>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} className="px-4 py-2 text-right font-medium text-zinc-700">
                    Subtotal
                  </td>
                  <td className="px-4 py-2 font-semibold text-zinc-900">
                    {formatMoney(subtotal)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          )}
        </div>

        {!job.invoice ? (
          <form action={addLineItem} className="mt-3 flex flex-wrap items-end gap-2">
            <input type="hidden" name="jobId" value={job.id} />
            <label className="text-xs text-zinc-500">
              Type
              <select
                name="type"
                defaultValue="LABOR"
                className="mt-1 block rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
              >
                <option value="LABOR">Labor</option>
                <option value="PART">Part</option>
                <option value="FEE">Fee</option>
              </select>
            </label>
            <label className="flex-1 text-xs text-zinc-500">
              Description
              <input
                name="description"
                required
                className="mt-1 w-full rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs text-zinc-500">
              Qty
              <input
                name="quantity"
                type="number"
                step="0.01"
                defaultValue="1"
                required
                className="mt-1 w-20 rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs text-zinc-500">
              Unit price
              <input
                name="unitPrice"
                type="number"
                step="0.01"
                required
                className="mt-1 w-28 rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
              />
            </label>
            <button
              type="submit"
              className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800"
            >
              Add
            </button>
          </form>
        ) : null}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-medium text-zinc-900">Photos</h2>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {job.photos.map((photo) => (
            <div key={photo.id} className="overflow-hidden rounded-lg border border-zinc-200">
              <Image
                src={photo.url}
                alt={photo.caption ?? "Job photo"}
                width={200}
                height={200}
                className="h-28 w-full object-cover"
              />
            </div>
          ))}
        </div>

        <form
          action={uploadJobPhoto}
          className="mt-3 flex items-end gap-2"
        >
          <input type="hidden" name="jobId" value={job.id} />
          <label className="text-xs text-zinc-500">
            Photo
            <input
              name="file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic"
              required
              className="mt-1 block text-sm"
            />
          </label>
          <label className="text-xs text-zinc-500">
            Caption
            <input
              name="caption"
              className="mt-1 rounded-md border border-zinc-300 px-2 py-1.5 text-sm"
            />
          </label>
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Upload
          </button>
        </form>
      </section>

      <section className="mt-8 flex items-center justify-between rounded-lg border border-zinc-200 bg-white p-4">
        {job.invoice ? (
          <>
            <p className="text-sm text-zinc-700">
              Invoiced as{" "}
              <Link href={`/invoices/${job.invoice.id}`} className="font-medium underline">
                {job.invoice.number}
              </Link>
            </p>
            <StatusBadge status={job.invoice.status} />
          </>
        ) : (
          <>
            <p className="text-sm text-zinc-500">
              {job.status === "COMPLETED"
                ? "Job complete — generate the invoice."
                : "Invoicing unlocks once the job is completed."}
            </p>
            <form action={generateInvoiceForJob.bind(null, job.id)}>
              <button
                type="submit"
                disabled={job.status !== "COMPLETED" || job.lineItems.length === 0}
                className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Generate invoice
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
