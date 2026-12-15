import { Suspense, type ReactNode } from 'react';
import AuthBrand from '@/components/account/AuthBrand';
import { notFound } from 'next/navigation';
import { localAuthOrigin } from '@/lib/auth/local';
import './auth.css';

export default function AuthLayout({ children }: { children: ReactNode }) {
  if (!localAuthOrigin()) notFound();
  return <main className="eq-auth-screen">
    <section className="eq-card eq-auth-card eq-stack">
      <AuthBrand home><span className="eq-auth-local">Local test</span></AuthBrand>
      <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
    </section>
  </main>;
}
