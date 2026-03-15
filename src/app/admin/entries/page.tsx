
"use client"

import { useState, useEffect, useMemo } from "react";
import { getEntries, deleteEntry, deleteAllEntries, type Entry } from "@/lib/entries";
import { getUsers } from "@/lib/user-data";
import type { User } from "@/lib/users";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isSameDay } from 'date-fns';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ClipboardList, User as UserIcon, Calendar as CalendarIcon, Tag, Hash, FileCheck2, FileX2, Banknote, Landmark, Trash2, X, Search, ArrowUpDown, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";


export default function EntriesPage() {
    const { toast } = useToast();
    const [entries, setEntries] = useState<Entry[]>([]);
    const [users, setUsers] = useState<Omit<User, 'password'>[]>([]);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [selectedUser, setSelectedUser] = useState<string>('all');
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'none'>('none');

    // Dialog states
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [entryToDelete, setEntryToDelete] = useState<Entry | null>(null);
    const [isDeleteAllDialogOpen, setIsDeleteAllDialogOpen] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [entriesData, usersData] = await Promise.all([getEntries(), getUsers()]);
            setEntries(entriesData);
            setUsers(usersData);
        } catch (error) {
            console.error("Failed to fetch data:", error);
            toast({
                title: "Error",
                description: "Failed to load entries or users.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredAndSortedEntries = useMemo(() => {
        let processedEntries = [...entries];

        if (selectedUser !== 'all') {
            processedEntries = processedEntries.filter(entry => entry.submittedBy === selectedUser);
        }

        if (selectedDate) {
            processedEntries = processedEntries.filter(entry => isSameDay(new Date(entry.submissionDate), selectedDate));
        }

        if (searchTerm) {
            const lowercasedTerm = searchTerm.toLowerCase();
            processedEntries = processedEntries.filter(entry =>
                entry.customerName.toLowerCase().includes(lowercasedTerm) ||
                entry.customerAccountNumber.toLowerCase().includes(lowercasedTerm) ||
                entry.itemNumber.toLowerCase().includes(lowercasedTerm)
            );
        }

        if (sortOrder !== 'none') {
            processedEntries.sort((a, b) => {
                if (sortOrder === 'asc') return a.paymentAmount - b.paymentAmount;
                return b.paymentAmount - a.paymentAmount;
            });
        }

        return processedEntries;
    }, [entries, selectedUser, selectedDate, searchTerm, sortOrder]);


    const formatCurrency = (amount: number) => `Rs. ${amount.toLocaleString()}`;

    const openDeleteDialog = (entry: Entry) => {
        setEntryToDelete(entry);
        setIsDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!entryToDelete) return;
        try {
            await deleteEntry(entryToDelete.id);
            toast({ title: "Success", description: "Entry deleted successfully." });
            fetchData();
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete entry.", variant: "destructive" });
        } finally {
            setIsDeleteDialogOpen(false);
            setEntryToDelete(null);
        }
    };

    const handleDeleteAllConfirm = async () => {
        try {
            const result = await deleteAllEntries();
            toast({ title: "Success", description: `${result.deletedCount} entries have been deleted.` });
            fetchData();
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete all entries.", variant: "destructive" });
        } finally {
            setIsDeleteAllDialogOpen(false);
        }
    };

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">User Form Entries</h1>
                    <p className="text-muted-foreground">View all submissions from the user panel.</p>
                </div>
                 <Button variant="destructive" onClick={() => setIsDeleteAllDialogOpen(true)} disabled={entries.length === 0}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete All
                </Button>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                         <CardTitle className="flex items-center gap-2 whitespace-nowrap"><ClipboardList /> All Entries</CardTitle>
                         <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                            <div className="relative w-full sm:w-auto">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search entries..."
                                    className="pl-8 sm:w-[200px] lg:w-[250px]"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <Button variant="ghost" className="w-full sm:w-auto justify-start" onClick={() => setSearchTerm('')}>
                                <X className="mr-2 h-4 w-4" /> Clear Search
                            </Button>
                         </div>
                    </div>
                    <CardDescription className="pt-2">
                        {loading ? "Loading entries..." : `Found ${filteredAndSortedEntries.length} matching entries out of ${entries.length} total.`}
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="p-4 border-b flex flex-wrap items-center gap-4">
                        <Select value={selectedUser} onValueChange={setSelectedUser}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by user" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Users</SelectItem>
                                {users.map(user => (
                                    <SelectItem key={user.id} value={user.username}>{user.username}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-[240px] justify-start text-left font-normal",
                                    !selectedDate && "text-muted-foreground"
                                )}
                                >
                                <CalendarDays className="mr-2 h-4 w-4" />
                                {selectedDate ? format(selectedDate, "PPP") : <span>Filter by date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                        
                        {(selectedUser !== 'all' || selectedDate) && (
                            <Button variant="ghost" onClick={() => { setSelectedUser('all'); setSelectedDate(undefined); }}>
                                <X className="mr-2 h-4 w-4"/> Reset Filters
                            </Button>
                        )}
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[180px]">Date</TableHead>
                                <TableHead>Submitted By</TableHead>
                                <TableHead>Customer Name</TableHead>
                                <TableHead>Customer Account</TableHead>
                                <TableHead>Item No.</TableHead>
                                <TableHead>Condition</TableHead>
                                <TableHead>
                                    <Button variant="ghost" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
                                        Payment
                                        <ArrowUpDown className="ml-2 h-4 w-4" />
                                    </Button>
                                </TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 10 }).map((_, index) => (
                                    <TableRow key={index}>
                                        <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                                        <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : filteredAndSortedEntries.length > 0 ? (
                                filteredAndSortedEntries.map((entry) => (
                                    <TableRow key={entry.id}>
                                        <TableCell className="font-medium flex items-center gap-2">
                                            <CalendarIcon className="h-4 w-4 text-muted-foreground"/>
                                            {format(new Date(entry.submissionDate), "PPpp")}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <UserIcon className="h-4 w-4 text-muted-foreground"/>
                                                {entry.submittedBy}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <UserIcon className="h-4 w-4 text-muted-foreground"/>
                                                {entry.customerName}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                             <div className="flex items-center gap-2">
                                                <Hash className="h-4 w-4 text-muted-foreground"/>
                                                {entry.customerAccountNumber}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Tag className="h-4 w-4 text-muted-foreground"/>
                                                {entry.itemNumber}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={entry.itemCondition === 'New Item' ? 'secondary' : 'outline'}>
                                                {entry.itemCondition === 'New Item' ? 
                                                    <FileCheck2 className="h-3 w-3 mr-1" /> : 
                                                    <FileX2 className="h-3 w-3 mr-1" />}
                                                {entry.itemCondition}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 font-semibold">
                                                 {entry.paymentMode === 'Cash' ?
                                                    <Banknote className="h-4 w-4 text-green-500"/> :
                                                    <Landmark className="h-4 w-4 text-blue-500" />
                                                 }
                                                <span>{formatCurrency(entry.paymentAmount)}</span>
                                                <Badge variant="outline" className="capitalize">{entry.paymentMode}</Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(entry)}>
                                                <Trash2 className="h-4 w-4 text-red-500"/>
                                                <span className="sr-only">Delete Entry</span>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="h-24 text-center">
                                        No entries found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

             <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                    This action will permanently delete this entry. This cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            
            <AlertDialog open={isDeleteAllDialogOpen} onOpenChange={setIsDeleteAllDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                    This will permanently delete ALL entries. This action is irreversible. Please be certain before proceeding.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteAllConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Yes, Delete All
                    </AlertDialogAction>
                </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
