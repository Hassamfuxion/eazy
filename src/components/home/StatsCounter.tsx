
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";

type StatCardProps = {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    className?: string;
    href: string;
};

const StatCard = ({ title, value, icon, className, href }: StatCardProps) => {
    return (
        <Link href={href} className="block group">
            <Card className={cn("bg-white/5 backdrop-blur-sm border-white/10 h-full transition-colors group-hover:border-primary", className)}>
                <CardContent className="p-6 flex items-center gap-4">
                    <div className="bg-primary/20 text-primary p-3 rounded-full transition-colors group-hover:bg-primary/30">
                        {icon}
                    </div>
                    <div>
                        <p className="text-3xl font-bold">{value}</p>
                        <p className="text-muted-foreground">{title}</p>
                    </div>
                </CardContent>
            </Card>
        </Link>
    )
}

type StatsCounterProps = {
    productCount: number;
    brandCount: number;
    categoryCount: number;
}

export function StatsCounter({ productCount, brandCount, categoryCount }: StatsCounterProps) {
  return (
    <section className="my-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <StatCard 
                title="Total Products"
                value={productCount}
                href="/products"
                icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-package"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>}
            />
            <StatCard 
                title="Top Brands"
                value={brandCount}
                href="/products"
                icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shield-check"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>}
            />
            <StatCard 
                title="Categories"
                value={categoryCount}
                href="/products"
                icon={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-blocks"><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="3" y="3" rx="1"/></svg>}
            />
        </div>
    </section>
  )
}
