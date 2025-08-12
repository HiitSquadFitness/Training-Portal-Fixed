type Props = { title: string; value: string | number; subtitle?: string }
export default function MetricCard({ title, value, subtitle }: Props) {
  return (
    <div className="card">
      <div className="text-sm text-neutral-400">{title}</div>
      <div className="text-3xl font-semibold mt-1">{value}</div>
      {subtitle && <div className="text-xs text-neutral-500 mt-2">{subtitle}</div>}
    </div>
  )
}
