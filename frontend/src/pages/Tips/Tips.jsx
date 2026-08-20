import React, { useState } from 'react'

import {
  Lightbulb,
  Search,
  Zap,
  Gauge,
  Bug,
  Users,
  RotateCcw,
  GitMerge,
  AlertOctagon,
  ChevronRight,
  BookOpen,
  Sparkles
} from 'lucide-react'

import { tips as TIPS_DATABASE } from '../../data/tips'


// ============================================================
// CATEGORIES
// ============================================================

const CATEGORIES = [
  {
    name: 'All',
    icon: Sparkles
  },
  {
    name: 'Problem Solving',
    icon: Zap
  },
  {
    name: 'Complexity',
    icon: Gauge
  },
  {
    name: 'Debugging',
    icon: Bug
  },
  {
    name: 'Interview',
    icon: Users
  },
  {
    name: 'Revision',
    icon: RotateCcw
  },
  {
    name: 'Patterns',
    icon: GitMerge
  },
  {
    name: 'Common Mistakes',
    icon: AlertOctagon
  },
  {
    name: 'Dynamic Programming',
    icon: Zap
  },
  {
    name: 'Graphs',
    icon: GitMerge
  }
]


// ============================================================
// TIP CARD
// ============================================================

function TipCard({ tip }) {

  const [expanded, setExpanded] =
    useState(false)

  return (
    <div className="self-start bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200">

      <div>

        <div className="flex items-center justify-between gap-3 mb-3">

          <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-semibold">
            {tip.category}
          </span>

          <span className="text-xs text-slate-400 font-medium">
            {tip.readTime}
          </span>

        </div>

        <h3 className="text-lg font-bold text-slate-900 leading-snug mb-2">
          {tip.title}
        </h3>

        <p className="text-sm text-slate-600 leading-relaxed">
          {tip.description}
        </p>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">

            <div>

              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Actionable Takeaways
              </h4>

              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">

                {Array.isArray(tip.actionPoints) &&
                  tip.actionPoints.map(
                    (point, index) => (
                      <li key={index}>
                        {point}
                      </li>
                    )
                  )}

              </ul>

            </div>

            {Array.isArray(tip.relatedPatterns) &&
              tip.relatedPatterns.length > 0 && (

                <div>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Related Patterns
                  </h4>

                  <div className="flex flex-wrap gap-2">

                    {tip.relatedPatterns.map(
                      (pattern) => (
                        <span
                          key={pattern}
                          className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-[10px] font-medium text-slate-600"
                        >
                          {pattern}
                        </span>
                      )
                    )}

                  </div>

                </div>

              )}

          </div>
        )}

      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">

        <button
          type="button"
          onClick={() =>
            setExpanded(
              (previous) => !previous
            )
          }
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
        >

          <span>
            {expanded
              ? 'Show Less'
              : 'View Action Points'}
          </span>

          <ChevronRight
            size={14}
            className={`transition-transform ${
              expanded
                ? 'rotate-90'
                : ''
            }`}
          />

        </button>

        <span className="text-[11px] font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded-md">
          {tip.difficulty}
        </span>

      </div>

    </div>
  )
}


// ============================================================
// TIPS PAGE
// ============================================================

export default function Tips() {

  const [searchQuery, setSearchQuery] =
    useState('')

  const [selectedCategory, setSelectedCategory] =
    useState('All')


  // ==========================================================
  // FILTER TIPS
  // ==========================================================

  const filteredTips =
    TIPS_DATABASE.filter(
      (tip) => {

        const query =
          searchQuery
            .trim()
            .toLowerCase()


        const searchableText = [

          tip.title,

          tip.category,

          tip.difficulty,

          tip.description,

          ...(Array.isArray(
            tip.actionPoints
          )
            ? tip.actionPoints
            : []),

          ...(Array.isArray(
            tip.relatedPatterns
          )
            ? tip.relatedPatterns
            : [])

        ]
          .join(' ')
          .toLowerCase()


        const matchesSearch =
          !query ||
          searchableText.includes(query)


        const matchesCategory =
          selectedCategory === 'All' ||
          tip.category === selectedCategory


        return (
          matchesSearch &&
          matchesCategory
        )

      }
    )


  return (

    <div className="max-w-[1500px] mx-auto pb-12">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

        <div>

          <div className="flex items-center gap-2.5">

            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">

              <Lightbulb
                size={20}
                className="fill-blue-600/20"
              />

            </div>


            <h1 className="text-2xl font-bold text-slate-900">

              DSA & Interview Tips

            </h1>

          </div>


          <p className="mt-1 text-sm text-slate-500">

            Curated strategies, mental models, complexity rules,
            and communication techniques for technical coding rounds.

          </p>

        </div>


        <div className="text-sm text-slate-500 font-medium">

          Showing{' '}

          <span className="font-bold text-slate-900">

            {filteredTips.length}

          </span>{' '}

          tips

        </div>

      </div>


      {/* ======================================================
          SEARCH + FILTERS
      ====================================================== */}

      <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">

        {/* Search */}

        <div className="relative w-full md:w-96">

          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />


          <input
            type="text"
            placeholder="Search strategies, patterns, mistakes..."
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(
                event.target.value
              )
            }
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />

        </div>


        {/* Category pills */}

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">

          {CATEGORIES.map(
            (category) => {

              const Icon =
                category.icon


              const active =
                selectedCategory ===
                category.name


              return (

                <button
                  key={category.name}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(
                      category.name
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm font-semibold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >

                  <Icon size={14} />

                  <span>
                    {category.name}
                  </span>

                </button>

              )

            }
          )}

        </div>

      </div>


      {/* ======================================================
          TIPS GRID
      ====================================================== */}

      {filteredTips.length > 0 ? (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">

          {filteredTips.map(
            (tip) => (

              <TipCard
                key={tip.id}
                tip={tip}
              />

            )
          )}

        </div>

      ) : (

        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">

          <BookOpen
            size={32}
            className="text-slate-400 mx-auto mb-3"
          />


          <h3 className="text-lg font-bold text-slate-900">

            No tips found

          </h3>


          <p className="text-sm text-slate-500 mt-1">

            Try adjusting your search terms
            or picking another category.

          </p>

        </div>

      )}

    </div>

  )
}