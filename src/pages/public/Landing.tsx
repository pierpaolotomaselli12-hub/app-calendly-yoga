import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import anime from 'animejs'
import { useApp } from '../../context/AppContext'
import { LESSONS_PATH } from '../../lib/navigation'
import logoFull from '../../assets/logo-full.png'
import videoLaura from '../../assets/landing/laura-presentazione.mp4'
import videoPoster from '../../assets/landing/video-poster.webp'
import icoEquilibrio from '../../assets/landing/icona-equilibrio.webp'
import icoRallentare from '../../assets/landing/icona-rallentare.webp'
import icoCorpo from '../../assets/landing/icona-corpo.webp'
import icoSperimentare from '../../assets/landing/icona-sperimentare.webp'
import imgGruppo from '../../assets/landing/lezioni-gruppo.webp'
import imgPrivate from '../../assets/landing/lezioni-private.webp'
import imgLaura from '../../assets/landing/laura.webp'
import imgLabYoga from '../../assets/landing/lab-yoga.webp'
import imgLabLaboratorio from '../../assets/landing/lab-laboratorio.webp'
import imgPrivatiYoga from '../../assets/landing/privati-yoga.webp'
import imgPrivatiEvento from '../../assets/landing/privati-evento.webp'
import imgTeamYoga from '../../assets/landing/team-yoga.webp'
import imgTeamBuilding from '../../assets/landing/team-building.webp'
import imgCreativita from '../../assets/landing/attivita-creativita.webp'
import imgNatura from '../../assets/landing/attivita-natura.webp'
import imgBenessere from '../../assets/landing/attivita-benessere.webp'
import imgGift from '../../assets/landing/gift-card.webp'
import cal1 from '../../assets/landing/calendario-1.webp'
import cal2 from '../../assets/landing/calendario-2.webp'
import cal3 from '../../assets/landing/calendario-3.webp'
import cal4 from '../../assets/landing/calendario-4.webp'
import cal5 from '../../assets/landing/calendario-5.webp'
import cal6 from '../../assets/landing/calendario-6.webp'
import './Landing.css'

/* ──────────────────────────────────────────────────────────────
   Landing di laurapagnossin.it (home "/").
   Testi, foto e video dall'anteprima di Laura (27/11/2026).
   Pulsante principale: prova gratuita su WhatsApp.
   I testi tra [parentesi quadre] sono placeholder da sostituire.
   ────────────────────────────────────────────────────────────── */

const WA_NUMBER = '393425211458' // +39 342 521 1458
const WA_GROUP = '' // TODO: link di invito al gruppo WhatsApp della community Yoga & Lab

declare global {
  interface Window { fbq?: (...args: unknown[]) => void }
}

function waLink(text?: string): string {
  return `https://wa.me/${WA_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

const TRIAL_TEXT = 'Ciao Laura, vorrei prenotare la lezione di prova gratuita. Quali orari hai liberi?'

function trackContact() {
  window.fbq?.('track', 'Contact')
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const SCHEDULE = [
  { day: 'Lunedì', slots: [
    { time: '9:15', name: 'Yoga del risveglio', style: 'Stile dolce', value: 'lunedì alle 9:15 (Yoga del risveglio)' },
    { time: '18:30', name: 'Hatha-Vinyasa', style: 'Stile dinamico', value: 'lunedì alle 18:30 (Hatha-Vinyasa)' },
  ] },
  { day: 'Giovedì', slots: [
    { time: '18:20', name: 'Yin Yoga', style: 'Stile dolce', value: 'giovedì alle 18:20 (Yin Yoga)' },
    { time: '19:30', name: 'Hatha-Vinyasa', style: 'Stile dinamico', value: 'giovedì alle 19:30 (Hatha-Vinyasa)' },
  ] },
]

const FOR_WHO = [
  { icon: icoEquilibrio, text: 'Cerchi equilibrio e benessere' },
  { icon: icoRallentare, text: 'Vuoi rallentare e dedicarti del tempo' },
  { icon: icoCorpo, text: 'Vuoi riconnetterti con il tuo corpo' },
  { icon: icoSperimentare, text: 'Hai voglia di sperimentare qualcosa di nuovo' },
]

const LAB_POINTS = [
  { b: 'Un tema diverso', t: 'da esplorare a ogni appuntamento.' },
  { b: 'Una pratica di yoga', t: "guidata da me e ispirata al tema dell'incontro." },
  { b: 'Un laboratorio creativo', t: 'condotto da me o da professionisti specializzati.' },
  { b: 'Un momento di condivisione', t: 'per conoscere nuove persone, stare insieme e creare nuove connessioni.' },
]

const ACTIVITIES = [
  { img: imgLabYoga, title: 'Movimento', text: 'Yoga e meditazione', alt: 'Tappetino arrotolato in una sala luminosa' },
  { img: imgCreativita, title: 'Creatività', text: 'Ceramica e pittura', alt: 'Ciotola di ceramica fatta a mano' },
  { img: imgNatura, title: 'Natura', text: 'Camminate e botanica', alt: 'Sentiero nel bosco' },
  { img: imgBenessere, title: 'Benessere', text: 'Esperienze sensoriali', alt: 'Olio essenziale, lavanda e candela' },
]

/* Anteprima di Laura: si vede solo finché in admin non ci sono eventi futuri. */
const PREVIEW_EVENTS = [
  { img: cal1, day: '23', month: 'GEN', title: 'Yoga & Vision Board', text: 'Yoga, intenzioni e visualizzazione.' },
  { img: cal2, day: '20', month: 'FEB', title: 'Yoga & Ceramica', text: 'Yoga e laboratorio di ceramica.' },
  { img: cal3, day: '20', month: 'MAR', title: 'Yoga & Oli Essenziali', text: 'Yoga e profumo botanico.' },
  { img: cal4, day: '24', month: 'APR', title: 'Yoga & Pittura Creativa', text: 'Yoga e creatività attraverso il colore.' },
  { img: cal5, day: '22', month: 'MAG', title: 'Yoga & Candele Naturali', text: 'Yoga e creazione di candele.' },
  { img: cal6, day: '6', month: 'GIU', title: 'Yoga & Piante Officinali', text: 'Yoga e laboratorio botanico.' },
]

const FAQ = [
  { q: 'Non ho mai praticato yoga, posso partecipare?', a: 'Certo! Le mie lezioni sono adatte sia a chi si avvicina allo yoga per la prima volta, sia a chi pratica già. Propongo stili più dolci e altri più dinamici, ma puoi scegliere liberamente da quale iniziare. Durante ogni lezione ti offrirò diverse opzioni, per adattare la pratica al tuo livello e alle tue capacità.' },
  { q: 'Devo essere flessibile?', a: 'Assolutamente no! La flessibilità non è un prerequisito per praticare yoga. La pratica si adatta alle tue capacità e, con il tempo e la costanza, ti aiuterà a sviluppare maggiore mobilità e flessibilità.' },
  { q: 'Come prenoto la prova gratuita?', a: 'Scegli un orario e contattami su WhatsApp.' },
  { q: 'Quanto durano le lezioni?', a: '60 minuti.' },
  { q: 'Cosa devo portare?', a: 'Tappetino, abbigliamento comodo e coperta.' },
  { q: 'Quanto costano le lezioni?', a: 'La prima lezione di gruppo è gratuita, così potrai conoscere il mio approccio e capire se la pratica fa per te. In occasione della lezione di prova ti darò tutte le informazioni sui pacchetti disponibili.' },
  { q: 'Come posso organizzare una lezione privata?', a: 'Contattami su WhatsApp attraverso i pulsanti presenti sul sito. Potremo confrontarci sulle tue esigenze e organizzare insieme una pratica personalizzata.' },
  { q: 'Serve esperienza per Yoga & Lab?', a: "No! Gli appuntamenti Yoga & Lab sono aperti a tutti, indipendentemente dal livello di pratica. Non è necessario avere esperienza né nello yoga né nelle attività creative proposte." },
  { q: 'Posso organizzare un evento privato o aziendale anche senza una lezione di yoga?', a: 'Certamente! Le esperienze su misura possono includere laboratori creativi, attività nella natura ed esperienze di benessere, anche senza una pratica di yoga. Costruiremo insieme la proposta più adatta alle tue esigenze.' },
  { q: 'Sono già iscritto. Dove prenoto le lezioni?', a: "Nell'area lezioni: accedi con la tua email e scegli la lezione dal calendario." },
]

// Recensioni provvisorie di Laura (07/12/2026): senza nome finché non arrivano quelle degli studenti.
const REVIEWS: { quote: string; who?: string; initial?: string }[] = [
  { quote: 'Era la mia prima esperienza con lo yoga e non sapevo bene cosa aspettarmi. Laura mi ha messa subito a mio agio e sono riuscita a seguire tutta la lezione senza difficoltà. Una bellissima scoperta!' },
  { quote: "Aspetto sempre con piacere il momento della lezione. Dopo una giornata di lavoro è proprio quello che mi serve per staccare, rilassarmi e dedicare un po' di tempo a me stessa. Mi sento molto meglio anche fisicamente." },
  { quote: 'Laura è molto preparata, attenta e riesce a trasmettere la sua passione. Apprezzo particolarmente il fatto che proponga sempre diverse alternative durante la pratica e che ogni lezione sia diversa dalla precedente. Si è creato anche un bellissimo ambiente!' },
]

/** Evidenzia i placeholder [tra parentesi quadre]. */
function Txt({ children }: { children: string }) {
  const parts = children.split(/(\[[^\]]+\])/g)
  return <>{parts.map((p, i) => p.startsWith('[') ? <span key={i} className="lp-todo">{p}</span> : p)}</>
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" /></svg>
  )
}

function WaButton({ text, label, className = '' }: { text?: string; label: string; className?: string }) {
  return (
    <a className={`lp-btn lp-magnet ${className}`} href={waLink(text)} target="_blank" rel="noopener noreferrer" onClick={trackContact}>
      <span className="lp-btn__ico"><WaIcon /></span>{label}
    </a>
  )
}

/* ── Sfondo a linee della hero (porting di Kokonut UI "background-paths") ── */
function PathsCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const hero = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !hero || !ctx) return
    const reduce = reducedMotion()
    const LAYERS = [
      { w: 1, o: .12, ph: .6, pace: .7, part: .45 },
      { w: 1.2, o: .2, ph: .3, pace: .85, part: .75 },
      { w: 1.4, o: .3, ph: 0, pace: 1, part: 1 },
    ]
    const COUNT = 30, SAMPLES = 64, OVER = .06, SLOPE = Math.tan(-8 * Math.PI / 180)
    const color = getComputedStyle(document.documentElement).getPropertyValue('--color-green').trim() || '#818569'
    const ptr = { x: 0, y: 0, amt: 0, on: false }
    let W = 0, H = 0, raf = 0, visible = true
    const t0 = performance.now()

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      W = hero.clientWidth; H = hero.clientHeight
      canvas.width = W * dpr; canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const lineY = (s: number, u: number, L: typeof LAYERS[number], time: number, band: number) => {
      const t = time * L.pace, x = u * W
      const center = H * .55 + SLOPE * (x - W / 2) + band * .1 * Math.sin(Math.PI * 2 * (.75 * u + .1) + L.ph + t * .35)
      const turn = .22 + .09 * Math.sin(t * .21 + L.ph), breathe = .3 * Math.sin(t * .5 + s * 4 + L.ph)
      return center + s * band * .8 * Math.cos(Math.PI * (u - turn) + s * (.6 + breathe) + L.ph)
    }
    const part = (x: number, y: number, str: number) => {
      if (ptr.amt < .001) return y
      const dx = x - ptr.x, dy = y - ptr.y, f = Math.exp(-(dx * dx + dy * dy) / (150 * 150))
      return y + (dy / (Math.abs(dy) + 24)) * f * 48 * str * ptr.amt
    }
    const draw = (now: number) => {
      const elapsed = now - t0, time = reduce ? 0 : elapsed / 1000 * .35
      ptr.amt += ((ptr.on ? 1 : 0) - ptr.amt) * .08
      ctx.clearRect(0, 0, W, H); ctx.strokeStyle = color; ctx.lineCap = 'round'
      const band = Math.min(H, W * 1.1) * .7, per = Math.round(COUNT / 3)
      LAYERS.forEach((L, li) => {
        ctx.lineWidth = L.w
        for (let i = 0; i < per; i++) {
          let d = reduce ? 1 : Math.max(0, Math.min(1, (elapsed - (li * per + i) * 35) / 1400))
          d = 1 - Math.pow(1 - d, 3)
          if (d <= 0) continue
          const s = i / (per - 1) - .5, last = Math.max(1, Math.ceil(SAMPLES * d))
          let px = 0, py = 0
          ctx.globalAlpha = L.o * (.45 + .55 * (1 - Math.abs(s) * 2))
          ctx.beginPath()
          for (let k = 0; k <= last; k++) {
            const u = -OVER + (k / SAMPLES) * (1 + OVER * 2), x = u * W, y = part(x, lineY(s, u, L, time, band), L.part)
            if (k === 0) ctx.moveTo(x, y); else ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2)
            px = x; py = y
          }
          ctx.lineTo(px, py); ctx.stroke()
        }
      })
      ctx.globalAlpha = 1
    }
    const loop = (now: number) => { if (visible) draw(now); raf = requestAnimationFrame(loop) }
    const onMove = (e: PointerEvent) => { const r = hero.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true }
    const onLeave = () => { ptr.on = false }
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting })

    size()
    window.addEventListener('resize', size)
    hero.addEventListener('pointermove', onMove)
    hero.addEventListener('pointerleave', onLeave)
    io.observe(hero)
    if (reduce) draw(performance.now()); else raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf); io.disconnect()
      window.removeEventListener('resize', size)
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerleave', onLeave)
    }
  }, [])
  return <canvas ref={ref} className="lp-paths" aria-hidden="true" />
}

/* ── Scelta della lezione di prova ── */
function SlotPicker() {
  const [picked, setPicked] = useState(SCHEDULE[0].slots[1])
  const pickedRef = useRef<HTMLElement>(null)
  function choose(slot: typeof picked) {
    setPicked(slot)
    if (!reducedMotion() && pickedRef.current) {
      anime.remove(pickedRef.current)
      anime({ targets: pickedRef.current, opacity: [0, 1], translateY: [10, 0], duration: 450, easing: 'easeOutCubic' })
    }
  }
  return (
    <div className="lp-panel" data-reveal>
      <div className="lp-days">
        {SCHEDULE.map(d => (
          <div key={d.day}>
            <h3 className="lp-day__title">{d.day}</h3>
            <div className="lp-slots">
              {d.slots.map(s => (
                <button key={s.value} type="button" className="lp-slot" aria-pressed={picked.value === s.value} onClick={() => choose(s)}>
                  <span className="lp-slot__main"><b>{s.time}</b><span>{s.name}<small>{s.style}</small></span></span>
                  <span className="lp-slot__dot"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" /></svg></span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="lp-pick">
        <p>Hai scelto<b ref={pickedRef}>{picked.value.charAt(0).toUpperCase() + picked.value.slice(1)}</b></p>
        <WaButton text={`Ciao Laura, vorrei prenotare la lezione di prova gratuita di ${picked.value}.`} label="Prenota su WhatsApp" />
      </div>
    </div>
  )
}

/* ── Testimonianze a pila: freccia, trascinamento, scorrimento automatico ── */
function ReviewStack() {
  const [order, setOrder] = useState(REVIEWS.map((_, i) => i))
  const [drag, setDrag] = useState(0)
  const [fly, setFly] = useState(0)
  const dragging = useRef(false)
  const [isDragging, setIsDragging] = useState(false)
  const startX = useRef(0)
  const paused = useRef(false)
  const busy = useRef(false)
  const reduce = reducedMotion()

  function advance(dir: number) {
    if (busy.current) return
    busy.current = true
    setFly(dir)
    window.setTimeout(() => {
      setOrder(o => [...o.slice(1), o[0]])
      setFly(0); setDrag(0)
      window.setTimeout(() => { busy.current = false }, 200)
    }, reduce ? 0 : 340)
  }

  useEffect(() => {
    if (reduce) return
    const id = window.setInterval(() => { if (!paused.current && !document.hidden) advance(1) }, 6000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const front = order[0]
  return (
    <>
      <div className="lp-stack-nav">
        <button className="lp-round" type="button" aria-label="Testimonianza successiva" onClick={() => advance(1)}>
          <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
        <span className="lp-count">{front + 1} / {REVIEWS.length}</span>
        <span className="lp-hint">oppure trascina la card</span>
      </div>
      <div
        className="lp-stack"
        aria-live="polite"
        onPointerEnter={() => { paused.current = true }}
        onPointerLeave={() => { paused.current = false }}
      >
        {order.map((ri, pos) => {
          const r = REVIEWS[ri]
          const isFront = pos === 0
          let transform = `translateY(${pos * 16}px) scale(${1 - pos * .045}) rotate(${pos === 0 ? 0 : pos % 2 ? 1.6 : -1.4}deg)`
          let opacity = 1 - pos * .18
          if (isFront && fly) { transform = `translateX(${fly * 420}px) translateY(-30px) rotate(${fly * 14}deg)`; opacity = 0 }
          else if (isFront && drag) transform = `translateX(${drag}px) rotate(${drag / 18}deg)`
          return (
            <article
              key={ri}
              className={`lp-card${isFront && isDragging ? ' is-dragging' : ''}`}
              style={{ transform, opacity, zIndex: 10 - pos }}
              aria-hidden={!isFront}
              onPointerDown={isFront ? e => { dragging.current = true; setIsDragging(true); startX.current = e.clientX; paused.current = true; e.currentTarget.setPointerCapture(e.pointerId) } : undefined}
              onPointerMove={isFront ? e => { if (dragging.current) setDrag(e.clientX - startX.current) } : undefined}
              onPointerUp={isFront ? () => { dragging.current = false; setIsDragging(false); paused.current = false; if (Math.abs(drag) > 80) advance(drag > 0 ? 1 : -1); else setDrag(0) } : undefined}
              onPointerCancel={isFront ? () => { dragging.current = false; setIsDragging(false); setDrag(0) } : undefined}
            >
              <p className="lp-card__quote"><Txt>{r.quote}</Txt></p>
              {r.who && <div className="lp-who">{r.initial && <i>{r.initial}</i>}<span><Txt>{r.who}</Txt></span></div>}
            </article>
          )
        })}
      </div>
    </>
  )
}

function FaqList() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="lp-faq">
      {FAQ.map((f, i) => (
        <div key={f.q} className={`lp-q${open === i ? ' is-open' : ''}`} data-reveal>
          <button type="button" aria-expanded={open === i} aria-controls={`lp-a-${i}`} onClick={() => setOpen(open === i ? null : i)}>
            {f.q}
            <span className="lp-q__plus"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg></span>
          </button>
          <div className="lp-a" id={`lp-a-${i}`} role="region">
            <div><p><Txt>{f.a}</Txt></p></div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Calendario Yoga & Lab: eventi veri dall'admin, altrimenti l'anteprima di Laura ── */
function EventsDialog({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  const { events } = useApp()
  const upcoming = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return events.filter(e => e.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  }, [events])
  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      className="lp-dialog"
      aria-labelledby="lp-cal-title"
      onClick={e => { if (e.target === e.currentTarget) close() }}
    >
      <div className="lp-dialog__in">
        <button type="button" className="lp-dialog__close" aria-label="Chiudi il calendario" onClick={close}>
          <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <p className="lp-eyebrow">Prossimi appuntamenti</p>
        <h2 id="lp-cal-title">Yoga <span className="lp-acc">&amp; Lab</span></h2>
        <p className="lp-dialog__intro">Esperienze di yoga, creatività e benessere per stare insieme, conoscere nuove persone e uscire dalla routine.</p>

        <div className="lp-cal">
          {upcoming.length > 0 ? upcoming.map(e => {
            const d = new Date(`${e.date}T00:00:00`)
            const full = e.maxParticipants > 0 && e.bookings.length >= e.maxParticipants
            return (
              <article key={e.id} className="lp-cal__row">
                <img src={e.imageUrl || imgLabLaboratorio} alt="" loading="lazy" />
                <div className="lp-cal__date"><strong>{d.getDate()}</strong><span>{d.toLocaleDateString('it-IT', { month: 'short' }).replace('.', '').toUpperCase()}</span></div>
                <div className="lp-cal__txt"><h3>{e.title}</h3><p>{e.description || `Ore ${e.time}${e.location ? ` · ${e.location}` : ''}`}</p></div>
                <Link className="lp-pill lp-pill--primary" to={`/eventi/${e.id}`}>{full ? "Lista d'attesa" : 'Prenota il tuo posto'}</Link>
              </article>
            )
          }) : (
            <>
              <p className="lp-cal__note"><Txt>[Anteprima: date e temi da confermare. Spariscono da sole quando inserisci il primo evento in admin]</Txt></p>
              {PREVIEW_EVENTS.map(e => (
                <article key={e.title} className="lp-cal__row">
                  <img src={e.img} alt="" loading="lazy" />
                  <div className="lp-cal__date"><strong>{e.day}</strong><span>{e.month}</span></div>
                  <div className="lp-cal__txt"><h3>{e.title}</h3><p>{e.text}</p></div>
                  <span className="lp-cal__status">Prenotazioni in arrivo</span>
                </article>
              ))}
            </>
          )}
        </div>

        <div className="lp-community">
          <h3>Entra nella community</h3>
          <p>Rimani aggiornato sui prossimi eventi e vivi nuove esperienze insieme a noi.</p>
          {WA_GROUP
            ? <a className="lp-btn" href={WA_GROUP} target="_blank" rel="noopener noreferrer"><span className="lp-btn__ico"><WaIcon /></span>Unisciti al gruppo WhatsApp</a>
            : <p><Txt>[Link al gruppo WhatsApp da inserire]</Txt></p>}
        </div>
      </div>
    </dialog>
  )
}

export default function Landing() {
  const { currentStudent } = useApp()
  const rootRef = useRef<HTMLDivElement>(null)
  const calRef = useRef<HTMLDialogElement>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    document.title = 'Yoga a Porcia e Pordenone | Laura Pagnossin'
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Animazioni con anime.js: entrata della hero, comparsa allo scroll, pulsanti magnetici */
  useEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion()) return
    anime.timeline({ easing: 'easeOutExpo' })
      .add({ targets: root.querySelectorAll('.lp-h1 .lp-in'), translateY: ['105%', 0], duration: 1100, delay: anime.stagger(120) })
      .add({ targets: root.querySelectorAll('.lp-hero__text [data-in]'), opacity: [0, 1], translateY: [18, 0], duration: 800, delay: anime.stagger(120) }, '-=700')
      .add({ targets: root.querySelector('.lp-hero__media .lp-media'), opacity: [0, 1], scale: [.94, 1], duration: 1100 }, 250)
      .add({ targets: root.querySelectorAll('.lp-chip'), opacity: [0, 1], translateY: [20, 0], scale: [.9, 1], duration: 900, delay: anime.stagger(180), easing: 'spring(1, 80, 12, 0)' }, 900)

    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return
        io.unobserve(e.target)
        const i = Array.prototype.indexOf.call(e.target.parentNode?.children ?? [], e.target)
        anime({ targets: e.target, opacity: [0, 1], translateY: [28, 0], duration: 900, delay: Math.min(i, 5) * 70, easing: 'easeOutCubic' })
      })
    }, { rootMargin: '0px 0px 12% 0px' })
    const vh = window.innerHeight
    root.querySelectorAll('[data-reveal]').forEach(el => { if (el.getBoundingClientRect().top > vh * 1.12) io.observe(el) })

    const cleanups: (() => void)[] = []
    root.querySelectorAll<HTMLElement>('.lp-magnet').forEach(b => {
      const move = (e: PointerEvent) => {
        const r = b.getBoundingClientRect()
        anime.remove(b)
        anime({ targets: b, translateX: (e.clientX - r.left - r.width / 2) * .2, translateY: (e.clientY - r.top - r.height / 2) * .3, duration: 300, easing: 'easeOutQuad' })
      }
      const leave = () => { anime.remove(b); anime({ targets: b, translateX: 0, translateY: 0, duration: 900, easing: 'spring(1, 90, 12, 0)' }) }
      b.addEventListener('pointermove', move); b.addEventListener('pointerleave', leave)
      cleanups.push(() => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave) })
    })
    return () => { io.disconnect(); cleanups.forEach(c => c()) }
  }, [])

  const tickerWords = ['Condivisione', 'Yoga', 'Creatività', 'Benessere']

  return (
    <div className="lp" ref={rootRef}>
      <nav className={`lp-nav${scrolled ? ' is-scrolled' : ''}`}>
        <div className="lp-wrap">
          <div className="lp-nav__in">
            <Link to="/" className="lp-brand" aria-label="Laura Pagnossin, home"><img src={logoFull} alt="Laura Pagnossin" /></Link>
            <div className="lp-nav__links"><a href="#chi">Chi sono</a><a href="#lezioni">Lezioni</a><a href="#eventi">Eventi</a></div>
            <div className="lp-nav__cta">
              {/* Chi ha già la sessione aperta salta il login e va dritto all'area lezioni */}
              <Link to={currentStudent ? LESSONS_PATH : '/accedi'} className="lp-login" aria-label="Accedi">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg><span className="lp-t">Accedi</span>
              </Link>
              <a className="lp-btn lp-btn--sm" href={waLink(TRIAL_TEXT)} target="_blank" rel="noopener noreferrer" onClick={trackContact} aria-label="Prenota la prova su WhatsApp">
                <span className="lp-btn__ico"><WaIcon /></span><span className="lp-t">Prenota la prova</span>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="lp-hero" id="top">
        <PathsCanvas />
        <div className="lp-wrap lp-hero__grid">
          <div className="lp-hero__text">
            <h1 className="lp-h1" aria-label="Yoga, creatività e benessere.">
              <span className="lp-line"><span className="lp-in">Yoga,</span></span>
              <span className="lp-line"><span className="lp-in">creatività</span></span>
              <span className="lp-line"><span className="lp-in"><span className="lp-acc">e</span> benessere.</span></span>
            </h1>
            <p className="lp-lead" data-in>Lezioni di yoga a Porcia e Pordenone, laboratori creativi ed esperienze di benessere in Friuli.</p>
            <div data-in><a className="lp-btn lp-magnet" href="#prenota"><span className="lp-btn__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg></span>Prenota la tua prova gratuita</a></div>
          </div>
          <div className="lp-hero__media">
            <div className="lp-media lp-media--video">
              <video src={videoLaura} poster={videoPoster} controls playsInline preload="none" aria-label="Video: Laura si presenta" />
            </div>
            <div className="lp-chip lp-chip--1"><i><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg></i><span><b>Prima lezione</b>gratuita</span></div>
            <div className="lp-chip lp-chip--2"><i><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg></i><span><b>60 minuti</b>a lezione</span></div>
          </div>
        </div>
      </header>

      <div className="lp-marquee" aria-label={tickerWords.join(', ')}>
        <div className="lp-track" aria-hidden="true">
          {[0, 1].map(k => (
            <span key={k} className="lp-track__set">
              {[...tickerWords, ...tickerWords].map((w, i) => <span key={i}>{w}</span>)}
            </span>
          ))}
        </div>
      </div>

      <main>
        <section className="lp-sec" id="per-chi">
          <div className="lp-wrap">
            <div className="lp-head" data-reveal><h2>Fa per te <span className="lp-acc">se...</span></h2></div>
            <div className="lp-forwho">
              {FOR_WHO.map(r => (
                <div key={r.text} className="lp-forwho__item" data-reveal>
                  <img src={r.icon} alt="" width="56" height="56" /><p>{r.text}</p>
                </div>
              ))}
            </div>
            <p className="lp-forwho__note" data-reveal>Puoi iniziare esattamente da dove sei.</p>
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="lezioni">
          <div className="lp-wrap">
            <div className="lp-head" data-reveal><h2>Pratichiamo <span className="lp-acc">insieme.</span></h2></div>
            <div className="lp-offers">
              <article className="lp-offer" data-reveal>
                <img className="lp-offer__img" src={imgGruppo} alt="Lezione di yoga di gruppo in sala" loading="lazy" />
                <div className="lp-offer__body">
                  <h3>Lezioni di gruppo</h3>
                  <p>Corsi di yoga a Porcia, dalle pratiche più dolci a quelle più dinamiche, adatti a ogni livello.</p>
                  <p className="lp-offer__strong">La prima lezione è gratuita.</p>
                  <a className="lp-btn lp-magnet" href="#prenota"><span className="lp-btn__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg></span>Prenota la tua lezione</a>
                </div>
              </article>
              <article className="lp-offer" data-reveal>
                <img className="lp-offer__img" src={imgPrivate} alt="Insegnante che corregge una posizione durante una lezione privata" loading="lazy" />
                <div className="lp-offer__body">
                  <h3>Lezioni private</h3>
                  <p>Pratiche individuali, di coppia o per piccoli gruppi, costruite intorno alle tue esigenze.</p>
                  <p className="lp-offer__strong">In sala o a domicilio.</p>
                  <WaButton text="Ciao Laura, vorrei informazioni sulle lezioni private." label="Contattami" />
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="prenota">
          <div className="lp-wrap">
            <div className="lp-head" data-reveal>
              <h2>Prenota la tua prima lezione <span className="lp-acc">di gruppo gratuita.</span></h2>
              <p className="lp-sub">Scegli la lezione che preferisci. Si apre WhatsApp con il messaggio già scritto: ti basta premere invia.</p>
            </div>
            <SlotPicker />
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="chi">
          <div className="lp-wrap lp-about">
            <img className="lp-portrait" src={imgLaura} alt="Laura Pagnossin seduta sul tappetino in sala" loading="lazy" data-reveal />
            <div className="lp-about__text" data-reveal>
              <h2>Ciao, sono <span className="lp-acc">Laura.</span></h2>
              <p className="lp-role">Insegnante di yoga</p>
              <p>Ho incontrato lo yoga circa dieci anni fa, quasi per caso, e da allora non ho più smesso di praticare.</p>
              <p>Per me lo yoga è un ritorno a casa: uno spazio in cui riconnetterti con te, attraverso il movimento, il respiro e la consapevolezza.</p>
              <p>Oggi condivido questa passione attraverso le mie lezioni ed esperienze dedicate al benessere e alla creatività.</p>
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="voci">
          <div className="lp-wrap lp-reviews">
            <div className="lp-head lp-head--flush" data-reveal>
              <h2>Le parole di chi <span className="lp-acc">pratica con me.</span></h2>
            </div>
            <div><ReviewStack /></div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="eventi">
          <div className="lp-wrap">
            <div className="lp-head lp-head--center" data-reveal>
              <p className="lp-eyebrow">Eventi ed esperienze</p>
              <h2>Esperienze da vivere, <span className="lp-acc">da ricordare.</span></h2>
              <p className="lp-sub">Scopri nuovi modi di prenderti cura di te, sperimentare e condividere.</p>
            </div>
            <div className="lp-lab">
              <div className="lp-pair" data-reveal>
                <img src={imgLabYoga} alt="Tappetino e cuscino da yoga in sala" loading="lazy" />
                <img src={imgLabLaboratorio} alt="Mani che modellano una ciotola di argilla" loading="lazy" />
              </div>
              <div className="lp-lab__text" data-reveal>
                <h2>Yoga <span className="lp-acc">&amp; Lab</span></h2>
                <p className="lp-lab__lead">Esperienze per uscire dalla routine e sperimentare qualcosa di nuovo.</p>
                <p>Un format che nasce dal mio desiderio di unire la passione per lo yoga e la creatività, creando occasioni di incontro e condivisione.</p>
                <ul className="lp-checks">
                  {LAB_POINTS.map(p => (
                    <li key={p.b}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4 10-10" /></svg><span><b>{p.b}</b> {p.t}</span></li>
                  ))}
                </ul>
                <p className="lp-lab__note">Non serve avere esperienza e puoi partecipare anche da sola o da solo: Yoga &amp; Lab è anche un'occasione per conoscere persone con cui condividere interessi e passioni.</p>
                <button type="button" className="lp-btn lp-magnet" aria-haspopup="dialog" onClick={() => calRef.current?.showModal()}>
                  <span className="lp-btn__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg></span>Scopri i prossimi eventi
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="su-misura">
          <div className="lp-wrap">
            <div className="lp-head lp-head--center" data-reveal>
              <p className="lp-eyebrow">Eventi su misura</p>
              <h2>Ogni occasione merita <span className="lp-acc">la sua esperienza.</span></h2>
              <p className="lp-sub">Creo esperienze personalizzate di benessere, creatività e natura in Friuli, in collaborazione con professionisti del territorio.</p>
            </div>
            <div className="lp-offers">
              <article className="lp-offer" data-reveal>
                <div className="lp-pair lp-pair--wide">
                  <img src={imgPrivatiYoga} alt="Gruppo seduto in cerchio sui tappetini" loading="lazy" />
                  <img src={imgPrivatiEvento} alt="Tavola apparecchiata con fiori e candele" loading="lazy" />
                </div>
                <div className="lp-offer__body">
                  <h3>Eventi privati</h3>
                  <p>Un compleanno, un addio al nubilato o un momento speciale da condividere con le persone a cui tieni. Ti aiuto a creare un'esperienza originale, pensata per te.</p>
                </div>
              </article>
              <article className="lp-offer" data-reveal>
                <div className="lp-pair lp-pair--wide">
                  <img src={imgTeamYoga} alt="Pratica di yoga di gruppo in una sala luminosa" loading="lazy" />
                  <img src={imgTeamBuilding} alt="Persone che dipingono insieme attorno a un tavolo" loading="lazy" />
                </div>
                <div className="lp-offer__body">
                  <h3>Team building</h3>
                  <p>Offri al tuo team un momento di benessere e condivisione attraverso workshop di yoga e creatività, per vivere insieme un'esperienza unica.</p>
                  <p>Personalizzo ogni attività in base alle esigenze della tua azienda.</p>
                </div>
              </article>
            </div>

            <h3 className="lp-compose" data-reveal>Componi la tua esperienza.</h3>
            <div className="lp-activities">
              {ACTIVITIES.map(a => (
                <article key={a.title} className="lp-activity" data-reveal>
                  <img src={a.img} alt={a.alt} loading="lazy" />
                  <div><h4>{a.title}</h4><p>{a.text}</p></div>
                </article>
              ))}
            </div>
            <p className="lp-forwho__note" data-reveal>Puoi scegliere anche esperienze senza yoga.</p>

            <div className="lp-organize" data-reveal>
              <div>
                <h3>Creatività, passione e cura dei dettagli.</h3>
                <p>Grazie alla mia esperienza nel project management, mi occupo di ogni aspetto organizzativo, dalla scelta delle attività alla location.</p>
              </div>
              <WaButton text="Ciao Laura, vorrei organizzare un evento su misura." label="Costruiamo il tuo evento" className="lp-btn--light" />
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="gift-card">
          <div className="lp-wrap lp-gift">
            <img src={imgGift} alt="Gift card con nastro e rametto di eucalipto" loading="lazy" data-reveal />
            <div className="lp-gift__text" data-reveal>
              <h2>Regala tempo, <span className="lp-acc">regala un'esperienza.</span></h2>
              <p>Scegli una gift card per regalare lezioni di yoga, workshop ed esperienze di benessere.</p>
              <ul className="lp-creds">
                <li><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M12 7v13M3 11h18M12 7c-2-4-6-3-6-1s3 1 6 1c3 0 6 1 6-1s-4-3-6 1" /></svg>Cartacea o digitale</li>
                <li><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>Validità 12 mesi</li>
              </ul>
              <WaButton text="Ciao Laura, vorrei regalare una gift card." label="Richiedi una gift card" />
            </div>
          </div>
        </section>

        <section className="lp-sec lp-sec--tight" id="faq">
          <div className="lp-wrap lp-faq-grid">
            <div className="lp-head" data-reveal>
              <h2>Domande <span className="lp-acc">frequenti.</span></h2>
              <p className="lp-sub">Se hai un dubbio che qui non trovi, scrivimi su WhatsApp.</p>
            </div>
            <FaqList />
          </div>
        </section>

        <section className="lp-sec lp-sec--tight">
          <div className="lp-wrap">
            <div className="lp-final" data-reveal>
              <h2>Iniziamo <span className="lp-acc">da qui.</span></h2>
              <p className="lp-final__lead">Hai una domanda o vuoi vivere un'esperienza insieme?</p>
              <WaButton text="Ciao Laura, " label="Scrivimi su WhatsApp" className="lp-btn--light" />
              <p className="lp-final__members">Sei già iscritto? <Link to={LESSONS_PATH}>Vai alle lezioni</Link></p>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap">
          <span>© 2026 Laura Pagnossin · Porcia · Pordenone · Friuli Venezia Giulia</span>
          <span>
            <Link to={LESSONS_PATH}>Area lezioni</Link> · <Link to="/accedi">Accedi</Link> · <Link to="/registrati">Registrati</Link> · <Txt>[Privacy policy]</Txt> · <Txt>[Cookie policy]</Txt>
          </span>
        </div>
      </footer>

      <EventsDialog dialogRef={calRef} />
    </div>
  )
}
