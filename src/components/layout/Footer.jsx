import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-ink-300 mt-5">
      <div className="container-page py-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
          <div>
            <Link
              href="/"
              className="order-1 shrink-0 group perspective-[1000px]"
            >
              <Image
                src="/Sukilo-Logo-NoBg.png"
                alt="Sukilo"
                width={616}
                height={260}
                priority
                className="
                h-7 w-auto sm:h-8 md:h-10
                rounded
                bg-red-500
                shadow-[0_4px_0_#991b1b,0_8px_15px_rgba(0,0,0,0.35)]
                transition-all duration-300 ease-out
                group-hover:-translate-y-1
                group-hover:rotate-x-6
                group-hover:shadow-[0_8px_0_#991b1b,0_14px_22px_rgba(0,0,0,0.35)]
                active:translate-y-1
                active:shadow-[0_1px_0_#991b1b,0_3px_5px_rgba(0,0,0,0.3)]
                "
              />
            </Link>
            <p className="mt-3 text-sm text-ink-400 leading-relaxed">
              Your one-stop shop for quality products at great prices.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Shop</h4>
            <ul className="space-y-2 text-sm">
              {[
                ["All Products", "/products"],
                ["Electronics", "/products?category=Electronics"],
                ["Fashion", "/products?category=Fashion+%26+Apparel"],
                ["Home & Kitchen", "/products?category=Home+%26+Kitchen"],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Account</h4>
            <ul className="space-y-2 text-sm">
              {[
                ["Sign In", "/auth/login"],
                ["Register", "/auth/register"],
                ["My Account", "/account"],
                ["Sell on Sukilo", "/vendor/apply"],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              {[
                ["About Us", "/about"],
                ["Help Center", "/help"],
                ["Privacy Policy", "/privacy-policy"],
                ["Terms of Service", "/terms"],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-ink-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-500">
          <p>
            © {new Date().getFullYear()}{" "}
            <span className="font-semibold text-ink-300">Sukilo</span>. All
            rights reserved.
          </p>

          <p className="text-ink-400">
            Your trusted destination for online shopping.
          </p>
        </div>
      </div>
    </footer>
  );
}
