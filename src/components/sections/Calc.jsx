import { useState } from 'react'
import { fmt, clampNum } from '@/lib/format'
import { Reveal } from '@/components/motion/Reveal'

/* ---------------------------------------------------- the calculator ---
   Written for the property page, pulled out here when ecommerce needed the
   same instrument with different arithmetic. The shell owns everything
   fiddly — commas that survive typing, clamping on blur, a Reset that only
   appears once something has been touched, the live region — and the page
   supplies only the sum.

   `spec` is the JSON block: { title, caption, fields:[{key,label,value,min,
   max,step,prefix,suffix,help}] }. `compute` is handed a reader for the
   current clamped value of any field and returns { outs, sum, fine }:
   outs is up to two [figure, label] pairs, sum is the arithmetic written
   out in full, fine is the honesty line under it. The arithmetic is always
   printed, because a number a reader cannot reconstruct is a claim. */


function CalcField({ f, raw, set }) {
  const id = 'calc-' + f.key
  return (
    <div className="calc-f">
      <label className="calc-l mono" htmlFor={id}>{f.label}</label>
      <div className="calc-ctl">
        <input className="calc-slide" type="range"
               min={f.min} max={f.max} step={f.step}
               value={clampNum(f, raw)}
               aria-label={f.label}
               onChange={(e) => set(fmt(Number(e.target.value)))} />
        {/* text, not number: $18,000 wants its comma, and a number input
            cannot show one. The slider carries the stepping this gives up. */}
        <span className="calc-box">
          {f.prefix && <i aria-hidden="true">{f.prefix}</i>}
          <input id={id} type="text" inputMode="numeric" autoComplete="off"
                 value={raw}
                 onChange={(e) => set(e.target.value)}
                 onBlur={() => set(fmt(clampNum(f, raw)))} />
          {f.suffix && <i aria-hidden="true">{f.suffix}</i>}
        </span>
      </div>
      {f.help && <p className="calc-help">{f.help}</p>}
    </div>
  )
}

export function Calc({ spec, compute }) {
  const fields = spec.fields
  const byKey = Object.fromEntries(fields.map((f) => [f.key, f]))
  const defaults = () => Object.fromEntries(fields.map((f) => [f.key, fmt(f.value)]))

  const [raw, setRaw] = useState(defaults)
  const set = (k) => (v) => setRaw((r) => ({ ...r, [k]: v }))
  const n = (k) => clampNum(byKey[k], raw[k])
  // compare against the formatted default, or Reset is on from the first paint
  const dirty = fields.some((f) => raw[f.key] !== fmt(f.value))

  const { outs, sum, fine } = compute(n)

  return (
    <Reveal className="pm-figure pm-calc">
      <div className="pm-figure-head">
        <h3 className="pm-figure-t">{spec.title}</h3>
        {dirty && (
          <button type="button" className="calc-reset mono" onClick={() => setRaw(defaults)}>
            Reset
          </button>
        )}
      </div>

      <div className="calc-grid">
        <div className="calc-in">
          {fields.map((f) => (
            <CalcField key={f.key} f={f} raw={raw[f.key]} set={set(f.key)} />
          ))}
        </div>

        {/* announced on change, because the whole point of moving a slider is
            the number that comes back */}
        <div className="calc-out" aria-live="polite">
          {outs.map(([figure, label]) => (
            <div className="calc-o" key={label}>
              {/* the sliders can reach nine figures; the type steps down
                  rather than breaking a number across two lines */}
              <b className="calc-fig" data-long={String(figure).length > 10 ? '' : undefined}>
                {figure}
              </b>
              <span className="calc-o-l">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="calc-sum">
        <span className="mono">{sum}</span>
        <span className="calc-fine">{fine} {spec.caption}</span>
      </p>
    </Reveal>
  )
}
