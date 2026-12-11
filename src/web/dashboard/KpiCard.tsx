import { formatCount, type KpiTone } from "../../shared/dashboard/logic";

interface KpiCardProps {
  label: string;
  value: number;
  tone: KpiTone;
}

export function KpiCard({ label, value, tone }: KpiCardProps) {
  return (
    // The coloured top border shows the tone; the label carries the meaning.
    <article className={`db-kpi db-kpi--${tone}`}>
      <h3 className="db-kpi__label">{label}</h3>
      <p className="db-kpi__value">{formatCount(value)}</p>
    </article>
  );
}
