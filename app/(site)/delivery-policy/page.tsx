import type { Metadata } from 'next';
import Link from 'next/link';
import { DRIVER_APP, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Delivery, Refund & Grievance Policy',
  description:
    'How Omni delivers parcels and food in South Bengaluru: what we carry, fees, cancellations, refunds, rider payouts and how to raise a complaint.',
  alternates: { canonical: `${SITE_URL}/delivery-policy` },
};

const SUPPORT_PHONE = '9008894662';
const SUPPORT_EMAIL = 'officialcodelyt@gmail.com';

const Mark = () => (
  <svg viewBox="0 0 48 28" aria-hidden="true">
    <rect x="3" y="3" width="42" height="22" rx="11" fill="none" stroke="currentColor" strokeWidth="5" />
  </svg>
);

const BackIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

export default function DeliveryPolicyPage() {
  return (
    <>
      <header className="nav">
        <Link href="/" className="logo" aria-label="Omni home">
          <Mark />
          <span>Omni</span>
        </Link>
        <nav aria-label="Primary">
          <Link href="/terms">Terms</Link>
        </nav>
        <a href={DRIVER_APP} target="_blank" rel="noopener noreferrer" className="btn btn-yellow btn-sm">
          Drive with Omni
        </a>
      </header>

      <div className="legal-header">
        <Link href="/" className="back-link">
          <BackIcon /> Back to Home
        </Link>
        <h1>Delivery, Refund &amp; Grievance Policy</h1>
        <p className="meta">Last Updated: December 2, 2026 | Applies to deliveries booked through the ONDC network and Omni apps</p>
      </div>

      <main className="legal-body">
        <nav className="legal-toc" aria-label="Table of contents">
          <h2>Contents</h2>
          <ol>
            <li><a href="#service">1. The service</a></li>
            <li><a href="#items">2. What we carry</a></li>
            <li><a href="#fees">3. Fees and payment</a></li>
            <li><a href="#cancel">4. Cancellations</a></li>
            <li><a href="#failed">5. Failed and returned deliveries</a></li>
            <li><a href="#refunds">6. Refunds and claims</a></li>
            <li><a href="#payouts">7. Rider payouts and settlement</a></li>
            <li><a href="#privacy">8. Your data</a></li>
            <li><a href="#grievance">9. Complaints and the Grievance Officer</a></li>
            <li><a href="#law">10. Law and changes</a></li>
          </ol>
        </nav>

        <section id="service" className="legal-section">
          <h2>1. The service</h2>
          <p>
            Vitafusion Technologies LLP, which runs Omni (&quot;Omni&quot;, GSTIN 29ABBFV3822D1ZA), provides point-to-point hyperlocal delivery of parcels and food by independent
            riders on two-wheelers. A delivery is requested by a buyer app on the Open Network for Digital Commerce (ONDC), or through an Omni app,
            and carried out from the pickup address to the drop address.
          </p>
          <ul>
            <li><strong>Where:</strong> Jayanagar, JP Nagar, Koramangala and Begur in South Bengaluru. Pickup and drop must both be inside these areas.</li>
            <li><strong>When:</strong> every day, 7:00 am to midnight IST. Orders outside these hours are declined.</li>
            <li><strong>How:</strong> by bike only. No cars, vans or cycles.</li>
            <li><strong>Batching:</strong> a rider may carry up to two orders on a nearby route. This adds at most 10 minutes to either delivery and never after the first pickup has been made.</li>
          </ul>
        </section>

        <section id="items" className="legal-section">
          <h2>2. What we carry</h2>
          <p>Each order may weigh up to <strong>10 kg</strong> and must fit safely on a motorbike. The sender must pack the item properly and describe it truthfully.</p>
          <p>We do not carry, and the rider may refuse or return, any of the following:</p>
          <ul>
            <li>cash, jewellery, precious stones, negotiable instruments, or valuables above ₹5,000 in declared value;</li>
            <li>alcohol, tobacco, drugs, or any item whose sale or carriage is illegal in India;</li>
            <li>weapons, explosives, flammable, corrosive or otherwise hazardous goods;</li>
            <li>live animals, human remains, or perishable items without suitable packing;</li>
            <li>prescription medicines unless the sender is a licensed pharmacy and the order carries the bill;</li>
            <li>anything not allowed by the terms of the buying app or by the law.</li>
          </ul>
          <p>The rider is not required to open a sealed package. If we have reason to believe an item is prohibited, we may cancel the order and the sender stays liable for the fee.</p>
        </section>

        <section id="fees" className="legal-section">
          <h2>3. Fees and payment</h2>
          <ul>
            <li>The delivery fee is <strong>₹30</strong> for the first 2 km and <strong>₹8 per km</strong> after that, based on the road distance between pickup and drop. Taxes are added where they apply.</li>
            <li>The fee shown when you confirm the order is the fee you pay. It does not change because of traffic or the rider&apos;s route.</li>
            <li><strong>Cash on delivery is not offered.</strong> The delivery fee is paid in advance through the buying app. We do not collect the price of goods from the recipient.</li>
            <li>Any extra charge for a return, described in section 5, is shown before you confirm.</li>
          </ul>
        </section>

        <section id="cancel" className="legal-section">
          <h2>4. Cancellations</h2>
          <ul>
            <li><strong>Before a rider is assigned:</strong> free. The full delivery fee is refunded.</li>
            <li><strong>After a rider is assigned</strong> (on the way to pickup, at pickup, or carrying the item): the delivery fee is charged in full, because the rider has already given up time and other work.</li>
            <li><strong>If no rider accepts</strong> within the allowed time, the order is cancelled automatically and nothing is charged.</li>
            <li><strong>If Omni or the rider cancels</strong> (for example, a breakdown or an unsafe pickup), you are never charged, and we try to reassign the order first.</li>
          </ul>
        </section>

        <section id="failed" className="legal-section">
          <h2>5. Failed and returned deliveries</h2>
          <p>
            If the recipient cannot be reached after reasonable attempts, refuses the item, or the address cannot be found, the rider will report
            it and the order goes back to the sender.
          </p>
          <ul>
            <li><strong>Return to sender:</strong> charged as a second delivery over the same route, unless the sender asked us not to return it.</li>
            <li><strong>Sender does not want it back:</strong> the rider is told not to return it, and the item is disposed of or kept at the rider&apos;s discretion. Omni is not liable for it afterwards.</li>
            <li>The sender is responsible for giving a correct address and a phone number that is answered.</li>
          </ul>
        </section>

        <section id="refunds" className="legal-section">
          <h2>6. Refunds and claims</h2>
          <p>You are entitled to a refund of the delivery fee when:</p>
          <ul>
            <li>the order was cancelled in a way that is free under section 4;</li>
            <li>the item was not delivered and was not returned for a reason covered in section 5;</li>
            <li>the order was delivered more than <strong>60 minutes late</strong> because of our fault, not because of the sender or recipient.</li>
          </ul>
          <h3>Lost or damaged items</h3>
          <p>
            If an item is lost or damaged while with the rider, we compensate the verified value of the item up to <strong>₹5,000</strong> per order,
            in addition to refunding the delivery fee. Claims need proof of value (a bill or invoice) and, for damage, a photograph. Raise the claim
            within <strong>48 hours</strong> of the delivery or the expected delivery time.
          </p>
          <h3>How refunds are paid</h3>
          <p>
            Approved refunds go back through the buying app to the original payment method. They normally reach you within <strong>7 working days</strong> of approval.
            Delivery fees are not refunded for a delivery that was completed correctly.
          </p>
        </section>

        <section id="payouts" className="legal-section">
          <h2>7. Rider payouts and settlement</h2>
          <ul>
            <li>Riders are independent. They keep the delivery fee for each completed order, less any applicable platform fee shown in the rider app and any taxes.</li>
            <li><strong>Next-day payout:</strong> earnings for orders completed on one day are paid to the rider&apos;s registered bank account on the next day.</li>
            <li>A cancelled order that is charged under section 4 is paid to the rider in the same way.</li>
            <li>If a refund or compensation is approved because of a rider&apos;s own fault, it may be deducted from that rider&apos;s later payouts after the rider has been told.</li>
            <li>Settlement with buying apps on ONDC follows the settlement terms agreed on the network. Where a buying app has not yet paid us, rider payouts are not delayed.</li>
          </ul>
        </section>

        <section id="privacy" className="legal-section">
          <h2>8. Your data</h2>
          <p>We use the names, phone numbers, addresses and locations that come with an order only to carry it out, to help with a complaint, and to meet legal obligations.</p>
          <ul>
            <li>Riders see the pickup and drop addresses and the contact numbers they need for the order. After delivery these are no longer shown to them.</li>
            <li>A rider&apos;s live location is shared with the buyer through a tracking link that works only for the length of the order.</li>
            <li>We keep order and complaint records for up to 3 years for accounting, legal and dispute purposes, then delete or anonymise them.</li>
            <li>We do not sell personal data. Our <Link href="/terms">Terms of Service</Link> describe the wider use of the platform.</li>
            <li>To ask for a copy of your data or its deletion, write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We answer within 30 days.</li>
          </ul>
        </section>

        <section id="grievance" className="legal-section">
          <h2>9. Complaints and the Grievance Officer</h2>
          <p>If something goes wrong with a delivery, tell us. You can do this through the buying app (it reaches us through ONDC) or directly:</p>
          <div className="legal-callout">
            <p>
              <strong>Customer support:</strong> <a href={`tel:+91${SUPPORT_PHONE}`}>{SUPPORT_PHONE}</a> · <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>
            <p>
              <strong>Grievance Officer:</strong> Usman Basha, Vitafusion Technologies LLP, No. 7, 6th Cross, Vinayakanagar, J.P. Nagar, Puttenahalli, Bengaluru, Karnataka 560078 ·{' '}
              <a href={`tel:+91${SUPPORT_PHONE}`}>{SUPPORT_PHONE}</a> · <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>
          </div>
          <ol>
            <li><strong>Acknowledgement:</strong> within 24 hours of your complaint.</li>
            <li><strong>First response:</strong> our support team looks into it and may ask you or the rider for details.</li>
            <li><strong>Escalation:</strong> if you are not happy, ask for it to be escalated and the Grievance Officer will review it personally.</li>
            <li><strong>Resolution:</strong> we aim to resolve every complaint within 7 days, and tell you the outcome: a refund, compensation, a redelivery, or the reason for no action.</li>
          </ol>
          <p>
            If you are still not satisfied after the Grievance Officer&apos;s reply, you may take the matter to the ONDC dispute resolution process through
            your buying app, or to the consumer forum under the Consumer Protection Act, 2019.
          </p>
        </section>

        <section id="law" className="legal-section">
          <h2>10. Law and changes</h2>
          <p>
            This policy is governed by the laws of India, and the courts at Bengaluru have jurisdiction over any dispute, subject to your rights under consumer law.
            It is part of, and read with, our <Link href="/terms">Terms of Service</Link>; where the two differ for a delivery, this policy applies to that delivery.
            We may update it; the date at the top shows the latest version, and an order is carried out under the version in force when it was confirmed.
          </p>
        </section>
      </main>

      <footer className="foot">
        <Link href="/" className="logo">
          <Mark />
          <span>Omni</span>
        </Link>
        <div className="foot-links">
          <Link href="/">Home</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/delivery-policy">Delivery policy</Link>
        </div>
        <small>© {new Date().getFullYear()} Vitafusion Technologies LLP. All rights reserved.</small>
      </footer>
    </>
  );
}
