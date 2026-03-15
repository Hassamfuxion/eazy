# EzInstall - Electronics on Installments E-Commerce Platform

This is a full-featured e-commerce application built with Next.js, designed to sell electronics on flexible installment plans. It includes a product catalog, a checkout process, an admin dashboard, and AI-powered features.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Generative AI**: [Firebase Genkit](https://firebase.google.com/docs/genkit)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## Core Features

- **Product Catalog**: Browse all products with search and sort functionality.
- **Product Details**: View detailed information, specifications, and images for each product.
- **Dynamic Installment Plans**: Automatically calculates 6, 9, and 12-month installment plans for every item.
- **AI Recommendations**: On product pages, an AI suggests other relevant products.
- **Responsive Design**: A mobile-first design that works across all devices.
- **Admin Dashboard**: A password-protected area to view site data.

---

## How the Admin Panel Works

The admin panel provides a read-only view of your store's data.

### 1. Accessing the Admin Panel

Navigate to `/admin` in your browser. You will be prompted to log in.

### 2. Admin Credentials

The default credentials are:
- **Username**: `admin`
- **Password**: `password`

You can (and should) change these for a production environment by setting the following environment variables in a `.env.local` file:

```env
ADMIN_USERNAME=your_secure_username
ADMIN_PASSWORD=your_secure_password
```

### 3. Admin Sections

The admin panel is for viewing data, not editing it. All data management is done by directly modifying the JSON files in the `public/data/` directory.

- **/admin/dashboard**: Displays a table of all products currently listed in `public/data/products.json`.
- **/admin/settings**: Shows the current site settings (like logos, banner URLs, and markup percentages) from `public/data/settings.json`.

---

## How Installment Calculations Work

The installment plan pricing is calculated dynamically based on rules defined in your site settings.

### 1. The Calculation Logic

The core logic resides in the `generateInstallmentPlans` function located at `src/lib/utils.ts`.

It performs the following steps for each plan (6, 9, 12 months):
1.  It retrieves the **cash price** of the product.
2.  It gets the **markup percentage** for the specific plan duration (e.g., `plan_6_month_markup`) from the settings file.
3.  It calculates the **total plan price** by adding the markup to the cash price.
    - `planPrice = cashPrice * (1 + markupPercent)`
4.  It calculates the required **advance payment** using the `advance_percentage` from the settings.
    - `advanceAmount = planPrice * advancePercentage`
5.  It calculates the **monthly installment** by dividing the remaining balance by the number of months.
    - `monthlyInstallment = (planPrice - advanceAmount) / months`

### 2. Configuring the Calculations

All variables for the calculation are stored in `public/data/settings.json`. By editing this file, you can control the installment plans across the entire site.

```json
{
  "plan_6_month_markup": 20,   // 20% markup for 6-month plans
  "plan_9_month_markup": 30,   // 30% markup for 9-month plans
  "plan_12_month_markup": 40,  // 40% markup for 12-month plans
  "advance_percentage": 30     // 30% required as advance payment
}
```

By changing these values, you can easily adjust your business logic without touching any code.