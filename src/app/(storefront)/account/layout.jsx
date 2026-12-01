"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingSpinner } from "@/components/ui";
import AccountSidebar from "@/components/account/AccountSidebar";
import AccountHeader from "@/components/account/AccountHeader";

export default function AccountLayout({ children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.push("/auth/login");
  }, [user, isLoading, router]);

  if (isLoading) return <LoadingSpinner message="Loading account…" />;
  if (!user) return null;

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
        <AccountSidebar />
        <section className="min-w-0">
          <AccountHeader />
          {children}
        </section>
      </div>
    </div>
  );
}
