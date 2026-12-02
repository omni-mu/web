'use client';

import { useState } from 'react';
import { Approval, ApproveForm } from '@/components/approve-form';
import { PageHeader } from '@/components/page-header';
import { RecentApprovals } from '@/components/recent-approvals';
import { ui } from '@/lib/ui';

const MAX_RECENT = 5;

export default function ApprovePage() {
  const [approvals, setApprovals] = useState<Approval[]>([]);

  return (
    <>
      <PageHeader title="Approve drivers">
        Enter the email a driver signed up with. Their account is verified the moment you approve.
      </PageHeader>
      <section className={`${ui.panel} max-w-xl`} aria-label="Approve a driver">
        <ApproveForm onApproved={a => setApprovals(current => [a, ...current].slice(0, MAX_RECENT))} />
        <RecentApprovals approvals={approvals} />
      </section>
    </>
  );
}
