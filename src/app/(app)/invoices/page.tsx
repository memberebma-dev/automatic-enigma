import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { formatDate, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";

export default async function InvoicesPage() {
  const session = await requireSession();

  const invoices = await prisma.invoice.findMany({
    where: { organizationId: session.user.organizationId },
    include: { job: { include: { customer: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900">Invoices</h1>

      <div className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white">
        {invoices.length === 0 ? (
          <p className="p-6 text-sm text-zinc-500">
            No invoices yet. Complete a job and generate one from its detail page.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-2">Number</th>
                <th className="px-4 py-2">Customer</th>
                <th className="px-4 py-2">Job</th>
                <th className="px-4 py-2">Issued</th>
                <th className="px-4 py-2">Total</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="font-medium text-zinc-900 hover:underline"
                    >
                      {invoice.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{invoice.job.customer.name}</td>
                  <td className="px-4 py-3 text-zinc-600">{invoice.job.title}</td>
                  <td className="px-4 py-3 text-zinc-600">{formatDate(invoice.issuedAt)}</td>
                  <td className="px-4 py-3 text-zinc-900">
                    {formatMoney(invoice.total.toString())}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={invoice.status} />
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
