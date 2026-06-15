"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function calculateEmi(principal: number, annualRatePercent: number, tenureMonths: number) {
  const monthlyRate = annualRatePercent / 12 / 100;
  if (monthlyRate === 0) {
    return principal / tenureMonths;
  }
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  return (principal * monthlyRate * factor) / (factor - 1);
}

export function EmiCalculatorForm() {
  const [amount, setAmount] = useState(1000000);
  const [rate, setRate] = useState(10.5);
  const [tenureYears, setTenureYears] = useState(5);

  const tenureMonths = tenureYears * 12;

  const { emi, totalPayment, totalInterest } = useMemo(() => {
    const monthlyEmi = calculateEmi(amount, rate, tenureMonths);
    const total = monthlyEmi * tenureMonths;
    return {
      emi: monthlyEmi,
      totalPayment: total,
      totalInterest: total - amount,
    };
  }, [amount, rate, tenureMonths]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Loan details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="loan-amount">Loan amount</Label>
              <Input
                id="loan-amount"
                type="number"
                min={10000}
                max={50000000}
                step={10000}
                value={amount}
                onChange={(event) => setAmount(Number(event.target.value) || 0)}
                className="w-36 text-right"
              />
            </div>
            <Slider
              min={10000}
              max={20000000}
              step={10000}
              value={[amount]}
              onValueChange={(value) => setAmount(Array.isArray(value) ? value[0] : value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="interest-rate">Interest rate (per annum)</Label>
              <Input
                id="interest-rate"
                type="number"
                min={1}
                max={36}
                step={0.05}
                value={rate}
                onChange={(event) => setRate(Number(event.target.value) || 0)}
                className="w-36 text-right"
              />
            </div>
            <Slider
              min={5}
              max={30}
              step={0.05}
              value={[rate]}
              onValueChange={(value) => setRate(Array.isArray(value) ? value[0] : value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="tenure">Tenure (years)</Label>
              <Input
                id="tenure"
                type="number"
                min={1}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(event) => setTenureYears(Number(event.target.value) || 0)}
                className="w-36 text-right"
              />
            </div>
            <Slider
              min={1}
              max={30}
              step={1}
              value={[tenureYears]}
              onValueChange={(value) =>
                setTenureYears(Array.isArray(value) ? value[0] : value)
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estimated repayment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-xl bg-secondary/50 p-6 text-center">
            <p className="text-sm text-muted-foreground">Monthly EMI</p>
            <p className="mt-1 text-display font-bold text-primary">
              {formatCurrency(Math.round(emi))}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-border p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Total interest
              </p>
              <p className="mt-1 text-base font-semibold text-foreground">
                {formatCurrency(Math.round(totalInterest))}
              </p>
            </div>
            <div className="rounded-lg border border-border p-4 text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Total payment
              </p>
              <p className="mt-1 text-base font-semibold text-foreground">
                {formatCurrency(Math.round(totalPayment))}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
