"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import type { JobStatus, LineItemType } from "@prisma/client";

export async function createJob(formData: FormData) {
  const session = await requireSession();

  const customerId = String(formData.get("customerId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const address = String(formData.get("address") ?? "").trim() || null;
  const assignedTechId = String(formData.get("assignedTechId") ?? "") || null;
  const scheduledAtRaw = String(formData.get("scheduledAt") ?? "");

  if (!customerId || !title) {
    throw new Error("Customer and job title are required.");
  }

  const customer = await prisma.customer.findFirst({
    where: { id: customerId, organizationId: session.user.organizationId },
  });
  if (!customer) {
    throw new Error("Customer not found.");
  }

  const job = await prisma.job.create({
    data: {
      organizationId: session.user.organizationId,
      customerId,
      title,
      description,
      address: address ?? customer.address,
      assignedTechId,
      scheduledAt: scheduledAtRaw ? new Date(scheduledAtRaw) : null,
    },
  });

  revalidatePath("/jobs");
  redirect(`/jobs/${job.id}`);
}

export async function updateJobStatus(jobId: string, status: JobStatus) {
  const session = await requireSession();

  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId: session.user.organizationId },
  });
  if (!job) throw new Error("Job not found.");

  await prisma.job.update({
    where: { id: jobId },
    data: {
      status,
      completedAt: status === "COMPLETED" ? new Date() : job.completedAt,
    },
  });

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/jobs");
}

export async function addLineItem(formData: FormData) {
  const session = await requireSession();

  const jobId = String(formData.get("jobId") ?? "");
  const type = String(formData.get("type") ?? "LABOR") as LineItemType;
  const description = String(formData.get("description") ?? "").trim();
  const quantity = Number(formData.get("quantity") ?? 1);
  const unitPrice = Number(formData.get("unitPrice") ?? 0);

  if (!jobId || !description || !Number.isFinite(quantity) || !Number.isFinite(unitPrice)) {
    throw new Error("Valid job, description, quantity, and price are required.");
  }

  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId: session.user.organizationId },
  });
  if (!job) throw new Error("Job not found.");

  await prisma.lineItem.create({
    data: { jobId, type, description, quantity, unitPrice },
  });

  revalidatePath(`/jobs/${jobId}`);
}

export async function deleteLineItem(lineItemId: string, jobId: string) {
  const session = await requireSession();

  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId: session.user.organizationId },
  });
  if (!job) throw new Error("Job not found.");

  await prisma.lineItem.delete({ where: { id: lineItemId } });
  revalidatePath(`/jobs/${jobId}`);
}
