import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const finishes = [
  { id: 'graphite', name: 'Graphite', code: '01', colour: '#a9b0a6', note: 'A quiet, architectural finish. Brushed aluminium with a deep, satin seal.' },
  { id: 'champagne', name: 'Champagne', code: '02', colour: '#c9a879', note: 'Warm metal, softened by a fine directional grain and a muted glow.' },
  { id: 'moss', name: 'Moss', code: '03', colour: '#a6b77a', note: 'A mineral green with a tactile, low-sheen surface.' },
] as const

type FinishId = (typeof finishes)[number]['id']

const chapters = [
  {
    number: '01',
    overline: 'THE STRUCTURE',
    title: 'A line, held in balance.',
    copy: 'A continuous aluminium arc carries the light. The geometry is deliberate, the footprint is restrained, and every junction has a reason to exist.',
    detail: 'FORM / PRECISION-FORMED ALUMINIUM',
  },
  {
    number: '02',
    overline: 'THE ATMOSPHERE',
    title: 'Warmth without glare.',
    copy: 'A softly diffused optical core gives the object its character. Light settles into a room rather than competing with it.',
    detail: 'LIGHT / 2700K WARM WHITE',
  },
  {
    number: '03',
    overline: 'THE INTERACTION',
    title: 'Control, reduced to touch.',
    copy: 'No visible switches. A considered touch is enough to move from a focused pool of light to a quieter ambient setting.',
    detail: 'TOUCH / THREE-STEP DIMMING',
  },
]

function LampSculpture({ colour, progressRef }: { colour: string; progressRef?: { current: number } }) {
  const assembly = useRef<THREE.Group>(null)
  const outerRing = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    const scroll = progressRef?.current ?? 0
    if (assembly.current) {
      const targetY = state.pointer.x * 0.28 + scroll * Math.PI * 1.45
      const targetX = -state.pointer.y * 0.16 + Math.sin(scroll * Math.PI) * 0.12
      assembly.current.rotation.y = THREE.MathUtils.damp(assembly.current.rotation.y, targetY, 3.2, delta)
      assembly.current.rotation.x = THREE.MathUtils.damp(assembly.current.rotation.x, targetX, 3.2, delta)
      assembly.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.035
    }
    if (outerRing.current) {
      outerRing.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.35 + scroll) * 0.035
    }
  })

  return (
    <>
      <ambientLight intensity={0.72} />
      <directionalLight position={[4, 5, 5]} intensity={2.2} />
      <directionalLight position={[-4, 1, -3]} intensity={1.1} color="#b8c5aa" />
      <pointLight position={[0, 0.7, 2]} intensity={1.3} distance={5} color={colour} />
      <group ref={assembly}>
        <Float speed={1.05} rotationIntensity={0.07} floatIntensity={0.13}>
          <mesh position={[0, -1.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.76, 0.83, 0.18, 96]} />
            <meshPhysicalMaterial color="#20251f" metalness={0.78} roughness={0.24} clearcoat={0.65} />
          </mesh>
          <mesh position={[0, -1.115, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.68, 0.035, 96]} />
            <meshStandardMaterial color={colour} metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.43, 0]} castShadow>
            <cylinderGeometry args={[0.038, 0.055, 1.34, 32]} />
            <meshPhysicalMaterial color="#9ba39a" metalness={0.86} roughness={0.19} clearcoat={1} />
          </mesh>
          <mesh ref={outerRing} position={[0, 0.56, 0]} castShadow>
            <torusGeometry args={[0.82, 0.055, 24, 120]} />
            <meshPhysicalMaterial color={colour} metalness={0.84} roughness={0.17} clearcoat={1} clearcoatRoughness={0.12} />
          </mesh>
          <mesh position={[0, 0.56, -0.012]}>
            <torusGeometry args={[0.735, 0.012, 16, 100]} />
            <meshBasicMaterial color={colour} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.56, 0.02]}>
            <sphereGeometry args={[0.285, 48, 48]} />
            <meshPhysicalMaterial color="#f7edd5" emissive="#e9b978" emissiveIntensity={0.9} roughness={0.16} metalness={0.05} transmission={0.12} thickness={0.4} />
          </mesh>
          <mesh position={[0, 0.56, -0.06]}>
            <torusGeometry args={[0.35, 0.012, 12, 80]} />
            <meshStandardMaterial color="#d8d2c1" metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh position={[0, -1.015, 0]}>
            <torusGeometry args={[0.57, 0.012, 12, 96]} />
            <meshStandardMaterial color={colour} metalness={0.82} roughness={0.24} />
          </mesh>
        </Float>
      </group>
    </>
  )
}

function SculptureCanvas({ colour, progressRef, className }: { colour: string; progressRef?: { current: number }; className: string }) {
  return (
    <Canvas
      className={className}
      camera={{ position: [0, 0.08, 5.65], fov: 36 }}
      dpr={[1, 1.4]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      <LampSculpture colour={colour} progressRef={progressRef} />
    </Canvas>
  )
}

function App() {
  const root = useRef<HTMLDivElement>(null)
  const storyProgress = useRef(0)
  const activeChapterRef = useRef(0)
  const progressBar = useRef<HTMLSpanElement>(null)
  const progressLabel = useRef<HTMLSpanElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [finishId, setFinishId] = useState<FinishId>('graphite')
  const [activeChapter, setActiveChapter] = useState(0)
  const selectedFinish = finishes.find((finish) => finish.id === finishId) ?? finishes[0]

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reducedMotion ? null : new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.88 })
    const tick = (time: number) => lenis?.raf(time * 1000)

    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }

    const context = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        y: 26,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.12,
      })
      gsap.from('.hero-object-label', {
        opacity: 0,
        x: 18,
        duration: 1,
        delay: 0.7,
        ease: 'power2.out',
      })
      gsap.to('.hero-index', {
        y: 34,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.from('.idea-title, .idea-copy', {
        y: 55,
        opacity: 0,
        stagger: 0.16,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.idea', start: 'top 68%' },
      })
      gsap.from('.finish-copy, .finish-controls', {
        y: 42,
        opacity: 0,
        stagger: 0.15,
        duration: 0.85,
        scrollTrigger: { trigger: '.finish-section', start: 'top 72%' },
      })
      gsap.from('.spec-item', {
        y: 35,
        opacity: 0,
        stagger: 0.1,
        duration: 0.7,
        scrollTrigger: { trigger: '.specifications', start: 'top 72%' },
      })

      ScrollTrigger.create({
        trigger: '.story-track',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          storyProgress.current = self.progress
          const nextChapter = Math.min(2, Math.floor(self.progress * 3))
          if (nextChapter !== activeChapterRef.current) {
            activeChapterRef.current = nextChapter
            setActiveChapter(nextChapter)
          }
          if (progressBar.current) progressBar.current.style.width = (self.progress * 100) + '%'
          if (progressLabel.current) progressLabel.current.textContent = String(Math.round(self.progress * 100)).padStart(2, '0') + '%'
        },
      })
    }, root)

    return () => {
      context.revert()
      if (lenis) {
        gsap.ticker.remove(tick)
        lenis.destroy()
      }
    }
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div ref={root} className="site-shell">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Eido home">EIDO<span>®</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#object">THE OBJECT</a>
          <a href="#process">THE PROCESS</a>
          <a href="#details">THE DETAILS</a>
        </nav>
        <a className="topbar-link" href="#contact">A NOTE TO THE STUDIO <ArrowUpRight size={14} /></a>
        <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </header>

      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile navigation">
          <a href="#object" onClick={closeMenu}>The object <span>01</span></a>
          <a href="#process" onClick={closeMenu}>The process <span>02</span></a>
          <a href="#details" onClick={closeMenu}>The details <span>03</span></a>
          <a href="#contact" onClick={closeMenu}>Contact <span>↗</span></a>
        </nav>
      )}

      <main id="top">
        <section className="hero" id="object">
          <div className="hero-grid" />
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-mark" /> INDEPENDENT OBJECT DESIGN <span className="eyebrow-index">SERIES 01 / 2026</span></p>
            <h1>Light,<br /><em>in orbit.</em></h1>
            <p className="hero-description">A sculptural lighting instrument, shaped around the quiet pleasure of being at home.</p>
            <div className="hero-actions">
              <a className="button-primary" href="#process">ENTER THE OBJECT <ArrowDown size={15} /></a>
              <span className="hero-index">01 <i /> 03</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="art-halo art-halo-one" />
            <div className="art-halo art-halo-two" />
            <SculptureCanvas colour={selectedFinish.colour} className="hero-canvas" />
            <div className="hero-object-label"><span>OBJECT Nº 01</span><strong>HALO / TABLE LIGHT</strong><i>DESIGNED TO FEEL DIFFERENT</i></div>
            <div className="hero-coordinate">51°30'26.4"N<br />00°07'39.0"W</div>
          </div>

          <div className="hero-footerline">
            <span>PRECISION-FORMED ALUMINIUM</span>
            <span>2700K / WARM WHITE</span>
            <span>DESIGNED FOR DAILY RITUAL</span>
          </div>
          <a className="scroll-cue" href="#idea"><span>SCROLL TO DISCOVER</span><ArrowDown size={14} /></a>
        </section>

        <section className="idea" id="idea">
          <div className="section-marker"><span>01 / A DIFFERENT KIND OF LIGHT</span><span>EIDO — OBJECTS WITH INTENTION</span></div>
          <div className="idea-layout">
            <h2 className="idea-title">Not another<br />thing in the room.<br /><em>A reason to pause.</em></h2>
            <div className="idea-copy">
              <span className="small-rule" />
              <p>Good light changes how a room feels. The object that holds it should be just as considered.</p>
              <p>HALO is a study in proportion, material and atmosphere. A precise architectural gesture, made softer by the light it carries.</p>
              <a href="#details" className="inline-link">A CLOSER LOOK <ArrowUpRight size={15} /></a>
            </div>
          </div>
          <div className="idea-baseline"><span>DESIGN PRINCIPLE / 001</span><span>LESS OBJECT. MORE PRESENCE.</span></div>
        </section>

        <section className="story-track" id="process">
          <div className="story-sticky">
            <div className="story-grid" />
            <div className="story-topline"><span>02 / THE MAKING OF HALO</span><span>SCROLL-LED FORM STUDY</span></div>
            <div className="story-object">
              <div className="story-object-glow" />
              <SculptureCanvas colour={selectedFinish.colour} progressRef={storyProgress} className="story-canvas" />
              <span className="story-object-caption">HALO / FORM STUDY — 01:1</span>
            </div>
            <div className="story-copy" aria-live="polite">
              <span className="chapter-overline">{chapters[activeChapter].number} / {chapters[activeChapter].overline}</span>
              <h2>{chapters[activeChapter].title}</h2>
              <p>{chapters[activeChapter].copy}</p>
              <span className="chapter-detail">{chapters[activeChapter].detail}</span>
            </div>
            <div className="story-progress">
              <div className="progress-track"><span ref={progressBar} /></div>
              <span ref={progressLabel}>00%</span>
            </div>
            <div className="story-index"><span>FORM</span><span>ATMOSPHERE</span><span>INTUITION</span></div>
          </div>
        </section>

        <section className="finish-section" id="details">
          <div className="finish-visual">
            <div className="finish-visual-grid" />
            <div className="finish-visual-note"><span>HALO / 01</span><span>FINISH STUDY</span></div>
            <SculptureCanvas colour={selectedFinish.colour} className="finish-canvas" />
            <div className="finish-caption"><span>SELECTED FINISH</span><strong>{selectedFinish.name.toUpperCase()}</strong></div>
          </div>
          <div className="finish-copy">
            <div className="section-marker dark-marker"><span>03 / MATERIAL LANGUAGE</span><span>THREE FINISHES</span></div>
            <p className="eyebrow dark-eyebrow">MADE TO BE TOUCHED</p>
            <h2>Material<br />has a <em>mood.</em></h2>
            <p className="finish-description">The same quiet geometry, interpreted through three tactile surfaces. Choose a finish to see the object change.</p>
            <div className="finish-controls" role="group" aria-label="Choose a finish">
              {finishes.map((finish) => (
                <button
                  className={finishId === finish.id ? 'finish-option is-selected' : 'finish-option'}
                  key={finish.id}
                  onClick={() => setFinishId(finish.id)}
                  aria-pressed={finishId === finish.id}
                >
                  <span className="finish-swatch" style={{ backgroundColor: finish.colour }} />
                  <span className="finish-option-text"><small>{finish.code} / FINISH</small><strong>{finish.name}</strong></span>
                  <span className="finish-check">{finishId === finish.id ? '●' : '○'}</span>
                </button>
              ))}
            </div>
            <p className="finish-note" aria-live="polite">{selectedFinish.note}</p>
            <span className="finish-footnote">SURFACE / ANODISED ALUMINIUM · HAND-FINISHED</span>
          </div>
        </section>

        <section className="specifications">
          <div className="spec-heading">
            <div className="section-marker"><span>04 / THE DETAILS</span><span>NOTHING INCIDENTAL</span></div>
            <h2>Thought through.<br /><em>Down to the last line.</em></h2>
          </div>
          <div className="spec-grid">
            <div className="spec-item"><span>01 / MATERIAL</span><strong>Aluminium</strong><p>Precision-formed body with a tactile, anodised finish.</p></div>
            <div className="spec-item"><span>02 / LIGHT SOURCE</span><strong>2700 K</strong><p>Warm, diffused light designed for the softer hours.</p></div>
            <div className="spec-item"><span>03 / INTERFACE</span><strong>Touch control</strong><p>Three considered light levels. No visible switchgear.</p></div>
            <div className="spec-item"><span>04 / DESIGN LIFE</span><strong>Timeless form</strong><p>A restrained silhouette designed to stay relevant.</p></div>
          </div>
          <div className="detail-image-row">
            <div className="detail-image detail-image-large"><span>01 / THE OBJECT IN ITS ELEMENT</span></div>
            <div className="detail-image detail-image-small"><span>02 / LIGHT, WITHOUT THE NOISE</span></div>
          </div>
        </section>

        <section className="closing" id="contact">
          <div className="closing-orbit" />
          <div className="closing-copy">
            <p className="eyebrow"><span className="eyebrow-mark" /> EIDO / OBJECT 01</p>
            <h2>Make room<br />for <em>good light.</em></h2>
            <a href="#object" className="closing-link">RETURN TO THE OBJECT <ArrowRight size={16} /></a>
          </div>
          <div className="closing-side-note">DESIGNED WITH INTENTION<br />MADE TO LIVE WITH</div>
        </section>
      </main>

      <footer className="footer">
        <a className="wordmark" href="#top">EIDO<span>®</span></a>
        <span>AN INDEPENDENT DESIGN STUDY / 2026</span>
        <span>FORM FOLLOWS FEELING <i>●</i></span>
      </footer>
    </div>
  )
}

export default App
