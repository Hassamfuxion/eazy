
'use server';

import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';
import { saveData } from '@/ai/flows/suggest-specs-flow';

export type Entry = {
  id: string;
  submissionDate: string;
  submittedBy: string; // username
  customerName: string;
  customerAccountNumber: string;
  itemNumber: string;
  itemCondition: "New Item" | "Used Item";
  paymentMode: "Cash" | "Transfer";
  paymentAmount: number;
};

const entriesCsvPath = path.join(process.cwd(), 'public/data/inbox/entries.csv');

// Helper function to parse CSV data into an array of objects
function parseCsv<T>(csvContent: string): T[] {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const data: T[] = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
        const entry: { [key: string]: any } = {};
        for (let j = 0; j < headers.length; j++) {
            let value = values[j] || '';
            // Remove quotes if value is quoted
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1).replace(/""/g, '"');
            }
            const key = headers[j];
            // Convert numbers where appropriate
            if (key === 'paymentAmount') {
                entry[key] = parseFloat(value) || 0;
            } else {
                entry[key] = value;
            }
        }
        data.push(entry as T);
    }
    return data;
}

// This function reads the single CSV file and parses it.
export async function getEntries(): Promise<Entry[]> {
    try {
        const csvContent = await fs.readFile(entriesCsvPath, 'utf-8');
        const entries = parseCsv<Entry>(csvContent);
        // Return entries in reverse chronological order
        return entries.sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return []; // File doesn't exist yet
        }
        console.error("Error reading entries CSV:", error);
        return [];
    }
}

type NewEntryData = Omit<Entry, 'id' | 'submissionDate'>;

// Calls the saveData flow to append a new entry to the CSV file.
export async function addEntry(entryData: NewEntryData): Promise<Entry> {
    const entryId = `entry-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newEntry: Entry = { 
        id: entryId,
        submissionDate: new Date().toISOString(),
        ...entryData,
    };
    
    // The second argument to saveData is the data object itself
    const result = await saveData('entries', newEntry);

    if (!result.success) {
      throw new Error("Could not save the new entry via the AI flow.");
    }
    
    return newEntry;
}

// Deleting a single entry from a CSV is complex and inefficient.
// A better approach for full CRUD is a database.
// For now, we will support deleting ALL entries by removing the file.
export async function deleteEntry(entryId: string): Promise<void> {
    const entries = await getEntries();
    const updatedEntries = entries.filter(entry => entry.id !== entryId);
    
    if (updatedEntries.length === 0) {
        try {
            await fs.unlink(entriesCsvPath);
        } catch (error) {
             if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
        }
    } else {
        const headers = Object.keys(updatedEntries[0]).join(',');
        const rows = updatedEntries.map(entry => objectToCsvRow(entry, Object.keys(entry)));
        const csvContent = `${headers}\n${rows.join('\n')}\n`;
        await fs.writeFile(entriesCsvPath, csvContent, 'utf-8');
    }
    revalidatePath('/admin/entries');
}

export async function deleteAllEntries(): Promise<{ deletedCount: number }> {
    let deletedCount = 0;
    try {
        const entries = await getEntries();
        deletedCount = entries.length;
        await fs.unlink(entriesCsvPath);
        revalidatePath('/admin/entries');
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
             console.error(`Error deleting entries.csv:`, error);
             throw error;
        }
        // If file doesn't exist, nothing to delete.
    }
    return { deletedCount };
}

// Helper needed for re-writing the file on delete
function objectToCsvRow(obj: any, headers: string[]): string {
    return headers.map(header => {
        let value = obj[header] === undefined || obj[header] === null ? '' : String(obj[header]);
        if (/[",\n]/.test(value)) {
            value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
    }).join(',');
}
