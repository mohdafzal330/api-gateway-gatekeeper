import { ICONS, SectionLayout } from "@/components/console/section-layout";

const NAV = [
  { href: "/tenant", label: "Overview", icon: ICONS.home, exact: true },
  { href: "/tenant/routes", label: "Routes", icon: ICONS.routes },
  { href: "/tenant/activity", label: "Audit log", icon: ICONS.activity },
  { href: "/tenant/organization", label: "Organization", icon: ICONS.settings },
];

export default function TenantLayout({ children }: LayoutProps<"/tenant">) {
  return (
    <SectionLayout label="Tenant" items={NAV}>
      {children}
    </SectionLayout>
  );
}
