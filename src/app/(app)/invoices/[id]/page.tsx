import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { formatDate, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { markInvoicePaid } from "@/lib/actions/invoices";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;

  const invoice = await prisma.invoice.findFirst({
    where: { id, organizationId: session.user.organizationId },
    include: {
      job: {
        include: { customer: true, lineItems: true },
      },
    },
  });

  if (!invoice) notFound();

  return (
    <div className="max-w-2xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">{invoice.number}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            <Link href={`/customers/${invoice.job.customer.id}`} className="hover:underline">
              {invoice.job.customer.name}
            </Link>{" "}
            ·{" "}
            <Link href={`/jobs/${invoice.job.id}`} className="hover:underline">
              {invoice.job.title}
            </Link>
          </p>
          <p className="mt-1 text-sm text-zinc-500">Issued {formatDate(invoice.issuedAt)}</p>
        </div>
        <StatusBadge status={invoice.status} />
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-2">Description</th>
              <th className="px-4 py-2">Qty</th>
              <th className="px-4 py-2">Unit price</th>
              <th className="px-4 py-2">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {invoice.job.lineItems.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-2 text-zinc-900">{item.description}</td>
                <td className="px-4 py-2 text-zinc-600">{Number(item.quantity)}</td>
                <td className="px-4 py-2 text-zinc-600">
                  {formatMoney(item.unitPrice.toString())}
                </td>
                <td className="px-4 py-2 text-zinc-900">
                  {formatMoney(Number(item.quantity) * Number(item.unitPrice))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t border-zinc-200 p-4 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-zinc-500">Subtotal</span>
            <span className="text-zinc-900">{formatMoney(invoice.subtotal.toString())}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-zinc-500">Tax</span>
            <span className="text-zinc-900">{formatMoney(invoice.tax.toString())}</span>
          </div>
          <div className="flex justify-between border-t border-zinc-200 py-2 font-semibold">
            <span>Total</span>
            <span>{formatMoney(invoice.total.toString())}</span>
          </div>
        </div>
      </div>

      {invoice.status !== "PAID" ? (
        <form action={markInvoicePaid.bind(null, invoice.id)} className="mt-6">
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Mark as paid
          </button>
        </form>
      ) : (
        <p className="mt-6 text-sm text-emerald-700">
          Paid on {formatDate(invoice.paidAt)}
        </p>
      )}
    </div>
  );
}
