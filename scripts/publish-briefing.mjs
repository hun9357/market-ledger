#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const inputPath = process.argv[2]
if (!inputPath) {
  console.error('Usage: npm run briefing:publish -- ./path/to/briefing.json')
  process.exit(1)
}

const required = [
  'id', 'date', 'type', 'edition', 'status', 'updatedAt', 'readMinutes',
  'title', 'dek', 'stance', 'stanceTone', 'scenarios', 'market', 'keyPoints',
  'events', 'sectors', 'watchlist', 'risks', 'bottomLine', 'sources',
]

const source = JSON.parse(await readFile(resolve(inputPath), 'utf8'))
for (const key of required) {
  if (!(key in source)) throw new Error(`Missing required field: ${key}`)
}
if (!['premarket', 'close'].includes(source.type)) throw new Error('type must be premarket or close')
if (!Array.isArray(source.sources) || source.sources.length === 0) throw new Error('At least one source is required')
if (!Array.isArray(source.scenarios) || source.scenarios.length !== 3) throw new Error('Exactly three scenarios are required')
const probabilityTotal = source.scenarios.reduce((sum, item) => sum + item.probability, 0)
if (probabilityTotal !== 100) throw new Error('Scenario probabilities must sum to 100')

const outputPath = resolve('public/data/briefings.json')
const current = JSON.parse(await readFile(outputPath, 'utf8'))
const next = [source, ...current.filter((item) => item.id !== source.id)]
  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  .slice(0, 120)

await writeFile(outputPath, `${JSON.stringify(next, null, 2)}\n`)
console.log(`Published ${source.id}; archive now contains ${next.length} briefings.`)
