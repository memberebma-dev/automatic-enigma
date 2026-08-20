"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
};

export async function uploadJobPhoto(formData: FormData) {
  const session = await requireSession();

  const jobId = String(formData.get("jobId") ?? "");
  const caption = String(formData.get("caption") ?? "").trim() || null;
  const file = formData.get("file");

  if (!jobId || !(file instanceof File) || file.size === 0) {
    throw new Error("A job and photo file are required.");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Photo must be under 10MB.");
  }
  const extension = EXTENSION_BY_TYPE[file.type];
  if (!extension) {
    throw new Error("Unsupported image type.");
  }

  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId: session.user.organizationId },
  });
  if (!job) throw new Error("Job not found.");

  const filename = `${randomUUID()}${extension}`;
  const jobDir = path.join(UPLOAD_ROOT, jobId);
  await mkdir(jobDir, { recursive: true });

  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(jobDir, filename), bytes);

  await prisma.jobPhoto.create({
    data: {
      jobId,
      url: `/uploads/${jobId}/${filename}`,
      caption,
    },
  });

  revalidatePath(`/jobs/${jobId}`);
}
