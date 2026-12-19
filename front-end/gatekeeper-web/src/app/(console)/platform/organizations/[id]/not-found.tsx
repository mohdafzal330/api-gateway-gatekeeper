import { ButtonLink } from "@/components/ui/button";

export default function OrganizationNotFound() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-contrast/10 px-6 py-16 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 text-xl font-semibold text-fg">Organization not found</h1>
      <p className="mt-1 max-w-sm text-sm text-muted">It may have been deleted, or the link is wrong.</p>
      <ButtonLink href="/platform/organizations" variant="secondary" className="mt-6">
        Back to organizations
      </ButtonLink>
    </div>
  );
}
