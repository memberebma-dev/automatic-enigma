"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const TAX_RATE = 0; // Home services tax varies by jurisdiction; wire up per-org later.

export async function generateInvoiceForJob(jobId: string) {
  const session = await requireSession();
  const organizationId = session.user.organizationId;

  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId },
    include: { lineItems: true, invoice: true },
  });
  if (!job) throw new Error("Job not found.");
  if (job.invoice) redirect(`/invoices/${job.invoice.id}`);
  if (job.lineItems.length === 0) {
    throw new Error("Add at least one line item before invoicing.");
  }

  const subtotal = job.lineItems.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.unitPrice),
    0,
  );
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const invoiceCount = await prisma.invoice.count({ where: { organizationId } });
  const number = `INV-${String(invoiceCount + 1).padStart(4, "0")}`;

  const invoice = await prisma.$transaction(async (tx) => {
    const created = await tx.invoice.create({
      data: {
        organizationId,
        jobId,
        number,
        status: "SENT",
        subtotal,
        taxRate: TAX_RATE,
        tax,
        total,
        issuedAt: new Date(),
      },
    });
    await tx.job.update({ where: { id: jobId }, data: { status: "INVOICED" } });
    return created;
  });

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/invoices");
  redirect(`/invoices/${invoice.id}`);
}

export async function markInvoicePaid(invoiceId: string) {
  const session = await requireSession();

  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId: session.user.organizationId },
  });
  if (!invoice) throw new Error("Invoice not found.");

  await prisma.$transaction([
    prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: "PAID", paidAt: new Date() },
    }),
    prisma.job.update({
      where: { id: invoice.jobId },
      data: { status: "PAID" },
    }),
  ]);

  revalidatePath(`/invoices/${invoiceId}`);
  revalidatePath("/invoices");
}
