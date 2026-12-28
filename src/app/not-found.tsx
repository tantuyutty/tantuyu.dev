import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start gap-12 px-6 py-36">
      <h2 className="text-3xl">404 - Not Found</h2>
      <p>Could not find requested resource</p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 underline underline-offset-4 hover:no-underline"
      >
        <ArrowLeft className="size-4" /> Return Home
      </Link>
    </main>
  );
}
