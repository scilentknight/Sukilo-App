"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, X, Info } from "lucide-react";

export default function WishlistToast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let timeout;

    function handleToast(event) {
      setToast(event.detail);

      clearTimeout(timeout);

      timeout = setTimeout(() => {
        setToast(null);
      }, 3000);
    }

    window.addEventListener("sukilo:toast", handleToast);

    return () => {
      window.removeEventListener("sukilo:toast", handleToast);
      clearTimeout(timeout);
    };
  }, []);

  if (!toast) return null;

  const success = toast.type === "success";

  return (
    <div className="fixed right-4 top-20 z-[200] w-[calc(100%-2rem)] max-w-sm animate-toast-in">
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-900">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            success
              ? "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400"
              : "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
          }`}
        >
          {success ? (
            <CheckCircle2 className="h-6 w-6" />
          ) : (
            <Info className="h-6 w-6" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {success ? "Wishlist Updated" : "Wishlist"}
          </p>

          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setToast(null)}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
