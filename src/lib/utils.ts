import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { InstallmentDetails } from "./products";
import { getSettings } from "./settings";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function generateInstallmentPlans(cashPrice: number): Promise<InstallmentDetails> {
  const settings = await getSettings();

  const plansConfig = [
      { months: 6, markupPercent: settings.plan_6_month_markup },
      { months: 9, markupPercent: settings.plan_9_month_markup },
      { months: 12, markupPercent: settings.plan_12_month_markup }
  ];

  const advancePercentage = settings.advance_percentage / 100;

  const plans: InstallmentDetails = {};

  plansConfig.forEach(planInfo => {
    const { months, markupPercent } = planInfo;
    const markup = markupPercent / 100;

    // Calculate the total plan price by adding the markup to the cash price
    const planPrice = cashPrice * (1 + markup);

    // Calculate advance payment
    const advanceAmount = Math.round(planPrice * advancePercentage);

    // Calculate the remaining amount
    const remainingAmount = planPrice - advanceAmount;

    // Calculate the monthly installment
    const monthlyInstallment = Math.round(remainingAmount / months);

    plans[months] = {
      advance: advanceAmount,
      monthly: monthlyInstallment,
      total: Math.round(planPrice)
    };
  });

  return plans;
}
