import Link from "next/link";
import LegalLayout, { LEGAL } from "@/components/LegalLayout";

export const metadata = {
  title: `Privacy Policy | ${LEGAL.brand}`,
  description: `How ${LEGAL.brand} collects, uses, and protects your personal information.`,
};

const sections = [
  {
    id: "overview",
    title: "What this policy covers",
    content: (
      <p>
        This policy explains what personal information {LEGAL.legalName}{" "}
        (&quot;we&quot;, &quot;us&quot;) collects when you use {LEGAL.brand},
        why we collect it, and the choices you have. It should be read with our{" "}
        <Link href="/terms">Terms and Conditions</Link>.
      </p>
    ),
  },
  {
    id: "collect",
    title: "Information we collect",
    content: (
      <>
        <ul>
          <li>
            <strong>Account details:</strong> name, email address, phone number,
            and password (stored in hashed form).
          </li>
          <li>
            <strong>Order details:</strong> items purchased, delivery address,
            billing address, and order history.
          </li>
          <li>
            <strong>Payment information:</strong> handled by our payment
            providers. We receive confirmation of payment, not your full card
            number.
          </li>
          <li>
            <strong>Communications:</strong> messages you send us, such as
            support requests and reviews.
          </li>
          <li>
            <strong>Device and usage data:</strong> IP address, browser type,
            pages viewed, and approximate location derived from your IP.
          </li>
        </ul>
        <p>
          <strong>Camera access.</strong> If you use a barcode or QR scanning
          feature, your browser will ask for permission to use your camera.
          Scanning happens in your browser, and we do not record or store camera
          images. You can turn off camera permission in your browser settings at
          any time.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use your information",
    content: (
      <ul>
        <li>
          to process and deliver your orders and handle returns and refunds
        </li>
        <li>to create and manage your account</li>
        <li>to answer your questions and provide customer support</li>
        <li>to send order updates and, if you opt in, offers and news</li>
        <li>
          to detect fraud, protect security, and fix problems with the site
        </li>
        <li>to understand how the site is used so we can improve it</li>
        <li>to meet our legal and tax obligations</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    content: (
      <>
        <p>We do not sell your personal information. We share it only with:</p>
        <ul>
          <li>delivery and courier partners, so they can deliver your order</li>
          <li>payment providers, so they can process your payment</li>
          <li>
            hosting, analytics, and email service providers who work on our
            behalf
          </li>
          <li>
            authorities, when the law requires it or to protect our rights
          </li>
        </ul>
        <p>
          These providers may only use your information to perform services for
          us.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and similar technologies",
    content: (
      <>
        <p>We use cookies and local storage to:</p>
        <ul>
          <li>keep you signed in and remember items in your cart</li>
          <li>keep the site secure</li>
          <li>measure traffic and improve the site</li>
        </ul>
        <p>
          You can block or delete cookies in your browser settings. Some
          features, such as the cart and login, may not work without them.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    content: (
      <p>
        We keep your information for as long as your account is active and as
        needed to provide our services. Order and invoice records are kept for
        the period required by tax and accounting law. When information is no
        longer needed, we delete or anonymize it.
      </p>
    ),
  },
  {
    id: "security",
    title: "Keeping your information safe",
    content: (
      <p>
        We use reasonable technical and organizational measures, including
        encrypted connections (HTTPS) and hashed passwords, to protect your
        data. No system is completely secure, so please use a strong, unique
        password and do not share it.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    content: (
      <>
        <p>Depending on where you live, you can ask us to:</p>
        <ul>
          <li>give you a copy of the personal information we hold about you</li>
          <li>correct information that is wrong or out of date</li>
          <li>
            delete your account and personal information, subject to legal
            record-keeping needs
          </li>
          <li>
            stop sending you marketing messages (every marketing email also has
            an unsubscribe link)
          </li>
        </ul>
        <p>
          To make a request, email{" "}
          <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>. We may need to
          confirm your identity first.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    content: (
      <p>
        {LEGAL.brand} is not meant for children under 16. We do not knowingly
        collect their personal information. If you believe a child has given us
        information, contact us and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        We may update this policy as our services or the law change. We will
        post the new version here with a new date, and for significant changes
        we will notify you by email or on the site.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <>
        <p>Questions or concerns about your privacy?</p>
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

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      intro={`Your privacy matters. This page explains what information ${LEGAL.brand} collects, how we use it, and the control you have over it.`}
      sections={sections}
    />
  );
}
