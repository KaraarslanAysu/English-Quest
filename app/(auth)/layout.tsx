import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { localAuthOrigin } from '@/lib/auth/local';

export default function AuthLayout({ children }: { children: ReactNode }) {
  if (!localAuthOrigin()) notFound();
  return <main className="eq-container eq-stack">{children}</main>;
}
