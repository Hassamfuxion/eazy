
"use client"

import * as React from "react"
import Link from "next/link"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu, LayoutGrid } from "lucide-react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { cn } from "@/lib/utils"
import { getSettings, type SiteSettings } from "@/lib/settings"
import { getBrands, type Brand } from "@/lib/brands"
import { SearchBar } from "./SearchBar"

export function AppHeader() {
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith('/admin');
  const [settings, setSettings] = React.useState<SiteSettings | null>(null);
  const [brands, setBrands] = React.useState<Brand[]>([]);
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  React.useEffect(() => {
    async function fetchData() {
      try {
        const [settingsData, brandsData] = await Promise.all([
          getSettings(),
          getBrands()
        ]);
        setSettings(settingsData);
        setBrands(brandsData || []);
      } catch (err) {
        console.error("Failed to fetch header data:", err);
      }
    }
    fetchData();
  }, []);


  if (isAdminPage || !settings) {
    return null; 
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center justify-between gap-4">
        <div className="mr-auto flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2">
            <Image src={settings.logoUrl} alt="EzInstall Logo" width={settings.logoWidth} height={settings.logoHeight} priority unoptimized />
          </Link>
        </div>

        <div className="hidden md:flex flex-1 justify-center">
            <SearchBar />
        </div>

        <div className="flex items-center gap-2 md:ml-auto">
          <Link href="/admin" className="hidden md:block">
            <Button variant="ghost" size="icon" aria-label="Admin Dashboard">
                <LayoutGrid className="h-5 w-5" />
            </Button>
          </Link>

          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              </SheetHeader>
              <nav className="grid gap-6 text-lg font-medium">
                <Link href="/" className="flex items-center gap-2 text-lg font-semibold mb-4" onClick={() => setIsSheetOpen(false)}>
                   <Image src={settings.logoUrl} alt="EzInstall Logo" width={settings.logoWidth} height={settings.logoHeight} unoptimized/>
                  <span className="sr-only">EzInstall</span>
                </Link>
                 <div className="px-2">
                   <SearchBar />
                 </div>
                <Link href="/" className="hover:text-foreground" onClick={() => setIsSheetOpen(false)}>
                  Home
                </Link>
                <p className="text-sm font-semibold text-foreground pt-4">Brands</p>
                 {brands.map(brand => (
                   <Link key={brand.id} href={`/products?brand=${brand.name}`} className="text-muted-foreground hover:text-foreground pl-4" onClick={() => setIsSheetOpen(false)}>
                    {brand.name}
                  </Link>
                 ))}
                 <Link href="/products" className="text-muted-foreground hover:text-foreground pt-4" onClick={() => setIsSheetOpen(false)}>
                  All Products
                </Link>
                <Link href="/contact" className="text-muted-foreground hover:text-foreground" onClick={() => setIsSheetOpen(false)}>
                  Contact Us
                </Link>
                <Link href="/admin" className="text-muted-foreground hover:text-foreground pt-4" onClick={() => setIsSheetOpen(false)}>
                  Admin
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className="container pb-2 hidden md:block">
         <NavigationMenu className="mx-auto">
            <NavigationMenuList>
                <NavigationMenuItem>
                <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/">Home</Link>
                </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                <NavigationMenuTrigger>Brands</NavigationMenuTrigger>
                <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                    {brands.map((component) => (
                        <ListItem
                        key={component.id}
                        title={component.name}
                        href={`/products?brand=${component.name}`}
                        >
                        <Image src={component.image} alt={component.name} width={80} height={24} className="h-6 w-auto object-contain" unoptimized />
                        </ListItem>
                    ))}
                    </ul>
                </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/products">All Products</Link>
                </NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                    <Link href="/contact">Contact Us</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
            </NavigationMenuList>
            </NavigationMenu>
      </div>
    </header>
  )
}

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, href, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          ref={ref}
          className={cn(
            "flex select-none items-center gap-4 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          href={href ?? "#"}
          {...props}
        >
          {children}
          <div className="text-sm font-medium leading-none">{title}</div>
        </Link>
      </NavigationMenuLink>
    </li>
  )
})
ListItem.displayName = "ListItem"

    