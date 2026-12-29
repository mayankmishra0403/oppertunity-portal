import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://oppertunity.xyz"),
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-slate-50 px-4 font-sans">
        <div className="max-w-md text-center bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <div className="text-5xl font-black text-blue-700">404</div>
          <h1 className="mt-3 text-xl font-bold text-slate-900">Page Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            This page does not exist on oppertunity.xyz. Head back to browse official sarkari updates.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link href="/en" className="px-4 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold">
              English Home
            </Link>
            <Link href="/hi" className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold">
              हिन्दी होम
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
