export type BriefingType = 'premarket' | 'close'
export type Tone = 'positive' | 'negative' | 'neutral' | 'warning'

export interface MarketItem {
  label: string
  value: string
  change: string
  tone: Tone
  series: number[]
}

export interface KeyPoint {
  rank: number
  label: string
  title: string
  detail: string
  impact: string
  tone: Tone
}

export interface EventItem {
  time: string
  title: string
  detail: string
  importance: 'high' | 'medium' | 'low'
}

export interface SectorItem {
  name: string
  move: string
  tone: Tone
  driver: string
}

export interface WatchItem {
  ticker: string
  name: string
  stance: 'watch' | 'constructive' | 'caution'
  thesis: string
  trigger: string
  invalidation: string
}

export interface SourceItem {
  label: string
  publisher: string
  url: string
}

export interface ScenarioItem {
  label: string
  probability: number
  tone: Tone
  condition: string
}

export interface Briefing {
  id: string
  date: string
  type: BriefingType
  edition: string
  status: 'live' | 'demo'
  updatedAt: string
  readMinutes: number
  title: string
  dek: string
  stance: string
  stanceTone: Tone
  scenarios: ScenarioItem[]
  market: MarketItem[]
  keyPoints: KeyPoint[]
  events: EventItem[]
  sectors: SectorItem[]
  watchlist: WatchItem[]
  risks: string[]
  bottomLine: string
  sources: SourceItem[]
}
