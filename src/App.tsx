import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, ArrowRight, Menu, X, Volume2, VolumeX } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const frames = [
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2200&q=90',
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2200&q=90',
  'https://images.unsplash.com/photo-150373차?auto=format&fit=crop&w=2200&q=90',
]

const chapters = [
  { number: '01', title: 'The silhouette', copy: 'Every line has a reason. Every surface, a purpose.', stat: '0.27', unit: 'DRAG COEFFICIENT' },
  { number: '02', title: 'The discipline', copy: 'Nothing added without intent. Nothing removed without consequence.', stat: '620', unit: 'HORSEPOWER' },
  { number: '03', title: 'The response', copy: 'A conversation between instinct, engineering and the road.', stat: '3.1', unit: 'SECONDS · 0–100 KM/H' },
]

function App() {
  const root = useRef<HTMLDivElement>(null)
  const heroImage = useRef<HTMLDivElement>(null)
  const sequenceImage = useRef<HTMLDivElement>(null)
  const sequenceCanvas = useRef<HTMLCanvasElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [muted, setMuted] = useState(true)
  const [progress, setProgress] = useState(0)
  const [activeChapter, setActiveChapter] = useState(0)

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      gsap.from('.hero-kicker, .hero-title, .hero-bottom', {
        y: 28, opacity: 0, duration: 1.15, stagger: 0.12, ease: 'power3.out', delay: 0.15,
      })
      gsap.to(heroImage.current, {
        scale: 1.12, yPercent: 12, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('.hero-title', {
        yPercent: 48, opacity: 0.15, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.from('.intro-line', {
        y: 70, opacity: 0, stagger: 0.1, duration: 1,
        scrollTrigger: { trigger: '.intro', start: 'top 72%' },
      })
      gsap.to(sequenceImage.current, {
        scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: '.sequence', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      gsap.from('.chapter-card', {
        y: 50, opacity: 0, stagger: 0.14, duration: 0.8,
        scrollTrigger: { trigger: '.chapters', start: 'top 72%' },
      })
      gsap.from('.manifesto-copy', {
        y: 70, opacity: 0, duration: 1,
        scrollTrigger: { trigger: '.manifesto', start: 'top 72%' },
      })
      gsap.to('.closing-image', {
        scale: 1.1, ease: 'none',
        scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom bottom', scrub: true },
      })

      ScrollTrigger.create({
        trigger: '.sequence',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: self => {
          setProgress(Math.round(self.progress * 100))
          const index = Math.min(2, Math.floor(self.progress * 3))
          setActiveChapter(index)
          const canvas = sequenceCanvas.current
          const image = canvas?.getContext('2d')
          if (!canvas || !image) return
          const w = canvas.width = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)
          const h = canvas.height = canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 2)
          image.clearRect(0, 0, w, h)
          const source = new Image()
          source.crossOrigin = 'anonymous'
          source.src = frames[index]
          source.onload = () => {
            const scale = Math.max(w / source.width, h / source.height)
            const sw = source.width * scale
            const sh = source.height * scale
            image.drawImage(source, (w - sw) / 2, (h - sh) / 2, sw, sh)
          }
        },
      })
    }, root)

    return () => {
      ctx.revert()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div ref={root} className="site-shell">
      <header className="header">
        <a className="brand" href="#top" aria-label="Forme home">F<span>/</span>RME<span className="brand-dot">.</span></a>
        <div className="header-centre">AN EXPLORATION OF FORM & FUNCTION</div>
        <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label="Toggle menu">
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
          <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
        </button>
      </header>

      {menuOpen && <nav className="menu-panel">
        <a href="#story" onClick={closeMenu}>The story <span>01</span></a>
        <a href="#engineering" onClick={closeMenu}>Engineering <span>02</span></a>
        <a href="#details" onClick={closeMenu}>Details <span>03</span></a>
      </nav>}

      <main id="top">
        <section className="hero">
          <div className="hero-image" ref={heroImage} />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow hero-kicker"><span className="eyebrow-line" /> A STUDY IN MOTION <span>NO. 001 / 2026</span></p>
            <h1 className="hero-title">DESIGNED<br /><em>TO</em> MOVE.</h1>
            <div className="hero-bottom">
              <p>Where engineering meets<br />the art of restraint.</p>
              <a href="#story" className="round-link"><ArrowDown size={19} /><span className="sr-only">Scroll to discover</span></a>
              <span className="vertical-note">SCROLL TO EXPLORE — 001</span>
            </div>
          </div>
          <div className="hero-index">01 <i /> 04</div>
        </section>

        <section className="intro section-pad" id="story">
          <div className="section-label"><span>01 / THE PHILOSOPHY</span><span>FORM FOLLOWS FEELING</span></div>
          <div className="intro-statement">
            <p className="intro-line">Not made to be</p>
            <p className="intro-line muted-line">looked at.</p>
            <p className="intro-line">Made to be <em>felt.</em></p>
          </div>
          <div className="intro-foot">
            <span>DESIGN IS NOT A FINISHING TOUCH.</span>
            <p>It is the first decision. From the shape of a surface to the rhythm of a drive, every detail begins with a singular question: how should it feel?</p>
          </div>
        </section>

        <section className="sequence" id="engineering">
          <div className="sequence-sticky">
            <div className="sequence-background" ref={sequenceImage}>
              <canvas ref={sequenceCanvas} aria-label="Automotive visual sequence" />
            </div>
            <div className="sequence-overlay" />
            <div className="sequence-top"><span>02 / ENGINEERED WITH INTENT</span><span>SCROLL-DRIVEN STUDY</span></div>
            <div className="sequence-caption">
              <span className="sequence-number">{chapters[activeChapter].number} / 03</span>
              <h2>{chapters[activeChapter].title}</h2>
              <p>{chapters[activeChapter].copy}</p>
              <div className="sequence-stat"><strong>{chapters[activeChapter].stat}</strong><span>{chapters[activeChapter].unit}</span></div>
            </div>
            <div className="sequence-progress"><span style={{ width: progress + '%' }} /></div>
            <div className="sequence-progress-label">{String(progress).padStart(2, '0')}%</div>
          </div>
        </section>

        <section className="chapters section-pad" id="details">
          <div className="section-label"><span>03 / THE DETAILS</span><span>NOTHING IS INCIDENTAL</span></div>
          <div className="chapters-heading">
            <h2>Precision is<br /><em>a feeling.</em></h2>
            <p>Performance is measured in numbers. Character is found in the decisions between them.</p>
          </div>
          <div className="chapter-grid">
            <article className="chapter-card">
              <span className="card-index">01 — AERODYNAMICS</span>
              <div className="detail-image detail-one" />
              <h3>Air, shaped.</h3>
              <p>Every contour negotiates with the invisible. The result is a form that moves through resistance, not against it.</p>
              <span className="card-arrow"><ArrowUpRight size={18} /></span>
            </article>
            <article className="chapter-card">
              <span className="card-index">02 — MATERIALITY</span>
              <div className="detail-image detail-two" />
              <h3>Less, considered.</h3>
              <p>Material is never decoration. It is weight, touch, response and the quiet confidence of knowing when to stop.</p>
              <span className="card-arrow"><ArrowUpRight size={18} /></span>
            </article>
            <article className="chapter-card">
              <span className="card-index">03 — PERFORMANCE</span>
              <div className="detail-image detail-three" />
              <h3>Power, composed.</h3>
              <p>Capability without theatre. The most meaningful performance is the kind you feel before you see.</p>
              <span className="card-arrow"><ArrowUpRight size={18} /></span>
            </article>
          </div>
        </section>

        <section className="manifesto section-pad">
          <div className="manifesto-meta"><span>04 / THE PRINCIPLE</span><span>FORME JOURNAL — VOL. 01</span></div>
          <div className="manifesto-copy">
            <p className="manifesto-overline">A DIFFERENT KIND OF PRESENCE</p>
            <h2>Power does not<br />need to <em>announce</em><br />itself.</h2>
            <p className="manifesto-note">The strongest statement is often the one that leaves room for silence.</p>
          </div>
          <div className="manifesto-mark">F<span>/</span></div>
        </section>

        <section className="closing">
          <div className="closing-image" />
          <div className="closing-overlay" />
          <div className="closing-content">
            <span className="eyebrow"><span className="eyebrow-line" /> THE JOURNEY CONTINUES</span>
            <h2>Stay in<br /><em>motion.</em></h2>
            <a href="#top" className="text-link">BACK TO THE BEGINNING <ArrowUpRight size={16} /></a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#top">F<span>/</span>RME<span className="brand-dot">.</span></a>
        <span>AN INDEPENDENT DIGITAL STUDY · 2026</span>
        <span>DESIGNED TO MOVE <span className="footer-dot">●</span></span>
      </footer>
    </div>
  )
}

export default App