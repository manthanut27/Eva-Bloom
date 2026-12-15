import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ADMIN_NAV_ITEMS } from './adminUtils';

const STATUS_STYLE_MAP = {
  PENDING: 'eva-badge eva-badge-amber',
  CONFIRMED: 'eva-badge eva-badge-primary',
  DISPATCHED: 'eva-badge eva-badge-primary',
  DELIVERED: 'eva-badge eva-badge-sage',
  APPROVED: 'eva-badge eva-badge-sage',
  PAID: 'eva-badge eva-badge-sage',
  ACTIVE: 'eva-badge eva-badge-sage',
  CANCELLED: 'eva-badge eva-badge-error',
  REJECTED: 'eva-badge eva-badge-error',
  BANNED: 'eva-badge eva-badge-error',
  FAILED: 'eva-badge eva-badge-error',
};

export const AdminStatusBadge = ({ status, className = '' }) => {
  const normalized = String(status || '').toUpperCase();
  const badgeClass = STATUS_STYLE_MAP[normalized] || 'eva-badge eva-badge-neutral';
  return <span className={`${badgeClass} ${className}`}>{status}</span>;
};

export const AdminMobileNav = () => {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Admin sections"
      className="md:hidden -mx-4 px-4 mb-6 pb-3 border-b border-eva-outline-variant/60 overflow-x-auto flex items-center gap-2"
    >
      {ADMIN_NAV_ITEMS.map((item) => {
        const NavIcon = item.icon;
        const active =
          pathname === item.to ||
          (item.to !== '/admin/dashboard' && pathname.startsWith(item.to));
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
              active
                ? 'bg-eva-primary-fixed text-eva-primary border border-eva-primary/30'
                : 'bg-eva-surface-container-low text-eva-on-surface-variant hover:text-eva-on-surface'
            }`}
          >
            <NavIcon className="w-3.5 h-3.5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
};

export const AdminPageHeader = ({
  title,
  subtitle,
  badge,
  backTo,
  backLabel = 'Back',
  actions,
}) => {
  return (
    <header className="mb-8">
      <AdminMobileNav />

      {backTo && (
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-eva-on-surface-variant hover:text-eva-primary transition-colors mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {backLabel}
        </Link>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-eva-outline-variant/60">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-serif font-medium text-eva-on-surface tracking-tight">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="text-sm text-eva-on-surface-variant mt-1">{subtitle}</p>
          )}
        </div>

        {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
      </div>
    </header>
  );
};

export const AdminTableSkeleton = ({ rows = 5 }) => (
  <div className="p-6 space-y-4">
    <div className="eva-skeleton h-9 w-full rounded" />
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="eva-skeleton h-14 w-full rounded" />
    ))}
  </div>
);

export const AdminEmptyState = ({ icon, title, description, action }) => {
  const EmptyIcon = icon;
  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      {EmptyIcon && (
        <div className="w-11 h-11 rounded-full bg-eva-surface-container-low border border-eva-outline-variant/60 flex items-center justify-center mb-4 text-eva-on-surface-variant">
          <EmptyIcon className="w-5 h-5" />
        </div>
      )}
      <p className="text-base font-medium text-eva-on-surface mb-1">{title}</p>
      {description && (
        <p className="text-sm text-eva-on-surface-variant max-w-md mb-4">{description}</p>
      )}
      {action}
    </div>
  );
};
