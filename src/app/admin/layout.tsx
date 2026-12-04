import type { Metadata } from "next";
import React from "react";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";
import {
  isAdminAuthConfigured,
  isRequestAdminAuthenticated,
} from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Command Center",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authenticated = await isRequestAdminAuthenticated();
  const configured = isAdminAuthConfigured();

  if (!authenticated) {
    return <AdminLoginGate configured={configured} />;
  }

  return <>{children}</>;
}
