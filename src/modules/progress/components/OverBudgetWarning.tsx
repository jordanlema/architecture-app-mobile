import { formatQuantity } from '@/lib/format';
import { Banner } from '@/shared/components/Banner';

interface OverBudgetWarningProps {
  remainingQuantity: number;
  unit: string;
}

export function OverBudgetWarning({ remainingQuantity, unit }: OverBudgetWarningProps) {
  const remaining = Math.max(remainingQuantity, 0);

  return (
    <Banner
      tone="warning"
      message={`Esta cantidad supera lo presupuestado (quedan ${formatQuantity(remaining)} ${unit}). Puedes registrarla, pero el rubro quedará por encima del 100 %.`}
    />
  );
}
