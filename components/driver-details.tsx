'use client';

import { useEffect, useState } from 'react';
import { CircleNotch, FileText, WarningCircle } from '@phosphor-icons/react/ssr';
import type { DriverDetails } from '@/lib/drivers';

const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
const label = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

function Field({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{name}</dt>
      <dd className="mt-0.5 break-words text-sm">{value || <span className="text-danger">Not entered</span>}</dd>
    </div>
  );
}

// Loaded only when a row is opened, so the list stays light.
export function DriverDetailsPanel({ id }: { id: string }) {
  const [details, setDetails] = useState<DriverDetails | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    fetch(`/api/approve/details?id=${encodeURIComponent(id)}`, { cache: 'no-store' })
      .then(async r => {
        const data = await r.json().catch(() => ({}));
        if (!live) return;
        if (r.ok) setDetails(data);
        else setError(data.error ?? 'Could not load the details.');
      })
      .catch(() => live && setError('Could not reach the server.'));
    return () => {
      live = false;
    };
  }, [id]);

  if (error) {
    return (
      <p className="flex items-center gap-2 text-sm text-danger">
        <WarningCircle size={18} aria-hidden="true" />
        {error}
      </p>
    );
  }
  if (!details) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted" role="status">
        <CircleNotch size={18} className="animate-spin" aria-hidden="true" />
        Loading details…
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field name="Driving licence" value={details.license} />
        <Field name="Vehicle" value={[details.vehicle, details.plate].filter(Boolean).join(' · ')} />
        <Field name="Account holder" value={details.holder} />
        <Field name="Bank account" value={details.account} />
        <Field name="IFSC" value={details.ifsc} />
        <Field name="Referral code" value={details.referral} />
        <Field name="Signed up" value={when(details.joined)} />
        <Field name="Last updated" value={when(details.updated)} />
      </dl>

      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Documents uploaded</h3>
        {details.documents.length === 0 ? (
          <p className="text-sm text-danger">No documents uploaded.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {details.documents.map((d, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl border border-line p-3">
                <FileText size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold">{label(d.type)}</p>
                  {d.number && <p className="break-all text-muted">{d.number}</p>}
                  <p className="text-muted">
                    {d.verified ? 'Verified' : 'Not verified'}
                    {d.status ? ` · AI read: ${d.status}` : ''}
                  </p>
                  {d.reason && <p className="text-danger">{d.reason}</p>}
                  {d.url ? (
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-medium text-brand underline-offset-2 hover:underline">
                      Open image
                    </a>
                  ) : (
                    <p className="text-danger">No image</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
