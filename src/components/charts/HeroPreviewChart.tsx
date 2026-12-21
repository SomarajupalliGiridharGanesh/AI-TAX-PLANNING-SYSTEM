import { formatINR } from '../../lib/format';
export function HeroPreviewChart({newTax, oldTax}: {newTax: number; oldTax: number}) {
  const max = Math.max(newTax, oldTax, 1);
  return <div className="space-y-4 py-2">{[
    {name: 'New Regime', value: newTax, color: '#059669'},
    {name: 'Old Regime', value: oldTax, color: '#0b1f3a'}
  ].map(item => <div key={item.name}>
    <div className="mb-1 flex justify-between text-xs text-slate-600"><span>{item.name}</span><span>{formatINR(item.value)}</span></div>
    <div className="h-5 rounded-md bg-slate-100"><div className="h-full rounded-md" style={{width: (item.value / max * 100) + '%', background: item.color}} /></div>
  </div>)}</div>;
}
