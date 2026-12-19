import { ICONS, SectionLayout } from "@/components/console/section-layout";

const NAV = [
  { href: "/platform", label: "Overview", icon: ICONS.home, exact: true },
  { href: "/platform/organizations", label: "Organizations", icon: ICONS.building },
];

export default function PlatformLayout({ children }: LayoutProps<"/platform">) {
  return (
    <SectionLayout label="Platform" items={NAV}>
      {children}
    </SectionLayout>
  );
}
