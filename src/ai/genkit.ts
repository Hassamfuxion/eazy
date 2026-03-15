/**
 * Initializes your Genkit AI singleton with correct plugin usage.
 */

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { enableFirebaseTelemetry } from '@genkit-ai/firebase';
// Note: There's no "nextPlugin" — Next.js works out-of-the-box.

// Initialize Genkit with plugins
export const ai = genkit({
  plugins: [
    googleAI({ apiVersion: ['v1', 'v1beta'] }),
    // Firebase telemetry enabled via direct function call:
  ],
});

// Enable Firebase telemetry AFTER creating Genkit instance
enableFirebaseTelemetry();
