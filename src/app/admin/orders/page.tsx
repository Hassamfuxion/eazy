
"use client"

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { getOrders, updateOrderStatus, type Order, type OrderStatus } from "@/lib/orders";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, CheckCircle, XCircle, MoreVertical, LoaderCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export default function OrdersPage() {
    const { toast } = useToast();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all');

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const ordersData = await getOrders();
            setOrders(ordersData);
        } catch (error) {
            console.error("Failed to fetch orders:", error);
            toast({
                title: "Error",
                description: "Failed to load orders.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
        setUpdatingId(orderId);
        try {
            await updateOrderStatus(orderId, status);
            toast({
                title: "Success",
                description: `Order has been marked as ${status}.`,
            });
            fetchOrders();
        } catch (error) {
            console.error("Failed to update status:", error);
            toast({
                title: "Error",
                description: "Failed to update order status.",
                variant: "destructive",
            });
        } finally {
            setUpdatingId(null);
        }
    };
    
    const createWhatsAppLink = (phone: string) => {
      const cleanedPhone = phone.replace(/\D/g, '');
      const internationalPhone = cleanedPhone.startsWith('0') 
        ? `92${cleanedPhone.substring(1)}` 
        : cleanedPhone;
      return `https://wa.me/${internationalPhone}`;
    };

    const filteredOrders = useMemo(() => {
        if (activeTab === 'all') {
            return orders;
        }
        return orders.filter(order => order.status === activeTab);
    }, [orders, activeTab]);

    const statusBadgeVariant = (status: OrderStatus) => {
        switch (status) {
            case 'pending': return 'secondary';
            case 'confirmed': return 'default';
            case 'cancelled': return 'destructive';
            default: return 'outline';
        }
    };
    
    const TABS: { label: string; value: OrderStatus | 'all'}[] = [
        { label: 'All', value: 'all' },
        { label: 'Pending', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Cancelled', value: 'cancelled' },
    ];

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Orders</h1>
                    <p className="text-muted-foreground">View and manage customer orders.</p>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as OrderStatus | 'all')}>
                <TabsList className="grid w-full grid-cols-4 mb-4">
                    {TABS.map(tab => (
                        <TabsTrigger key={tab.value} value={tab.value}>
                            {tab.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
                 <Card>
                    <CardHeader>
                        <CardTitle>
                            {TABS.find(t => t.value === activeTab)?.label} Orders
                        </CardTitle>
                        <CardDescription>
                            {loading ? "Loading orders..." : `You have ${filteredOrders.length} ${activeTab !== 'all' ? activeTab : ''} orders.`}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[150px]">Date</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Plan</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    Array.from({ length: 10 }).map((_, index) => (
                                        <TableRow key={index}>
                                            <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                                            <TableCell>
                                                <Skeleton className="h-4 w-[150px] mb-1" />
                                                <Skeleton className="h-3 w-[180px]" />
                                            </TableCell>
                                            <TableCell><Skeleton className="h-4 w-[200px]" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-4 w-[100px] ml-auto" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-8 w-[100px] ml-auto" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : filteredOrders.length > 0 ? (
                                    filteredOrders.map((order) => (
                                        <TableRow key={order.id} className={cn(updatingId === order.id && "opacity-50")}>
                                            <TableCell className="font-medium">
                                                {format(new Date(order.orderDate), "PPpp")}
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-semibold">{order.fullName}</div>
                                                <div className="text-sm text-muted-foreground">{order.phone}</div>
                                                <div className="text-sm text-muted-foreground">{order.address}, {order.city}</div>
                                            </TableCell>
                                            <TableCell>{order.productName}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{order.plan}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={statusBadgeVariant(order.status)} className="capitalize">{order.status}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">{order.total}</TableCell>
                                            <TableCell className="text-right">
                                                {updatingId === order.id ? (
                                                     <LoaderCircle className="w-5 h-5 animate-spin ml-auto" />
                                                ) : (
                                                    <div className="flex items-center justify-end gap-1">
                                                        <Button asChild variant="ghost" size="sm">
                                                            <Link href={createWhatsAppLink(order.phone)} target="_blank">
                                                                <MessageSquare className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                                    <span className="sr-only">Open menu</span>
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem 
                                                                    disabled={order.status === 'confirmed'} 
                                                                    onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                                                                >
                                                                    <CheckCircle className="mr-2 h-4 w-4 text-green-500"/>
                                                                    Confirm Order
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem 
                                                                    disabled={order.status === 'cancelled'} 
                                                                    onClick={() => handleStatusUpdate(order.id, 'cancelled')} 
                                                                    className="text-red-500"
                                                                >
                                                                    <XCircle className="mr-2 h-4 w-4"/>
                                                                    Cancel Order
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            No orders found for this status.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </Tabs>
        </>
    );
}
