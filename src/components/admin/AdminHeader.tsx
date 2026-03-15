
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { handleLogout } from "@/lib/auth";
import { Home, Settings, LogOut, Package, LayoutGrid, ShoppingCart, Users, ClipboardList, Tag } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { getSettings, type SiteSettings } from "@/lib/settings";

export function AdminHeader() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    async function loadSettings() {
      const settingsData = await getSettings();
      setSettings(settingsData);
    }
    loadSettings();
  }, []);

  const navLinks = [
    { href: "/admin/dashboard", label: "Products", icon: Package },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/entries", label: "Entries", icon: ClipboardList },
    { href: "/admin/categories", label: "Categories", icon: LayoutGrid },
    { href: "/admin/brands", label: "Brands", icon: Tag },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:text-base">
           {settings && <Image src={settings.logoUrl} alt="Ez Deal Logo" width={settings.logoWidth} height={settings.logoHeight} unoptimized />}
          <span className="sr-only">Ez Deal</span>
        </Link>
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className={cn(
              "flex items-center gap-2 transition-colors hover:text-foreground",
              pathname.startsWith(href) ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex w-full items-center gap-4 md:ml-auto md:w-auto">
        <div className="ml-auto flex-1 sm:flex-initial">
          {/* Future search bar could go here */}
        </div>
        <Button variant="ghost" size="icon" asChild>
          <Link href="/">
            <Home className="h-5 w-5" />
            <span className="sr-only">Go to site</span>
          </Link>
        </Button>
        <form action={handleLogout}>
          <Button variant="ghost" size="icon" aria-label="Logout" type="submit">
            <LogOut className="h-5 w-5" />
             <span className="sr-only">Logout</span>
          </Button>
        </form>
      </div>
    </header>
  );
}

    