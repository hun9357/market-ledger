import { useEffect, useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock3,
  ExternalLink,
  Menu,
  Moon,
  ShieldAlert,
  Sun,
  Target,
  X,
} from 'lucide-react'
import type { Briefing, BriefingType, MarketItem, Tone } from './types'

const toneClass = (tone: Tone) => `tone-${tone}`

function Sparkline({ item }: { item: MarketItem }) {
  const width = 108
  const height = 34
  const min = Math.min(...item.series)
  const max = Math.max(...item.series)
  const spread = max - min || 1
  const points = item.series
    .map((value, index) => {
      const x = (index / Math.max(item.series.length - 1, 1)) * width
      const y = height - ((value - min) / spread) * (height - 6) - 3
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={points} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="section-heading">
      <span>{kicker}</span>
      <h2>{title}</h2>
    </div>
  )
}

function ScenarioStrip({ items }: { items: Briefing['scenarios'] }) {
  return (
    <div className="scenario-panel" aria-label="시장 시나리오">
      <span className="scenario-label">SCENARIO</span>
      <div className="scenario-bar" aria-hidden="true">
        {items.map((item) => (
          <span key={item.label} className={toneClass(item.tone)} style={{ width: `${item.probability}%` }} />
        ))}
      </div>
      <div className="scenario-list">
        {items.map((item) => (
          <div key={item.label} title={item.condition}>
            <span><i className={toneClass(item.tone)} />{item.label}</span>
            <strong>{item.probability}%</strong>
          </div>
        ))}
      </div>
    </div>
  )
}

function MarketTape({ items }: { items: MarketItem[] }) {
  return (
    <div className="market-tape" aria-label="시장 스냅샷">
      {items.map((item) => (
        <article className="market-cell" key={item.label}>
          <div>
            <span className="market-label">{item.label}</span>
            <strong>{item.value}</strong>
            <small className={toneClass(item.tone)}>{item.change}</small>
          </div>
          <Sparkline item={item} />
        </article>
      ))}
    </div>
  )
}

function WatchCard({ item }: { item: Briefing['watchlist'][number] }) {
  const stanceLabel = {
    watch: '관찰',
    constructive: '긍정',
    caution: '주의',
  }[item.stance]

  return (
    <article className="watch-card">
      <div className="watch-card-top">
        <div>
          <strong>{item.ticker}</strong>
          <span>{item.name}</span>
        </div>
        <span className={`stance stance-${item.stance}`}>{stanceLabel}</span>
      </div>
      <p>{item.thesis}</p>
      <dl>
        <div>
          <dt>확인 조건</dt>
          <dd>{item.trigger}</dd>
        </div>
        <div>
          <dt>무효화</dt>
          <dd>{item.invalidation}</dd>
        </div>
      </dl>
    </article>
  )
}

function App() {
  const [briefings, setBriefings] = useState<Briefing[]>([])
  const [selectedType, setSelectedType] = useState<BriefingType>('premarket')
  const [selectedId, setSelectedId] = useState<string>('')
  const [theme, setTheme] = useState(() => localStorage.getItem('market-ledger-theme') ?? 'light')
  const [menuOpen, setMenuOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.edition = selectedType
    localStorage.setItem('market-ledger-theme', theme)
  }, [theme, selectedType])

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${import.meta.env.BASE_URL}data/briefings.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('브리핑 데이터를 불러오지 못했습니다.')
        return response.json() as Promise<Briefing[]>
      })
      .then((data) => {
        const sorted = [...data].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        setBriefings(sorted)
        const first = sorted.find((item) => item.type === 'premarket') ?? sorted[0]
        if (first) {
          setSelectedType(first.type)
          setSelectedId(first.id)
        }
      })
      .catch((reason: Error) => {
        if (reason.name !== 'AbortError') setError(reason.message)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0)
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    return () => window.removeEventListener('scroll', updateProgress)
  }, [])

  const typeBriefings = useMemo(
    () => briefings.filter((item) => item.type === selectedType),
    [briefings, selectedType],
  )

  const active = useMemo(
    () => briefings.find((item) => item.id === selectedId) ?? typeBriefings[0],
    [briefings, selectedId, typeBriefings],
  )

  const switchType = (type: BriefingType) => {
    setSelectedType(type)
    const next = briefings.find((item) => item.type === type)
    if (next) setSelectedId(next.id)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (error) {
    return (
      <main className="state-page">
        <ShieldAlert size={28} />
        <h1>데이터를 열지 못했습니다</h1>
        <p>{error}</p>
      </main>
    )
  }

  if (!active) {
    return <main className="state-page"><span className="loader" />브리핑을 정리하고 있습니다.</main>
  }

  return (
    <>
      <div className="reading-progress" style={{ width: `${progress}%` }} />
      <header className="site-header">
        <div className="header-inner">
          <a href="#top" className="wordmark" aria-label="Market Ledger 홈">
            <span className="wordmark-mark">ML</span>
            <span>Market Ledger</span>
          </a>

          <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="브리핑 구분">
            <button className={selectedType === 'premarket' ? 'is-active' : ''} onClick={() => switchType('premarket')}>
              장전 브리핑
            </button>
            <button className={selectedType === 'close' ? 'is-active' : ''} onClick={() => switchType('close')}>
              장마감 리포트
            </button>
            <a href="#archive" onClick={() => setMenuOpen(false)}>아카이브</a>
          </nav>

          <div className="header-actions">
            <button className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="색상 모드 변경">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="icon-button menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="메뉴 열기" aria-expanded={menuOpen}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero shell">
          <div className="hero-meta">
            <span>{active.edition}</span>
            <span>{active.date}</span>
            <span className="read-time"><Clock3 size={14} /> {active.readMinutes}분</span>
            {active.status === 'demo' && <span className="demo-badge">DEMO</span>}
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <span className={`regime ${toneClass(active.stanceTone)}`}>{active.stance}</span>
              <h1>{active.title}</h1>
              <p>{active.dek}</p>
            </div>
            <ScenarioStrip items={active.scenarios} />
          </div>
        </section>

        <section className="shell tape-wrap">
          <MarketTape items={active.market} />
          <p className="update-note">America/Chicago · {active.updatedAt.slice(11, 16)} CT 업데이트</p>
        </section>

        <div className="shell content-grid">
          <div className="report-column">
            <section className="report-section">
              <SectionHeading kicker="01 / 핵심" title="지금 알아야 할 세 가지" />
              <div className="key-points">
                {active.keyPoints.map((point) => (
                  <article className="key-point" key={point.rank}>
                    <span className="point-rank">0{point.rank}</span>
                    <div>
                      <div className="point-label-row">
                        <span className={toneClass(point.tone)}>{point.label}</span>
                        <span>{point.impact}</span>
                      </div>
                      <h3>{point.title}</h3>
                      <p>{point.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="report-section" id="calendar">
              <SectionHeading kicker="02 / 일정" title="오늘의 타임라인" />
              <div className="timeline">
                {active.events.map((event) => (
                  <article className="timeline-item" key={`${event.time}-${event.title}`}>
                    <time>{event.time}</time>
                    <span className={`importance importance-${event.importance}`} />
                    <div>
                      <h3>{event.title}</h3>
                      <p>{event.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="report-section">
              <SectionHeading kicker="03 / 섹터" title="돈이 움직이는 곳" />
              <div className="sector-list">
                {active.sectors.map((sector) => {
                  const magnitude = Math.min(100, Math.max(8, Math.abs(Number.parseFloat(sector.move)) * 24))
                  return (
                    <article className="sector-row" key={sector.name}>
                      <div className="sector-name">
                        <strong>{sector.name}</strong>
                        <span>{sector.driver}</span>
                      </div>
                      <div className="sector-meter" aria-hidden="true">
                        <span className={toneClass(sector.tone)} style={{ width: `${magnitude}%` }} />
                      </div>
                      <strong className={toneClass(sector.tone)}>{sector.move}</strong>
                    </article>
                  )
                })}
              </div>
            </section>

            <section className="report-section">
              <SectionHeading kicker="04 / 워치리스트" title="종목보다 조건을 본다" />
              <div className="watch-grid">
                {active.watchlist.map((item) => <WatchCard item={item} key={item.ticker} />)}
              </div>
            </section>

            <section className="bottom-line">
              <span>Bottom line</span>
              <p>{active.bottomLine}</p>
            </section>

            <section className="report-section sources-section">
              <SectionHeading kicker="05 / 근거" title="원문과 데이터" />
              <ol>
                {active.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      <span>{source.publisher}</span>
                      {source.label}
                      <ExternalLink size={14} />
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="side-rail">
            <section className="rail-card decision-card">
              <div className="rail-title"><Target size={17} /> 오늘의 판단</div>
              <strong>{active.stance}</strong>
              <p>가격보다 조건이 먼저다. 확인되지 않은 움직임은 추격하지 않는다.</p>
            </section>

            <section className="rail-card">
              <div className="rail-title"><ShieldAlert size={17} /> 틀릴 수 있는 지점</div>
              <ul>
                {active.risks.map((risk) => <li key={risk}>{risk}</li>)}
              </ul>
            </section>

            <section className="rail-card archive-card" id="archive">
              <div className="rail-title"><BookOpen size={17} /> 최근 브리핑</div>
              <div className="archive-list">
                {typeBriefings.map((briefing) => (
                  <button
                    key={briefing.id}
                    className={briefing.id === active.id ? 'is-active' : ''}
                    onClick={() => {
                      setSelectedId(briefing.id)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    <span>{briefing.date}</span>
                    <strong>{briefing.title}</strong>
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>

      <footer>
        <div className="shell footer-inner">
          <div>
            <span className="wordmark-mark">ML</span>
            <p>읽는 시간을 줄이고, 판단 근거는 남깁니다.</p>
          </div>
          <span><CalendarDays size={14} /> America/Chicago</span>
        </div>
      </footer>
    </>
  )
}

export default App
