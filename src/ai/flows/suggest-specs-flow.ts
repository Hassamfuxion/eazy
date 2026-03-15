'use server';
/**
 * @fileOverview A flow for securely saving user-submitted data to CSV files.
 *
 * - saveData - A function that handles writing data to the correct inbox and revalidating the cache.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';

const SaveDataInputSchema = z.object({
  dataType: z.enum(['entries', 'orders']).describe('The type of data being saved, used as the filename.'),
  data: z.any().describe('The JSON object to be saved.'),
});

export async function saveData(
  dataType: 'entries' | 'orders',
  data: any
): Promise<{ success: boolean; path?: string }> {
  // We no longer need a unique ID for the filename
  return await saveDataFlow({ dataType, data });
}

// Helper function to convert an object to a CSV row string
// It handles commas and quotes within values.
function objectToCsvRow(obj: any, headers: string[]): string {
    return headers.map(header => {
        let value = obj[header] === undefined || obj[header] === null ? '' : String(obj[header]);
        // If value contains a comma, double quotes, or newline, wrap it in double quotes.
        if (/[",\n]/.test(value)) {
            value = `"${value.replace(/"/g, '""')}"`; // Escape existing double quotes
        }
        return value;
    }).join(',');
}


const saveDataFlow = ai.defineFlow(
  {
    name: 'saveDataFlow',
    inputSchema: SaveDataInputSchema,
    outputSchema: z.object({ success: z.boolean(), path: z.string().optional() }),
  },
  async ({ dataType, data }) => {
    const inboxPath = path.join(process.cwd(), `public/data/inbox`);
    const filePath = path.join(inboxPath, `${dataType}.csv`);

    try {
      // Ensure the inbox directory exists
      await fs.mkdir(inboxPath, { recursive: true });

      const headers = Object.keys(data);
      const newRow = objectToCsvRow(data, headers);

      let fileExists = false;
      try {
        await fs.access(filePath);
        fileExists = true;
      } catch {
        // File does not exist
      }

      if (!fileExists) {
        // File doesn't exist, create it with a header
        const headerRow = headers.join(',');
        await fs.writeFile(filePath, headerRow + '\n' + newRow + '\n', 'utf-8');
      } else {
        // File exists, append the new row
        await fs.appendFile(filePath, newRow + '\n', 'utf-8');
      }
      
      console.log(`Successfully appended ${dataType} data to ${filePath}`);
      
      // Revalidate the path to ensure the admin panel shows the new data
      revalidatePath(`/admin/${dataType}`);
      
      return { success: true, path: filePath };

    } catch (error) {
      console.error(`Error saving ${dataType} data:`, error);
      return { success: false };
    }
  }
);
