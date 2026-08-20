import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'


// ============================================================
// PATHS
// ============================================================

const root = process.cwd()

const sourceProblemFile =
  path.join(
    root,
    'frontend',
    'src',
    'data',
    'problem.backup.js'
  )

const generatedCatalogFile =
  path.join(
    root,
    'backend',
    'generated',
    'problems.json'
  )

const outputFile =
  path.join(
    root,
    'frontend',
    'src',
    'data',
    'problem.js'
  )


// ============================================================
// NORMALIZATION
// ============================================================

function normalizeValue(value) {

  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[-_]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}


function normalizeId(value) {

  return normalizeValue(value)
}


// ============================================================
// DIFFICULTY
// ============================================================

function formatDifficulty(value) {

  const normalized =
    normalizeValue(value)

  if (normalized === 'easy') {
    return 'Easy'
  }

  if (normalized === 'medium') {
    return 'Medium'
  }

  if (normalized === 'hard') {
    return 'Hard'
  }

  return value || ''
}


// ============================================================
// TEXT CLEANING
// ============================================================

function cleanText(value) {

  if (!value) {
    return ''
  }

  return String(value)
    .replace(/\n---\s*$/g, '')
    .trim()
}


// ============================================================
// LOAD EXISTING FRONTEND DATA
// ============================================================

async function loadExistingProblems() {

  const moduleUrl =
    pathToFileURL(
      sourceProblemFile
    ).href

  const module =
    await import(
      `${moduleUrl}?t=${Date.now()}`
    )

  if (!Array.isArray(module.problems)) {

    throw new Error(
      'problem.backup.js does not export problems.'
    )
  }

  return module.problems
}


// ============================================================
// LOAD GENERATED DATA
// ============================================================

function loadGeneratedProblems() {

  if (!fs.existsSync(generatedCatalogFile)) {

    throw new Error(
      'backend/generated/problems.json was not found.'
    )
  }

  const data =
    JSON.parse(
      fs.readFileSync(
        generatedCatalogFile,
        'utf8'
      )
    )

  if (!Array.isArray(data)) {

    throw new Error(
      'Generated problem catalog is invalid.'
    )
  }

  return data
}


// ============================================================
// FIND EXISTING PROBLEM
// ============================================================

function findExistingProblem(
  generated,
  existingProblems,
  usedIndexes
) {

  const generatedId =
    normalizeId(generated.id)

  const generatedTitle =
    normalizeValue(generated.title)


  // ----------------------------------------------------------
  // 1. Match by normalized ID
  // ----------------------------------------------------------

  for (
    let index = 0;
    index < existingProblems.length;
    index++
  ) {

    if (usedIndexes.has(index)) {
      continue
    }

    const existing =
      existingProblems[index]

    if (
      normalizeId(existing.id) ===
      generatedId
    ) {

      return {
        index,
        problem: existing
      }
    }
  }


  // ----------------------------------------------------------
  // 2. Match by normalized title
  // ----------------------------------------------------------

  for (
    let index = 0;
    index < existingProblems.length;
    index++
  ) {

    if (usedIndexes.has(index)) {
      continue
    }

    const existing =
      existingProblems[index]

    if (
      generatedTitle &&
      normalizeValue(existing.title) ===
      generatedTitle
    ) {

      return {
        index,
        problem: existing
      }
    }
  }


  return null
}


// ============================================================
// MERGE
// ============================================================

function mergeProblem(
  existing,
  generated
) {

  const merged = {
    ...existing
  }


  // ----------------------------------------------------------
  // Preserve frontend identity
  // ----------------------------------------------------------

  merged.id =
    existing.id || generated.id

  merged.title =
    existing.title || generated.title

  merged.difficulty =
    existing.difficulty ||
    formatDifficulty(
      generated.difficulty
    )

  merged.topic =
    existing.topic ||
    generated.topic ||
    ''

  merged.pattern =
    existing.pattern ||
    generated.pattern ||
    ''


  // ----------------------------------------------------------
  // Preserve existing problem statement if present.
  // Otherwise use generated content.
  // ----------------------------------------------------------

  if (
    !merged.description &&
    generated.description
  ) {

    merged.description =
      cleanText(
        generated.description
      )
  }


  // ----------------------------------------------------------
  // Generated content
  // ----------------------------------------------------------

  merged.keyIdea =
    cleanText(
      generated.keyIdea
    )

  merged.bruteForce =
    cleanText(
      generated.bruteForce
    )

  merged.optimizedApproach =
    cleanText(
      generated.optimizedApproach
    )

  merged.commonMistakes =
    cleanText(
      generated.commonMistakes
    )

  merged.edgeCases =
    cleanText(
      generated.edgeCases
    )

  merged.interviewExplanation =
    cleanText(
      generated.interviewExplanation
    )

  merged.complexity =
    generated.complexity || {
      time: '',
      space: ''
    }

  merged.retrievalKeywords =
    Array.isArray(
      generated.retrievalKeywords
    )
      ? generated.retrievalKeywords.filter(Boolean)
      : []


  // ----------------------------------------------------------
  // HINTS
  //
  // Preserve existing hints and add generated hints.
  // ----------------------------------------------------------

  const hints = [
    ...(Array.isArray(existing.hints)
      ? existing.hints
      : []),

    ...(Array.isArray(generated.hints)
      ? generated.hints
      : [])
  ]

  const uniqueHints = []
  const seenHints = new Set()

  for (const hint of hints) {

    const cleaned =
      cleanText(hint)

    if (!cleaned) {
      continue
    }

    const key =
      cleaned.toLowerCase()

    if (seenHints.has(key)) {
      continue
    }

    seenHints.add(key)
    uniqueHints.push(cleaned)
  }

  merged.hints = uniqueHints


  // ----------------------------------------------------------
  // EXAMPLES
  // ----------------------------------------------------------

  if (
    !Array.isArray(merged.examples) ||
    merged.examples.length === 0
  ) {

    merged.examples =
      Array.isArray(generated.examples)
        ? generated.examples
        : []
  }


  // ----------------------------------------------------------
  // TEST CASES
  //
  // NEVER destroy existing executable tests.
  // ----------------------------------------------------------

  if (
    !Array.isArray(merged.testCases) ||
    merged.testCases.length === 0
  ) {

    merged.testCases =
      Array.isArray(generated.testCases)
        ? generated.testCases
        : []
  }


  // ----------------------------------------------------------
  // STARTER CODE
  //
  // Preserve the current working Monaco starter code.
  // ----------------------------------------------------------

  const existingStarter =
    existing.starterCode || {}

  const generatedStarter =
    generated.starterCode || {}

  merged.starterCode = {

    java:
      existingStarter.java ||
      generatedStarter.java ||
      '',

    javascript:
      existingStarter.javascript ||
      generatedStarter.javascript ||
      '',

    python:
      existingStarter.python ||
      generatedStarter.python ||
      ''
  }


  // ----------------------------------------------------------
  // SOLVED
  // ----------------------------------------------------------

  if (
    typeof existing.solved === 'boolean'
  ) {

    merged.solved =
      existing.solved

  } else {

    merged.solved = false
  }


  // ----------------------------------------------------------
  // EXTRA GENERATED METADATA
  // ----------------------------------------------------------

  if (generated.sourceFile) {

    merged.sourceFile =
      generated.sourceFile
  }


  return merged
}


// ============================================================
// MAIN
// ============================================================

async function main() {

  console.log(
    '\n============================================'
  )

  console.log(
    'SAFE PROBLEM DATA MERGE'
  )

  console.log(
    '============================================\n'
  )


  const existingProblems =
    await loadExistingProblems()

  const generatedProblems =
    loadGeneratedProblems()


  console.log(
    `Existing frontend problems: ${existingProblems.length}`
  )

  console.log(
    `Generated Markdown problems: ${generatedProblems.length}`
  )


  const mergedProblems = []

  const usedIndexes = new Set()

  let matched = 0
  let added = 0


  // ----------------------------------------------------------
  // Merge every generated problem.
  // ----------------------------------------------------------

  for (const generated of generatedProblems) {

    const match =
      findExistingProblem(
        generated,
        existingProblems,
        usedIndexes
      )

    if (match) {

      matched++

      usedIndexes.add(
        match.index
      )

      mergedProblems.push(
        mergeProblem(
          match.problem,
          generated
        )
      )

    } else {

      added++

      mergedProblems.push(
        mergeProblem(
          {
            id: generated.id,
            title: generated.title,
            difficulty:
              formatDifficulty(
                generated.difficulty
              ),
            topic: generated.topic || '',
            pattern: generated.pattern || '',
            description: '',
            examples: [],
            constraints: [],
            hints: [],
            testCases: [],
            starterCode: {},
            solved: false
          },
          generated
        )
      )
    }
  }


  // ----------------------------------------------------------
  // Preserve existing frontend-only problems.
  // ----------------------------------------------------------

  let preserved = 0

  for (
    let index = 0;
    index < existingProblems.length;
    index++
  ) {

    if (usedIndexes.has(index)) {
      continue
    }

    preserved++

    mergedProblems.push(
      existingProblems[index]
    )
  }


  // ----------------------------------------------------------
  // Write clean problem.js
  // ----------------------------------------------------------

  const output =
    `export const problems = ${JSON.stringify(
      mergedProblems,
      null,
      2
    )}\n`

  fs.writeFileSync(
    outputFile,
    output,
    'utf8'
  )


  console.log(
    '\n============================================'
  )

  console.log(
    'MERGE COMPLETE'
  )

  console.log(
    '============================================'
  )

  console.log(
    `Matched existing problems: ${matched}`
  )

  console.log(
    `Added Markdown problems: ${added}`
  )

  console.log(
    `Preserved frontend-only problems: ${preserved}`
  )

  console.log(
    `Final problems: ${mergedProblems.length}`
  )

  console.log(
    `\nUpdated:`
  )

  console.log(
    outputFile
  )

  console.log(
    '\nOriginal backup remains:'
  )

  console.log(
    sourceProblemFile
  )
}


main().catch(
  error => {

    console.error(
      '\nMERGE FAILED'
    )

    console.error(
      error
    )

    process.exit(1)
  }
)