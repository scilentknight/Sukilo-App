import Link from "next/link";
import LegalLayout, { LEGAL } from "@/components/LegalLayout";

export const metadata = {
  title: `Terms and Conditions | ${LEGAL.brand}`,
  description: `The terms that apply when you browse or buy from ${LEGAL.brand}.`,
};

const sections = [
  {
    id: "acceptance",
    title: "Acceptance of these terms",
    content: (
      <>
        <p>
          By accessing {LEGAL.brand}, creating an account, or placing an order,
          you agree to these Terms and Conditions and to our{" "}
          <Link href="/privacy">Privacy Policy</Link>. If you do not agree,
          please do not use the site.
        </p>
        <p>
          You must be at least 18 years old, or have a parent or guardian&apos;s
          permission, to place an order.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    content: (
      <>
        <p>
          You are responsible for keeping your login details safe and for all
          activity under your account. Give us accurate information and keep it
          up to date. Tell us right away at {LEGAL.email} if you think someone
          has used your account without permission.
        </p>
        <p>
          We may suspend or close accounts that break these terms or are used
          for fraud or abuse.
        </p>
      </>
    ),
  },
  {
    id: "products",
    title: "Products and pricing",
    content: (
      <>
        <p>
          We try to show accurate descriptions, images, and prices. Colors may
          look different on your screen, and we may make mistakes. If we find an
          error in the price or description of something you ordered, we will
          contact you and let you confirm or cancel the order.
        </p>
        <p>
          Prices are shown in the currency listed on the site and may change
          without notice. Changes do not affect orders that have already been
          confirmed. Products are available while stock lasts.
        </p>
      </>
    ),
  },
  {
    id: "orders",
    title: "Orders and payment",
    content: (
      <>
        <p>
          Placing an order is an offer to buy. An order is accepted when we send
          you an order confirmation. We may decline or cancel an order, for
          example because of stock problems, pricing errors, or suspected fraud.
          If we cancel an order you have already paid for, we will refund you in
          full.
        </p>
        <p>
          Payment must be completed using the methods offered at checkout. Card
          and online payments are handled by third-party payment providers, and
          we do not store your full card details.
        </p>
      </>
    ),
  },
  {
    id: "delivery",
    title: "Shipping and delivery",
    content: (
      <>
        <p>
          Delivery times shown at checkout are estimates, not guarantees. Delays
          can happen because of couriers, weather, holidays, or incorrect
          addresses. Please double-check your delivery address and phone number
          before you place your order.
        </p>
        <p>
          Risk of loss passes to you when the order is delivered to the address
          you gave us. If a package arrives damaged, take a photo and contact us
          within 48 hours.
        </p>
      </>
    ),
  },
  {
    id: "returns",
    title: "Returns and refunds",
    content: (
      <>
        <ul>
          <li>
            You can request a return within 7 days of delivery for items that
            are unused and in original packaging.
          </li>
          <li>
            Items that arrive damaged, defective, or different from what you
            ordered can be returned or replaced at no cost to you.
          </li>
          <li>
            Perishable goods, personal care items that have been opened, and
            custom or personalized products cannot be returned unless faulty.
          </li>
          <li>
            Approved refunds go back to your original payment method within 7 to
            10 business days of us receiving the item.
          </li>
        </ul>
        <p>
          To start a return, contact us at {LEGAL.email} with your order number.
        </p>
      </>
    ),
  },
  {
    id: "conduct",
    title: "Acceptable use",
    content: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>use the site for anything unlawful or fraudulent</li>
          <li>
            try to access other users&apos; accounts or our systems without
            permission
          </li>
          <li>
            scrape, copy, or resell our content or product data without written
            consent
          </li>
          <li>
            upload malware, or interfere with the site&apos;s security or
            performance
          </li>
          <li>post false, abusive, or misleading reviews or content</li>
        </ul>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual property",
    content: (
      <p>
        The {LEGAL.brand} name, logo, design, text, images, and software are
        owned by us or our licensors and are protected by law. You may view and
        use the site for personal shopping only. You may not copy, modify, or
        distribute any of it without our written permission.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    content: (
      <>
        <p>
          The site is provided &quot;as is&quot; and &quot;as available&quot;.
          We do not promise it will always be uninterrupted or error-free.
        </p>
        <p>
          To the fullest extent allowed by law, {LEGAL.legalName} is not liable
          for indirect or consequential losses arising from your use of the
          site. Our total liability for any claim relating to an order is
          limited to the amount you paid for that order. Nothing in these terms
          limits rights you have under consumer protection law that cannot be
          waived.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    content: (
      <p>
        These terms are governed by the laws of {LEGAL.country}. Any dispute
        will be handled by the courts of {LEGAL.country}, unless the law gives
        you the right to bring a claim elsewhere. We encourage you to contact us
        first so we can try to resolve the problem directly.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    content: (
      <p>
        We may update these terms from time to time. The date at the top shows
        when they last changed. If you keep using the site after an update, you
        accept the new terms. Orders already placed stay under the terms that
        applied when you ordered.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <>
        <p>Questions about these terms? Reach us at:</p>
        <ul>
          <li>
            Email: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
          </li>
          <li>Phone: {LEGAL.phone}</li>
          <li>Address: {LEGAL.address}</li>
        </ul>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms and Conditions"
      intro={`These terms explain the rules for using ${LEGAL.brand} and buying from us. Please read them before you place an order.`}
      sections={sections}
    />
  );
}
