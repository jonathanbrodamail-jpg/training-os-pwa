import { useState } from 'react'
import { motion } from 'framer-motion'
import Icon from './Icon.jsx'
import { isoDate } from '../lib/format.js'
import { currentGoal } from '../lib/derive.js'
import { createEntry } from '../lib/api.js'

const num = (s) => {
  if (s == null || s === '') return undefined
  const n = parseFloat(String(s).replace(',', '.'))
  return Number.isNaN(n) ? undefined : n
}

export default function AddEntrySheet({ db, data, onClose, onSaved }) {
  const isWeight = db === 'gewicht'
  const lastGoal = currentGoal(data.calories)

  const [date, setDate] = useState(isoDate(new Date()))
  const [primary, setPrimary] = useState('')
  const [goal, setGoal] = useState(String(lastGoal))
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    setError('')
    const value = num(primary)
    if (value == null) return setError(isWeight ? 'Bitte Gewicht eingeben' : 'Bitte Kalorien eingeben')
    setBusy(true)
    try {
      const payload = isWeight
        ? { db, date, weight: value, note: note || undefined }
        : { db, date, consumed: value, goal: num(goal), note: note || undefined }
      await createEntry(payload)
      onSaved()
    } catch (e) {
      setError(`${e.message}. Prüfe, ob NOTION_TOKEN gesetzt und die DB freigegeben ist.`)
      setBusy(false)
    }
  }

  return (
    <>
      <motion.div className="absolute inset-0 z-40" style={{ background: 'rgba(0,0,0,.55)', backdropFilter: 'blur(2px)' }} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        className="absolute inset-x-0 bottom-0 z-[41] flex flex-col"
        style={{ background: 'linear-gradient(#191b13,#0e0f0a)', borderRadius: '30px 30px 0 0', borderTop: '1px solid rgba(201,242,58,.2)', paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'tween', duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="flex justify-center pb-1 pt-3">
          <div style={{ width: 38, height: 4, borderRadius: 3, background: 'rgba(255,255,255,.2)' }} />
        </div>
        <div className="flex items-center justify-between px-[22px] pb-2 pt-2">
          <div className="text-[19px] font-semibold text-fg">{isWeight ? 'Gewicht eintragen' : 'Kalorien eintragen'}</div>
          <button onClick={onClose} className="flex h-[34px] w-[34px] items-center justify-center rounded-full" style={{ background: 'rgba(255,255,255,.07)' }}>
            <Icon name="close" size={20} color="#f3f5ee" />
          </button>
        </div>

        <div className="flex flex-col gap-3.5 px-[22px] pt-2">
          <Field label="Datum">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" />
          </Field>
          <Field label={isWeight ? 'Gewicht (kg)' : 'Kalorien konsumiert'}>
            <input
              inputMode="decimal" autoFocus value={primary} onChange={(e) => setPrimary(e.target.value)}
              placeholder={isWeight ? 'z. B. 80,4' : 'z. B. 2100'} className="input text-[20px] font-serif"
            />
          </Field>
          {!isWeight && (
            <Field label="Tagesziel (kcal)">
              <input inputMode="numeric" value={goal} onChange={(e) => setGoal(e.target.value)} className="input" />
            </Field>
          )}
          <Field label="Notiz (optional)">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="…" className="input" />
          </Field>

          {error && <div className="text-[12px]" style={{ color: '#ff8a8a' }}>{error}</div>}

          <button
            onClick={save} disabled={busy}
            className="mt-1 flex items-center justify-center gap-2 rounded-[16px] py-3.5 text-[14px] font-semibold disabled:opacity-60"
            style={{ background: '#c9f23a', color: '#0a0b08' }}
          >
            {busy ? 'Speichere …' : (<><Icon name="check" size={20} color="#0a0b08" />In Notion speichern</>)}
          </button>
        </div>
      </motion.div>

      <style>{`
        .input{width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px 14px;color:#f3f5ee;font-size:15px;outline:none}
        .input:focus{border-color:rgba(201,242,58,.4)}
        .input::placeholder{color:rgba(243,245,238,.35)}
      `}</style>
    </>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="mb-1.5 text-[11.5px] muted">{label}</div>
      {children}
    </label>
  )
}
