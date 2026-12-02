"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  isSignedIn,
  subscribe,
  logout as authLogout,
  refreshSession,
} from "@/lib/api/auth";
import { getProfile, getRoles } from "@/lib/account";

const AuthContext = createContext(null);

export const ADMIN_ROLES = [
  "SUPER_ADMIN",
  "COUNTRY_ADMIN",
  "COUNTRY_FINANCE",
  "COUNTRY_OPERATIONS",
  "MODERATOR_SUPPORT",
];

export const VENDOR_ROLES = ["VENDOR_OWNER", "VENDOR_STAFF"];

export function resolveHomeForRoles(roles = []) {
  if (roles.some((role) => ADMIN_ROLES.includes(role))) return "/admin";
  if (roles.some((role) => VENDOR_ROLES.includes(role))) return "/vendor";
  return "/account";
}

export function getPrimaryAdminRole(roles = []) {
  const priority = [
    "SUPER_ADMIN",
    "COUNTRY_ADMIN",
    "COUNTRY_FINANCE",
    "COUNTRY_OPERATIONS",
    "MODERATOR_SUPPORT",
  ];

  return priority.find((role) => roles.includes(role)) || null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const primaryAdminRole = getPrimaryAdminRole(roles);

  const loadUserData = useCallback(async () => {
    if (!isSignedIn()) {
      setUser(null);
      setRoles([]);
      setIsLoading(false);
      return;
    }
    try {
      const [profile, rolesData] = await Promise.all([
        getProfile(),
        getRoles(),
      ]);
      setUser(profile);
      setRoles(rolesData?.roles ?? []);
    } catch {
      setUser(null);
      setRoles([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    refreshSession().then(() => {
      if (!cancelled) loadUserData();
    });
    return () => {
      cancelled = true;
    };
  }, [loadUserData]);

  useEffect(() => {
    return subscribe(() => {
      loadUserData();
    });
  }, [loadUserData]);

  const signOut = useCallback(async () => {
    await authLogout();
    setUser(null);
    setRoles([]);
  }, []);

  const isAdmin = roles.some((role) => ADMIN_ROLES.includes(role));
  const isVendor = roles.some((role) => VENDOR_ROLES.includes(role));

  return (
    <AuthContext.Provider
      value={{ user, roles, primaryAdminRole, isLoading, signOut, isAdmin, isVendor }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
