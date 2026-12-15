'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLink({ to, href, className, end, children, ...props }) {
  const pathname = usePathname();
  const target = href || to || '/';
  const isActive = end ? pathname === target : pathname === target || (target !== '/' && pathname.startsWith(target + '/'));
  const resolvedClass = typeof className === 'function' ? className({ isActive }) : className;

  return (
    <Link href={target} className={resolvedClass} {...props}>
      {children}
    </Link>
  );
}
