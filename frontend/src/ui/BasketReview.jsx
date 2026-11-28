import React, { useMemo } from 'react';
import { ProdIcon } from './ProductSearchBox.jsx';
import ProductSearchBox from './ProductSearchBox.jsx';
import { AltList } from './BudgetAlert.jsx';
import { reasonAr } from '../i18n.js';
import { ArrowRight, CircleAlert, Play, Star, Trash2 } from 'lucide-react';

// Step between "setup" and the shopping trip: the shopper sees the basket the AI picked,
// the total and what is left of the budget, and can remove / add products before the trip starts.
export default function BasketReview({ draft, budget, mustHave, byId, store, busy, error, onRemove, onAdd, onBack, onStart }) {
  const { plan, ids } = draft;
  const scoreOf = useMemo(() => new Map(plan.scores.map((s) => [s.id, s])), [plan]);
  const total = ids.reduce((s, id) => s + byId.get(id).price, 0);
  const remaining = budget - total;
  const pct = budget ? Math.max(0, Math.min(100, (remaining / budget) * 100)) : 0;
  const barColor = pct > 55 ? '#35d07f' : pct > 25 ? '#f6c344' : '#ff5a4f';
  const shown = [...ids].sort((a, b) => ((scoreOf.get(b) || {}).score || 0) - ((scoreOf.get(a) || {}).score || 0));
  const must = new Set(mustHave || []);
  const removedMust = [...must].filter((id) => !ids.includes(id));
  const inBasket = new Set(ids);
  const suggestions = useMemo(
    () => plan.scores
      .filter((s) => !s.excluded && !inBasket.has(s.id) && byId.get(s.id) && byId.get(s.id).price <= remaining)
      .sort((a, b) => b.score - a.score).slice(0, 3).map((s) => byId.get(s.id)),
    [plan, ids, remaining],
  );
  const score = Math.round(ids.reduce((s, id) => s + ((scoreOf.get(id) || {}).score || 0), 0));

  return (
    <div className="panel-body">
      <p className="lead">دي السلة اللي الـ AI اختارها ليك. راجعها، شيل أو ضيف منتج، وبعدين ابدأ التسوق.</p>
      <section className="cards3">
        <div className="kpi"><span>إجمالي السلة</span><b>{total} ج</b><small>{ids.length} منتج · {score} نقطة</small></div>
        <div className="kpi"><span>الميزانية</span><b>{budget} ج</b><small>اللي حددتها</small></div>
        <div className="kpi"><span>الباقي</span><b style={{ color: remaining < 0 ? '#d23' : undefined }}>{remaining} ج</b><small>بعد السلة</small></div>
      </section>
      <div className="rv-bar" aria-hidden="true"><div style={{ width: pct + '%', background: barColor }} /></div>

      {removedMust.length > 0 && (
        <div className="note warn"><CircleAlert size={17} aria-hidden="true" /> شلت منتج ⭐ كنت محدده «لازم»: {removedMust.map((id) => byId.get(id).ar).join('، ')}</div>
      )}
      {!plan.basket.feasible && <div className="note warn"><CircleAlert size={17} aria-hidden="true" /> الحاجات اللي لازم تتشال أكتر من الميزانية — اتحط اللي ينفع بس.</div>}

      <section>
        <h4>المنتجات في السلة</h4>
        {ids.length === 0 && <div className="empty">السلة فاضية. ضيف منتج من تحت.</div>}
        <ol className="items rv-items">
          {shown.map((id) => {
            const p = byId.get(id), s = scoreOf.get(id);
            return (
              <li key={id}>
                <span className="cart-category-dot" style={{ background: store.categories.find((c) => c.id === p.category)?.color }} aria-hidden="true" />
                <ProdIcon slug={p.slug} size={30} />
                <span className="pname"><b>{must.has(id) && <Star size={13} aria-hidden="true" />} {p.ar}</b><small>{s ? reasonAr(s.reason, store) : p.en}</small></span>
                <span className="price">{p.price} ج</span>
                <span className="score">{s ? Math.round(s.score) : ''}</span>
                <button className="rv-remove" onClick={() => onRemove(id)} aria-label={`شيل ${p.ar}`} title="شيل من السلة"><Trash2 size={16} aria-hidden="true" /></button>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <h4>ضيف منتج</h4>
        <ProductSearchBox byId={byId} compact placeholder="ابحث باسم المنتج…" pickLabel="＋" onPick={(p) => onAdd(p)} />
        {suggestions.length > 0 && (
          <>
            <small className="dim">اقتراحات بتناسب الباقي ({remaining} ج):</small>
            <AltList alts={suggestions} onPick={onAdd} label="ضيف" />
          </>
        )}
      </section>

      {error && <div className="note warn">{error}</div>}
      <div className="rv-actions">
        <button className="btn" onClick={onBack}><ArrowRight size={17} aria-hidden="true" /> رجوع للإعداد</button>
        <button className="btn primary big" disabled={busy || ids.length === 0 || remaining < 0} onClick={onStart}>{busy ? '… بيحسب' : <>ابدأ التسوق <Play size={18} aria-hidden="true" /></>}</button>
      </div>
    </div>
  );
}
