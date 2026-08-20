import React, {
  useEffect,
  useMemo,
  useState
} from 'react'

import { Link } from 'react-router-dom'

import {
  Flame,
  CheckCircle2,
  Target,
  Clock,
  TrendingUp,
  Cpu,
  Layers,
  ArrowUpRight,
  Filter,
  BarChart2,
  Loader2
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

import { problems } from '../../data/problem'

import { getProgress } from '../../services/progressService'


// ============================================================
// HELPERS
// ============================================================

function getCompletionPercentage(
  solved,
  total
) {

  if (!total) {
    return 0
  }

  return Math.round(
    (solved / total) * 100
  )

}


function formatPercentage(value) {

  return Number.isFinite(value)
    ? value.toFixed(1)
    : '0.0'

}


function formatRelativeTime(
  dateValue
) {

  if (!dateValue) {
    return 'N/A'
  }


  const date =
    new Date(dateValue)


  if (Number.isNaN(date.getTime())) {
    return 'N/A'
  }


  const diff =
    Date.now() - date.getTime()


  const seconds =
    Math.floor(diff / 1000)


  const minutes =
    Math.floor(seconds / 60)


  const hours =
    Math.floor(minutes / 60)


  const days =
    Math.floor(hours / 24)


  if (seconds < 60) {
    return 'Just now'
  }


  if (minutes < 60) {
    return `${minutes} min ago`
  }


  if (hours < 24) {
    return `${hours} hour${hours === 1 ? '' : 's'} ago`
  }


  if (days < 7) {
    return `${days} day${days === 1 ? '' : 's'} ago`
  }


  return date.toLocaleDateString()

}


function toDateKey(value) {

  if (!value) {
    return null
  }


  const date =
    new Date(value)


  if (Number.isNaN(date.getTime())) {
    return null
  }


  return date.toLocaleDateString(
    'en-CA'
  )

}


function calculateStreaks(submissions) {

  const uniqueDates =
    [
      ...new Set(
        submissions
          .map(
            (item) =>
              toDateKey(
                item.created_at
              )
          )
          .filter(Boolean)
      )
    ]
      .sort()
      .reverse()


  if (!uniqueDates.length) {

    return {
      currentStreak: 0,
      bestStreak: 0
    }

  }


  const dateObjects =
    uniqueDates.map(
      (date) =>
        new Date(
          `${date}T00:00:00`
        )
    )


  let bestStreak = 1
  let runningStreak = 1


  for (
    let index = 1;
    index < dateObjects.length;
    index++
  ) {

    const difference =
      Math.round(
        (
          dateObjects[index - 1] -
          dateObjects[index]
        ) /
        (
          1000 *
          60 *
          60 *
          24
        )
      )


    if (difference === 1) {

      runningStreak += 1

      bestStreak =
        Math.max(
          bestStreak,
          runningStreak
        )

    } else {

      runningStreak = 1

    }

  }


  const today =
    new Date()

  const todayKey =
    toDateKey(today)


  const yesterday =
    new Date(today)

  yesterday.setDate(
    yesterday.getDate() - 1
  )

  const yesterdayKey =
    toDateKey(yesterday)


  let currentStreak = 0


  if (
    uniqueDates[0] === todayKey ||
    uniqueDates[0] === yesterdayKey
  ) {

    currentStreak = 1

    for (
      let index = 1;
      index < uniqueDates.length;
      index++
    ) {

      const difference =
        Math.round(
          (
            dateObjects[index - 1] -
            dateObjects[index]
          ) /
          (
            1000 *
            60 *
            60 *
            24
          )
        )


      if (difference === 1) {

        currentStreak += 1

      } else {

        break

      }

    }

  }


  return {
    currentStreak,
    bestStreak
  }

}


// ============================================================
// COMPONENT
// ============================================================

export default function Progress() {

  const {
    user,
    loading: authLoading
  } = useAuth()


  const [submissions, setSubmissions] =
    useState([])


  const [isLoading, setIsLoading] =
    useState(true)


  const [error, setError] =
    useState('')


  const [selectedDifficulty, setSelectedDifficulty] =
    useState('All')


  // ==========================================================
  // LOAD USER PROGRESS
  // ==========================================================

  useEffect(() => {

    let mounted = true


    const loadProgress = async () => {

      if (authLoading) {
        return
      }


      if (!user?.uid) {

        if (mounted) {

          setSubmissions([])

          setIsLoading(false)

        }

        return

      }


      setIsLoading(true)
      setError('')


      try {

        const data =
          await getProgress(
            user.uid
          )


        if (!mounted) {
          return
        }


        setSubmissions(
          Array.isArray(
            data?.submissions
          )
            ? data.submissions
            : []
        )

      } catch (err) {

        console.error(
          'Progress loading error:',
          err
        )


        if (mounted) {

          setError(
            err?.message ||
            'Unable to load progress.'
          )

          setSubmissions([])

        }

      } finally {

        if (mounted) {
          setIsLoading(false)
        }

      }

    }


    loadProgress()


    return () => {
      mounted = false
    }

  }, [
    user?.uid,
    authLoading
  ])


  // ==========================================================
  // PROBLEM LOOKUP
  // ==========================================================

  const problemMap =
    useMemo(() => {

      const map = new Map()

      problems.forEach(
        (problem) => {
          map.set(
            String(problem.id),
            problem
          )
        }
      )

      return map

    }, [])


  // ==========================================================
  // CALCULATE STATS
  // ==========================================================

  const progressData =
    useMemo(() => {

      const totalProblems =
        problems.length


      const attemptedProblemIds =
        new Set(
          submissions.map(
            (item) =>
              String(
                item.problem_id
              )
          )
        )


      const solvedProblemIds =
        new Set(
          submissions
            .filter(
              (item) =>
                item.passed === true
            )
            .map(
              (item) =>
                String(
                  item.problem_id
                )
            )
        )


      const problemsAttempted =
        attemptedProblemIds.size


      const problemsSolved =
        solvedProblemIds.size


      const attemptCount =
        submissions.length


      const successfulAttempts =
        submissions.filter(
          (item) =>
            item.passed === true
        ).length


      const accuracy =
        attemptCount
          ? (
              (
                successfulAttempts /
                attemptCount
              ) *
              100
            )
          : 0


      const {
        currentStreak,
        bestStreak
      } =
        calculateStreaks(
          submissions
        )


      // --------------------------------------------------------
      // Difficulty breakdown
      // --------------------------------------------------------

      const difficultyBreakdown = {

        easy: {
          solved: 0,
          total: 0
        },

        medium: {
          solved: 0,
          total: 0
        },

        hard: {
          solved: 0,
          total: 0
        }

      }


      problems.forEach(
        (problem) => {

          const key =
            String(
              problem.difficulty
            ).toLowerCase()


          if (
            difficultyBreakdown[key]
          ) {

            difficultyBreakdown[
              key
            ].total += 1


            if (
              solvedProblemIds.has(
                String(problem.id)
              )
            ) {

              difficultyBreakdown[
                key
              ].solved += 1

            }

          }

        }
      )


      // --------------------------------------------------------
      // Topic mastery
      // --------------------------------------------------------

      const topicMap =
        new Map()


      problems.forEach(
        (problem) => {

          const topic =
            problem.topic ||
            'Other'


          if (
            !topicMap.has(topic)
          ) {

            topicMap.set(
              topic,
              {
                topic,
                solved: 0,
                total: 0
              }
            )

          }


          const item =
            topicMap.get(topic)


          item.total += 1


          if (
            solvedProblemIds.has(
              String(problem.id)
            )
          ) {

            item.solved += 1

          }

        }
      )


      const topicProgress =
        Array.from(
          topicMap.values()
        )
          .map(
            (item) => ({

              ...item,

              percentage:
                item.total
                  ? Math.round(
                      (
                        item.solved /
                        item.total
                      ) *
                      100
                    )
                  : 0

            })
          )
          .sort(
            (a, b) =>
              b.total -
              a.total
          )


      // --------------------------------------------------------
      // Recent attempts
      //
      // One row per problem, using its latest submission.
      // --------------------------------------------------------

      const latestByProblem =
        new Map()


      submissions
        .slice()
        .sort(
          (a, b) =>
            new Date(b.created_at) -
            new Date(a.created_at)
        )
        .forEach(
          (submission) => {

            const problemId =
              String(
                submission.problem_id
              )


            if (
              !latestByProblem.has(
                problemId
              )
            ) {

              latestByProblem.set(
                problemId,
                submission
              )

            }

          }
        )


      const attemptCountByProblem =
        new Map()


      submissions.forEach(
        (submission) => {

          const problemId =
            String(
              submission.problem_id
            )


          attemptCountByProblem.set(
            problemId,
            (
              attemptCountByProblem.get(
                problemId
              ) || 0
            ) + 1
          )

        }
      )


      const recentAttempts =
        Array.from(
          latestByProblem.entries()
        )
          .map(
            ([problemId, latest]) => {

              const problem =
                problemMap.get(
                  problemId
                )


              if (!problem) {
                return null
              }


              return {

                id:
                  problem.id,

                title:
                  problem.title,

                topic:
                  problem.topic,

                difficulty:
                  problem.difficulty,

                status:
                  latest.passed
                    ? 'Accepted'
                    : 'Wrong Answer',

                lastAttempt:
                  formatRelativeTime(
                    latest.created_at
                  ),

                bestRuntime:
                  'N/A',

                bestMemory:
                  'N/A',

                attempts:
                  attemptCountByProblem.get(
                    problemId
                  ) || 0

              }

            }
          )
          .filter(Boolean)
          .slice(0, 10)


      return {

        stats: {

          problemsAttempted,

          problemsSolved,

          attemptCount,

          successfulAttempts,

          accuracy,

          currentStreak,

          bestStreak,

          totalProblems

        },

        difficultyBreakdown,

        topicProgress,

        recentAttempts

      }

    }, [
      submissions,
      problemMap
    ])


  // ==========================================================
  // FILTER RECENT ATTEMPTS
  // ==========================================================

  const filteredAttempts =
    selectedDifficulty === 'All'
      ? progressData.recentAttempts
      : progressData.recentAttempts.filter(
          (item) =>
            item.difficulty ===
            selectedDifficulty
        )


  const {
    stats,
    difficultyBreakdown,
    topicProgress
  } =
    progressData


  // ==========================================================
  // LOADING
  // ==========================================================

  if (
    authLoading ||
    isLoading
  ) {

    return (

      <div className="max-w-[1500px] mx-auto pb-12">

        <div className="flex items-center justify-center min-h-[50vh]">

          <div className="flex items-center gap-2 text-sm text-slate-500">

            <Loader2
              size={18}
              className="animate-spin text-blue-600"
            />

            Loading your progress...

          </div>

        </div>

      </div>

    )

  }


  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (

    <div className="max-w-[1500px] mx-auto pb-12">

      {/* Header */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

        <div>

          <h1 className="text-2xl font-bold text-slate-900">

            Learning Progress

          </h1>


          <p className="mt-1 text-sm text-slate-500">

            Monitor your algorithm mastery, success rates,
            streaks, and performance metrics.

          </p>

        </div>


        <div className="flex items-center gap-3">

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-orange-50 border border-orange-100 text-orange-600 text-sm font-semibold">

            <Flame
              size={18}
              className="fill-orange-500"
            />

            <span>
              {stats.currentStreak} Day Streak
            </span>

          </div>

        </div>

      </div>


      {/* Error */}

      {error && (

        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">

          {error}

        </div>

      )}


      {/* Top Metric Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

        {/* Problems solved */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">

              Problems Solved

            </span>


            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">

              <CheckCircle2 size={18} />

            </div>

          </div>


          <div className="mt-3 flex items-baseline gap-2">

            <span className="text-3xl font-extrabold text-slate-900">

              {stats.problemsSolved}

            </span>


            <span className="text-xs text-slate-400 font-medium">

              / {stats.totalProblems}

            </span>

          </div>


          <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-600 font-medium">

            <TrendingUp size={14} />

            <span>

              {getCompletionPercentage(
                stats.problemsSolved,
                stats.totalProblems
              )}
              % completion rate

            </span>

          </div>

        </div>


        {/* Accuracy */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">

              Accuracy

            </span>


            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">

              <Target size={18} />

            </div>

          </div>


          <div className="mt-3 flex items-baseline gap-2">

            <span className="text-3xl font-extrabold text-slate-900">

              {formatPercentage(
                stats.accuracy
              )}
              %

            </span>

          </div>


          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">

            <span>
              {stats.successfulAttempts} passing
            </span>

            <span>
              {stats.attemptCount} total runs
            </span>

          </div>

        </div>


        {/* Consistency */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">

              Consistency

            </span>


            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">

              <Flame size={18} />

            </div>

          </div>


          <div className="mt-3 flex items-baseline gap-2">

            <span className="text-3xl font-extrabold text-slate-900">

              {stats.currentStreak}

            </span>


            <span className="text-xs text-slate-400 font-medium">

              Active Days

            </span>

          </div>


          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">

            <span>
              Best Streak
            </span>


            <span className="font-semibold text-slate-700">

              {stats.bestStreak} Days

            </span>

          </div>

        </div>


        {/* Total attempts */}

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">

          <div className="flex items-center justify-between">

            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">

              Total Attempts

            </span>


            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">

              <BarChart2 size={18} />

            </div>

          </div>


          <div className="mt-3 flex items-baseline gap-2">

            <span className="text-3xl font-extrabold text-slate-900">

              {stats.attemptCount}

            </span>


            <span className="text-xs text-slate-400 font-medium">

              Submissions

            </span>

          </div>


          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">

            <span>
              Avg Attempts/Problem
            </span>


            <span className="font-semibold text-slate-700">

              {stats.problemsAttempted
                ? (
                    stats.attemptCount /
                    stats.problemsAttempted
                  ).toFixed(1)
                : '0.0'}

            </span>

          </div>

        </div>

      </div>


      {/* Difficulty & Topic */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

        {/* Difficulty */}

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

          <h2 className="text-base font-bold text-slate-900 mb-6">

            Difficulty Breakdown

          </h2>


          <div className="space-y-6">

            {/* Easy */}

            <DifficultyRow
              label="Easy"
              solved={
                difficultyBreakdown.easy.solved
              }
              total={
                difficultyBreakdown.easy.total
              }
              textClass="text-emerald-700"
              bgClass="bg-emerald-500"
            />


            {/* Medium */}

            <DifficultyRow
              label="Medium"
              solved={
                difficultyBreakdown.medium.solved
              }
              total={
                difficultyBreakdown.medium.total
              }
              textClass="text-amber-700"
              bgClass="bg-amber-500"
            />


            {/* Hard */}

            <DifficultyRow
              label="Hard"
              solved={
                difficultyBreakdown.hard.solved
              }
              total={
                difficultyBreakdown.hard.total
              }
              textClass="text-rose-700"
              bgClass="bg-rose-500"
            />

          </div>

        </div>


        {/* Topics */}

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

          <div className="flex items-center justify-between mb-6">

            <h2 className="text-base font-bold text-slate-900">

              Topic-wise Mastery

            </h2>


            <span className="text-xs text-slate-500">

              Based on your submissions

            </span>

          </div>


          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            {topicProgress.map(
              (item) => (

                <div
                  key={item.topic}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50"
                >

                  <div className="flex items-center justify-between text-sm font-medium mb-2">

                    <span className="text-slate-800 flex items-center gap-1.5">

                      <Layers
                        size={15}
                        className="text-blue-600"
                      />

                      {item.topic}

                    </span>


                    <span className="text-xs text-slate-500">

                      {item.solved}/{item.total}

                    </span>

                  </div>


                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">

                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{
                        width:
                          `${item.percentage}%`
                      }}
                    />

                  </div>

                </div>

              )
            )}

          </div>

        </div>

      </div>


      {/* Recent Attempts */}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

          <div>

            <h2 className="text-base font-bold text-slate-900">

              Recent Problem Attempts

            </h2>


            <p className="text-xs text-slate-500 mt-0.5">

              Review your latest submissions and runtime efficiency.

            </p>

          </div>


          <div className="flex items-center gap-2">

            <Filter
              size={15}
              className="text-slate-400"
            />


            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-medium text-slate-600">

              {[
                'All',
                'Easy',
                'Medium',
                'Hard'
              ].map(
                (difficulty) => (

                  <button
                    key={difficulty}
                    type="button"
                    onClick={() =>
                      setSelectedDifficulty(
                        difficulty
                      )
                    }
                    className={`px-3 py-1 rounded-lg transition-all ${
                      selectedDifficulty ===
                      difficulty
                        ? 'bg-white text-slate-900 shadow-sm font-semibold'
                        : 'hover:text-slate-900'
                    }`}
                  >

                    {difficulty}

                  </button>

                )
              )}

            </div>

          </div>

        </div>


        {/* Table */}

        <div className="overflow-x-auto">

          {filteredAttempts.length === 0 ? (

            <div className="py-14 text-center">

              <BarChart2
                size={30}
                className="mx-auto text-slate-300"
              />


              <p className="mt-3 text-sm font-semibold text-slate-700">

                No submissions yet

              </p>


              <p className="mt-1 text-xs text-slate-400">

                Submit a problem from Practice to see
                your progress here.

              </p>

            </div>

          ) : (

            <table className="w-full text-left text-sm">

              <thead>

                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider">

                  <th className="pb-3 pl-2">
                    Problem
                  </th>

                  <th className="pb-3">
                    Topic
                  </th>

                  <th className="pb-3">
                    Status
                  </th>

                  <th className="pb-3">
                    Best Runtime
                  </th>

                  <th className="pb-3">
                    Best Memory
                  </th>

                  <th className="pb-3">
                    Last Attempt
                  </th>

                  <th className="pb-3 pr-2 text-right">
                    Action
                  </th>

                </tr>

              </thead>


              <tbody className="divide-y divide-slate-100 text-slate-600">

                {filteredAttempts.map(
                  (item) => (

                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >

                      <td className="py-4 pl-2 font-medium text-slate-900">

                        <div className="flex items-center gap-2">

                          <span>
                            {item.title}
                          </span>


                          <span
                            className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                              item.difficulty ===
                              'Easy'
                                ? 'bg-emerald-50 text-emerald-700'
                                : item.difficulty ===
                                  'Medium'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                            }`}
                          >

                            {item.difficulty}

                          </span>

                        </div>

                      </td>


                      <td className="py-4 text-slate-500">

                        {item.topic}

                      </td>


                      <td className="py-4">

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${
                            item.status ===
                            'Accepted'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >

                          {item.status}

                        </span>

                      </td>


                      <td className="py-4 font-mono text-xs text-slate-700">

                        <div className="flex items-center gap-1">

                          <Clock
                            size={13}
                            className="text-slate-400"
                          />

                          {item.bestRuntime}

                        </div>

                      </td>


                      <td className="py-4 font-mono text-xs text-slate-700">

                        <div className="flex items-center gap-1">

                          <Cpu
                            size={13}
                            className="text-slate-400"
                          />

                          {item.bestMemory}

                        </div>

                      </td>


                      <td className="py-4 text-xs text-slate-400">

                        {item.lastAttempt}

                      </td>


                      <td className="py-4 pr-2 text-right">

                        <Link
                          to={`/problem/${item.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >

                          Solve Again

                          <ArrowUpRight
                            size={13}
                          />

                        </Link>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          )}

        </div>

      </div>

    </div>

  )

}


// ============================================================
// DIFFICULTY ROW
// ============================================================

function DifficultyRow({
  label,
  solved,
  total,
  textClass,
  bgClass
}) {

  const percentage =
    total
      ? Math.round(
          (
            solved /
            total
          ) *
          100
        )
      : 0


  return (

    <div>

      <div className="flex justify-between text-sm mb-2 font-medium">

        <span className={textClass}>
          {label}
        </span>


        <span className="text-slate-600">

          {solved} / {total}

        </span>

      </div>


      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">

        <div
          className={`h-full ${bgClass} rounded-full`}
          style={{
            width:
              `${percentage}%`
          }}
        />

      </div>

    </div>

  )

}