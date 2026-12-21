import { Empty, LinkButton, PageHeader } from "@/components/admin/ui";

export default function AdminNotFound() {
  return (
    <>
      <PageHeader title="Page not found" description="This admin page doesn't exist or has moved." />
      <Empty title="Nothing here">
        <LinkButton href="/" variant="secondary">
          Back to the dashboard
        </LinkButton>
      </Empty>
    </>
  );
}
