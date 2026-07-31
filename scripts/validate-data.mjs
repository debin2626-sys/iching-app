#!/usr/bin/env node
// Build-time data validation for daily-lesson corpora.
// Fails the build (exit 1) when a lesson JSON file is missing, empty,
// malformed, or has gaps -- the root cause of the 2026-07-21 P0 outage.

import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.env.ICHING_ROOT || process.cwd()
const DATA_DIR = join(ROOT, 'scripts', 'data')

// Must stay in sync with CYCLES in src/lib/daily-lesson.ts
const EXPECTED = { yijing: 384, daoist: 120 }

// Fields that must be a non-empty string on every record.
const REQUIRED_TEXT = ['slug', 'title', 'wisdom']
// Fields we report on but do not fail the build for.
const OPTIONAL_TEXT = ['subtitle', 'classicText', 'action', 'sourceRef', 'caution']

const errors = []
const warnings = []

function isNonEmptyString(v) {
	return typeof v === 'string' && v.trim().length > 0
}

function checkSchool(school, expectedCount) {
	const file = join(DATA_DIR, school + '-lessons.json')

	if (!existsSync(file)) {
		errors.push(school + ': file not found at ' + file)
		return
	}

	let raw
	try {
		raw = readFileSync(file, 'utf8')
	} catch (e) {
		errors.push(school + ': cannot read file -- ' + e.message)
		return
	}

	if (raw.trim().length === 0) {
		errors.push(school + ': file is empty')
		return
	}

	let data
	try {
		data = JSON.parse(raw)
	} catch (e) {
		errors.push(school + ': invalid JSON -- ' + e.message)
		return
	}

	if (!Array.isArray(data)) {
		errors.push(school + ': expected a JSON array, got ' + typeof data)
		return
	}

	if (data.length === 0) {
		errors.push(school + ': array is EMPTY (this is the 07-21 outage signature)')
		return
	}

	if (data.length !== expectedCount) {
		errors.push(
			school + ': expected exactly ' + expectedCount + ' records, found ' + data.length +
			' -- day-index rotation would break',
		)
	}

	const seenSlugs = new Map()
	const seenDayIndex = new Map()
	const optionalEmpty = {}

	data.forEach((rec, i) => {
		const at = school + '[' + i + ']'

		if (rec === null || typeof rec !== 'object' || Array.isArray(rec)) {
			errors.push(at + ': record is not an object')
			return
		}

		for (const f of REQUIRED_TEXT) {
			if (!isNonEmptyString(rec[f])) {
				errors.push(at + ': missing or empty required field "' + f + '"')
			}
		}

		for (const f of OPTIONAL_TEXT) {
			if (f in rec && !isNonEmptyString(rec[f])) {
				optionalEmpty[f] = (optionalEmpty[f] || 0) + 1
			}
		}

		if (rec.school !== school) {
			errors.push(at + ': school is "' + rec.school + '", expected "' + school + '"')
		}

		if (isNonEmptyString(rec.slug)) {
			if (seenSlugs.has(rec.slug)) {
				errors.push(at + ': duplicate slug "' + rec.slug + '" (first seen at index ' + seenSlugs.get(rec.slug) + ')')
			} else {
				seenSlugs.set(rec.slug, i)
			}
		}

		const d = rec.dayIndex
		if (!Number.isInteger(d)) {
			errors.push(at + ': dayIndex is not an integer (' + JSON.stringify(d) + ')')
		} else if (d < 1 || d > expectedCount) {
			errors.push(at + ': dayIndex ' + d + ' out of range 1..' + expectedCount)
		} else if (seenDayIndex.has(d)) {
			errors.push(at + ': duplicate dayIndex ' + d + ' (first seen at index ' + seenDayIndex.get(d) + ')')
		} else {
			seenDayIndex.set(d, i)
		}
	})

	if (data.length === expectedCount) {
		const missing = []
		for (let d = 1; d <= expectedCount; d++) {
			if (!seenDayIndex.has(d)) missing.push(d)
		}
		if (missing.length > 0) {
			errors.push(
				school + ': dayIndex gaps -- missing ' + missing.length + ' value(s): ' +
				missing.slice(0, 10).join(', ') + (missing.length > 10 ? ' ...' : ''),
			)
		}
	}

	for (const [f, n] of Object.entries(optionalEmpty)) {
		warnings.push(school + ': ' + n + ' record(s) have an empty "' + f + '"')
	}

	if (errors.length === 0) {
		console.log('  ok  ' + school + ': ' + data.length + ' records, slugs and dayIndex complete')
	}
}

console.log('Validating daily-lesson data in ' + DATA_DIR)

for (const [school, count] of Object.entries(EXPECTED)) {
	checkSchool(school, count)
}

for (const w of warnings) {
	console.log('  warn  ' + w)
}

if (errors.length > 0) {
	console.error('')
	console.error('DATA VALIDATION FAILED -- ' + errors.length + ' problem(s):')
	for (const e of errors.slice(0, 30)) {
		console.error('  x  ' + e)
	}
	if (errors.length > 30) {
		console.error('  ... and ' + (errors.length - 30) + ' more')
	}
	console.error('')
	console.error('Build aborted. Fix the data before deploying.')
	process.exit(1)
}

console.log('Data validation passed.')
