
'use server';

import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';
import { saveData } from '@/ai/flows/suggest-specs-flow';


export type OrderStatus = 'pending' | 'confirmed' | 'cancelled';

export type Order = {
  id: string;
  orderDate: string;
  fullName: string;
  phone: string;
  alternatePhone?: string;
  email?: string;
  cnic: string;
  address: string;
  city: string;
  orderNotes?: string;
  productName: string;
  plan: string;
  advance: string;
  monthly: string;
  total: string;
  status: OrderStatus;
};

const ordersCsvPath = path.join(process.cwd(), 'public/data/inbox/orders.csv');

// Helper function to parse CSV data into an array of objects
function parseCsv<T>(csvContent: string): T[] {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const data: T[] = [];

    for (let i = 1; i < lines.length; i++) {
        // Regex to handle quoted fields
        const values = lines[i].match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
        const entry: { [key: string]: any } = {};
        for (let j = 0; j < headers.length; j++) {
            let value = values[j] || '';
            // Remove quotes if value is quoted
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1).replace(/""/g, '"');
            }
            entry[headers[j]] = value;
        }
        data.push(entry as T);
    }
    return data;
}

// Helper to write an array of objects to a CSV string
function objectToCsvRow(obj: any, headers: string[]): string {
    return headers.map(header => {
        let value = obj[header] === undefined || obj[header] === null ? '' : String(obj[header]);
        if (/[",\n]/.test(value)) {
            value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
    }).join(',');
}


// This function reads the single CSV file.
export async function getOrders(): Promise<Order[]> {
    try {
        const csvContent = await fs.readFile(ordersCsvPath, 'utf-8');
        const orders = parseCsv<Order>(csvContent);
        // Return orders in reverse chronological order
        return orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return []; // File doesn't exist yet
        }
        console.error("Error reading orders CSV:", error);
        return [];
    }
}

// Calls the saveData flow to append a new order to the CSV file.
export async function addOrder(orderData: Omit<Order, 'id' | 'orderDate' | 'status'>): Promise<Order> {
    const orderId = `order-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newOrder: Order = { 
        id: orderId,
        orderDate: new Date().toISOString(),
        status: 'pending',
        ...orderData
    };
    
    const result = await saveData('orders', newOrder);

    if (!result.success) {
      throw new Error("Could not save the new order via the AI flow.");
    }
        
    return newOrder;
}

// This function updates the status by rewriting the entire CSV file.
export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const orders = await getOrders();
    let updatedOrder: Order | null = null;
    const updatedOrders = orders.map(order => {
        if (order.id === orderId) {
            updatedOrder = { ...order, status };
            return updatedOrder;
        }
        return order;
    });

    if (!updatedOrder) {
         throw new Error("Order not found or could not be updated.");
    }

    try {
        const headers = Object.keys(updatedOrders[0]).join(',');
        const rows = updatedOrders.map(order => objectToCsvRow(order, Object.keys(order)));
        const csvContent = `${headers}\n${rows.join('\n')}\n`;
        await fs.writeFile(ordersCsvPath, csvContent, 'utf-8');
        revalidatePath('/admin/orders');
        return updatedOrder;
    } catch (error) {
        console.error(`Error rewriting orders CSV for ${orderId}:`, error);
        throw new Error("Could not update order status.");
    }
}
