"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerOrganization } from "@/lib/actions/register";

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(
    registerOrganization,
    undefined,
  );

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-16">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-zinc-900">
          Start your FieldFlow account
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Create your company workspace to manage jobs, crews, and invoices.
        </p>

        <form action={formAction} className="mt-6 space-y-4">
          <Field label="Company name" name="companyName" placeholder="Acme Plumbing" />
          <Field label="Your name" name="name" placeholder="Jamie Rivera" />
          <Field label="Email" name="email" type="email" placeholder="you@company.com" />
          <Field label="Password" name="password" type="password" placeholder="At least 8 characters" />

          {state?.error ? (
            <p className="text-sm text-red-600">{state.error}</p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
          >
            {pending ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-500">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-zinc-900 underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-700">{label}</span>
      <input
        name={name}
        type={type}
        required
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
      />
    </label>
  );
}
