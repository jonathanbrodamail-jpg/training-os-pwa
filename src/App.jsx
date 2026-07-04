import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { loadAll } from './lib/api.js'
import BottomNav from './components/BottomNav.jsx'
import Home from './screens/Home.jsx'
import Training from './screens/Training.jsx'
import Coros from './screens/Coros.jsx'
import Gewicht from './screens/Gewicht.jsx'
import Kalorien from './screens/Kalorien.jsx'
import SessionSheet from './components/SessionSheet.jsx'
import AddEntrySheet from './components/AddEntrySheet.jsx'

const SCREENS = { home: Home, training: Training, coros: Coros, gewicht: Gewicht, kalorien: Kalorien }

export default function App() {
  const [tab, setTab] = useState('home')
  const [data, setData] = useState(null)
  const [overlay, setOverlay] = useState(null) // {kind:'session',session} | {kind:'add',db}

  const refresh = useCallback(async () => {
    setData(await loadAll())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const Screen = SCREENS[tab]
  const nav = {
    goTab: setTab,
    openSession: (session) => setOverlay({ kind: 'session', session }),
    openAdd: (db) => setOverlay({ kind: 'add', db }),
  }

  return (
    <div className="flex min-h-[100dvh] justify-center bg-ink">
      <div className="relative w-full max-w-[480px] overflow-hidden bg-screen" style={{ height: '100dvh' }}>
        {/* ambient glows (from the design) */}
        <div className="pointer-events-none absolute left-1/2 z-0" style={{ bottom: -40, transform: 'translateX(-50%)', width: 340, height: 260, background: 'radial-gradient(ellipse at center,rgba(201,242,58,.16),transparent 70%)', filter: 'blur(10px)' }} />
        <div className="pointer-events-none absolute left-1/2 z-0" style={{ top: -30, transform: 'translateX(-50%)', width: 300, height: 160, background: 'radial-gradient(ellipse at center,rgba(201,242,58,.08),transparent 70%)' }} />

        {/* scrollable screen area */}
        <div
          className="scr absolute inset-0 z-[5] overflow-y-auto"
          style={{
            padding: 'calc(env(safe-area-inset-top) + 22px) 20px calc(122px + env(safe-area-inset-bottom))',
          }}
        >
          {!data ? (
            <Loading />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                <Screen data={data} nav={nav} refresh={refresh} />
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <BottomNav tab={tab} setTab={setTab} />

        <AnimatePresence>
          {overlay?.kind === 'session' && (
            <SessionSheet session={overlay.session} onClose={() => setOverlay(null)} />
          )}
          {overlay?.kind === 'add' && data && (
            <AddEntrySheet
              db={overlay.db}
              data={data}
              onClose={() => setOverlay(null)}
              onSaved={async () => {
                setOverlay(null)
                await refresh()
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Loading() {
  return (
    <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-lime" />
      <div className="text-sm muted">Lade Training OS …</div>
    </div>
  )
}
