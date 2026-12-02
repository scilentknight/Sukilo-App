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

// Shared utility strings. The 900px breakpoint is kept as min-[901px]
// so it matches the original max-width: 900px media query.
const P = "m-0 text-base leading-[1.6] text-[#77727f] min-[901px]:text-lg";
const H2 = "m-0 mb-3 text-[21px] font-semibold tracking-[-0.01em]";
const H3 =
  "m-0 mb-2 text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] min-[901px]:text-[44px]";
const H4 = "m-0 mb-4 text-[19px] font-semibold";
const LINK =
  "text-base text-[#77727f] no-underline hover:text-[#5b4b8a] hover:underline min-[901px]:text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b4b8a]";

export default function MoreAboutSukilo({ defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <section className="border-t border-[#e6e3ea] bg-[#f5f3f8] text-[#1a1523] [font-family:Inter,system-ui,-apple-system,'Segoe_UI',sans-serif]">
      <button
        type="button"
        className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent px-5 py-6 text-left text-lg font-semibold text-[#1a1523] min-[901px]:px-12 min-[901px]:py-6 min-[901px]:text-[22px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#5b4b8a]"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span>More About Sukilo</span>
        <svg
          className={`shrink-0 text-[#4a4553] transition-transform duration-[250ms] ease-in-out motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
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
        role="region"
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div
          className={`min-h-0 overflow-hidden ${
            open ? "visible" : "invisible [transition:visibility_0s_.3s]"
          }`}
        >
          <div className="px-5 pb-8 min-[901px]:px-12 min-[901px]:pb-12">
            <h2 className={H2}>Online Shopping in Nepal with Sukilo</h2>
            <p className={P}>
              Sukilo is Nepal's trusted online shopping destination, bringing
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

            <div className="my-8 grid grid-cols-1 gap-7 min-[901px]:my-12 min-[901px]:grid-cols-2 min-[901px]:gap-x-12 min-[901px]:gap-y-10">
              {SECTIONS.map((s) => (
                <div key={s.title}>
                  <h3 className={H3}>{s.title}</h3>
                  <p className={P}>{s.text}</p>
                </div>
              ))}
            </div>

            <h2 className={`${H2} mt-14`}>Shop by Category</h2>
            <div className="mb-14 grid grid-cols-2 gap-x-5 gap-y-7 min-[901px]:grid-cols-4 min-[901px]:gap-x-12 min-[901px]:gap-y-8">
              {CATEGORIES.map((c) => (
                <div key={c.title}>
                  <h4 className={H4}>{c.title}</h4>
                  <ul className="m-0 grid list-none gap-3 p-0">
                    {c.links.map((l) => (
                      <li key={l}>
                        <a href="#" className={LINK}>
                          {l}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <h2 className={H2}>
              Easy Payments & Reliable Delivery Across Nepal
            </h2>
            <p className={P}>
              Pay your way with Cash on Delivery, eSewa, Khalti, and track every
              order from checkout to your door. Every store on Sukilo is
              verified, so you can buy genuine products at the best prices with
              confidence, and enjoy simple returns and refunds. New products,
              brands, and deals are added every day — explore today's offers and
              trending products from across Nepal, all in one place.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
