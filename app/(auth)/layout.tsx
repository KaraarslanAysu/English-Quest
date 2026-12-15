import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { localAuthOrigin } from '@/lib/auth/local';
import './auth.css';

export default function AuthLayout({ children }: { children: ReactNode }) {
  if (!localAuthOrigin()) notFound();
  return <main className="eq-auth-screen">
    <section className="eq-card eq-auth-card eq-stack">
      <Link href="/" className="eq-auth-brand">English<span>Quest</span></Link>
      <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
    </section>
  </main>;
}
