import { useState, useId } from "react";

const SECTIONS = [
  {
    title: "Mobiles, Laptops & Electronics",
    text: "Discover the newest smartphones, laptops, and gadgets at the best prices in Nepal. Buy genuine mobile phones from brands like Samsung, Apple, and Xiaomi online, alongside laptops, tablets, headphones, smartwatches, power banks, and cameras — compare specs and check the latest price in Nepal across sellers to grab the best electronics deals.",
  },
  {
    title: "Fashion & Clothing",
    text: "Refresh your wardrobe with the latest fashion for women and men — buy kurtas, sarees, dresses, tops, jeans, shoes, bags, watches, and jewelry online at affordable prices. Explore everyday styles and festive collections for Dashain, Tihar, and every occasion, with fresh offers delivered across Nepal.",
  },
  {
    title: "Home, Kitchen & Appliances",
    text: "Upgrade your home with genuine appliances and essentials at competitive prices in Nepal. Buy refrigerators, LED TVs, air conditioners, washing machines, kitchen cookware, furniture, and home décor from trusted brands online, with easy payment and delivery options across the country.",
  },
  {
    title: "Beauty, Health & Groceries",
    text: "Stock up on beauty, health, and daily essentials. Buy authentic skincare, makeup, haircare, wellness and personal-care products online, plus groceries and household items — all in one place, at everyday-value prices with regular offers and discounts.",
  },
];

const CATEGORIES = [
  {
    title: "Home & Living",
    links: [
      "Cleaning & Laundry",
      "Bed & Bath",
      "Cookware",
      "Utensils",
      "Kitchen Appliances",
      "Kitchen Storage Containers",
      "Living Room Furniture",
      "Bedroom Furniture",
    ],
  },
  {
    title: "TV, Appliances & Cameras",
    links: [
      "Televisions",
      "Small Appliances",
      "Large Appliances",
      "Cameras & Photography",
      "Water Heaters",
      "Air Coolers",
      "Air Conditioners",
      "Projectors",
    ],
  },
  {
    title: "Sports & Outdoors",
    links: ["Sports Apparel", "Fitness Equipment", "Outdoor Gear"],
  },
  {
    title: "Automotive & Motorbike",
    links: ["Car Care", "Automotive Tools", "Motorbike Accessories"],
  },
];

export default function MoreAboutSukilo({ defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <section className="mab">
      <style>{css}</style>

      <button
        type="button"
        className="mab-header"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span>More About Sukilo</span>
        <svg
          className="mab-chevron"
          data-open={open}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div
        id={panelId}
        className="mab-panel"
        data-open={open}
        role="region"
        aria-hidden={!open}
      >
        <div className="mab-panel-inner">
          <div className="mab-content">
            <h2 className="mab-h2">Online Shopping in Nepal with AfnoBazar</h2>
            <p className="mab-p">
              AfnoBazar is Nepal's trusted online shopping destination, bringing
              thousands of genuine products from verified sellers together in
              one marketplace. Whether you're looking for the latest smartphones
              and laptops, trendy fashion for men and women, home and kitchen
              appliances, beauty products, or everyday groceries, you can browse
              by category, compare the best prices in Nepal, and buy online with
              fast, reliable delivery to your doorstep anywhere in the country —
              from Kathmandu and Pokhara to every district in between. Discover
              daily deals and exclusive offers, and shop with confidence knowing
              every product comes from a verified seller.
            </p>

            <div className="mab-grid2">
              {SECTIONS.map((s) => (
                <div key={s.title}>
                  <h3 className="mab-h3">{s.title}</h3>
                  <p className="mab-p">{s.text}</p>
                </div>
              ))}
            </div>

            <h2 className="mab-h2 mab-shop">Shop by Category</h2>
            <div className="mab-grid4">
              {CATEGORIES.map((c) => (
                <div key={c.title}>
                  <h4 className="mab-h4">{c.title}</h4>
                  <ul className="mab-list">
                    {c.links.map((l) => (
                      <li key={l}>
                        <a href="#">{l}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <h2 className="mab-h2 mab-pay">
              Easy Payments & Reliable Delivery Across Nepal
            </h2>
            <p className="mab-p">
              Pay your way with Cash on Delivery, eSewa, Khalti, or MyPay, and
              track every order from checkout to your door. Every store on
              AfnoBazar is verified, so you can buy genuine products at the best
              prices with confidence, and enjoy simple returns and refunds. New
              products, brands, and deals are added every day — explore today's
              offers and trending products from across Nepal, all in one place.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const css = `
.mab {
  --mab-bg: #f5f3f8;
  --mab-ink: #1a1523;
  --mab-muted: #77727f;
  --mab-line: #e6e3ea;
  --mab-accent: #5b4b8a;
  background: var(--mab-bg);
  border-top: 1px solid var(--mab-line);
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  color: var(--mab-ink);
}
.mab-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32px 48px;
  background: none;
  border: 0;
  cursor: pointer;
  font: inherit;
  font-size: 22px;
  font-weight: 600;
  color: var(--mab-ink);
  text-align: left;
}
.mab-header:focus-visible { outline: 2px solid var(--mab-accent); outline-offset: -4px; }
.mab-chevron { color: #4a4553; transition: transform .25s ease; flex-shrink: 0; }
.mab-chevron[data-open="true"] { transform: rotate(180deg); }

.mab-panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows .3s ease;
}
.mab-panel[data-open="true"] { grid-template-rows: 1fr; }
.mab-panel-inner { overflow: hidden; min-height: 0; }
.mab-panel:not([data-open="true"]) .mab-panel-inner { visibility: hidden; transition: visibility 0s .3s; }

.mab-content { padding: 0 48px 48px; }
.mab-h2 { margin: 0 0 12px; font-size: 21px; font-weight: 600; letter-spacing: -0.01em; }
.mab-p { margin: 0; font-size: 18px; line-height: 1.6; color: var(--mab-muted); }
.mab-grid2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px 48px;
  margin: 48px 0;
}
.mab-h3 { margin: 0 0 8px; font-size: 44px; line-height: 1.1; font-weight: 600; letter-spacing: -0.03em; }
.mab-shop { margin-top: 56px; }
.mab-grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px 48px; margin-bottom: 56px; }
.mab-h4 { margin: 0 0 16px; font-size: 19px; font-weight: 600; }
.mab-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.mab-list a { font-size: 18px; color: var(--mab-muted); text-decoration: none; }
.mab-list a:hover { color: var(--mab-accent); text-decoration: underline; }
.mab-list a:focus-visible { outline: 2px solid var(--mab-accent); outline-offset: 2px; }

@media (max-width: 900px) {
  .mab-header { padding: 24px 20px; font-size: 18px; }
  .mab-content { padding: 0 20px 32px; }
  .mab-p, .mab-list a { font-size: 16px; }
  .mab-h3 { font-size: 30px; }
  .mab-grid2 { grid-template-columns: 1fr; gap: 28px; margin: 32px 0; }
  .mab-grid4 { grid-template-columns: 1fr 1fr; gap: 28px 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .mab-panel, .mab-chevron { transition: none; }
}
`;
