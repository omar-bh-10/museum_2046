/** Impact de 1 à 5, affiché comme une jauge de 5 segments (lisible sans couleur). */
export function ImpactMeter({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <div className="flex items-center gap-3" role="meter" aria-valuemin={1} aria-valuemax={max} aria-valuenow={value} aria-label="Impact">
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-2.5 w-7 rounded-full ${i < value ? 'bg-navy' : 'bg-line'}`} />
        ))}
      </div>
      <span className="font-mono text-sm text-muted">{value}/{max}</span>
    </div>
  );
}
