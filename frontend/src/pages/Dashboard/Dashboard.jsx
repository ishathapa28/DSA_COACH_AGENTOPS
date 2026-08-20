import { useEffect, useMemo, useState } from 'react'

import {
  ArrowRight,
  Flame,
  Target,
  Trophy,
  Brain,
  Code2,
  Loader2
} from 'lucide-react'

import { Link } from 'react-router-dom'

import { onAuthStateChanged } from 'firebase/auth'

import { auth } from '../../services/firebase'

import useAuth from '../../hooks/useAuth'

import { getProgress } from '../../services/progressService'

import { problems } from '../../data/problem'

import { roadmap } from '../../data/roadmap'


// ============================================================
// HELPERS
// ============================================================

function getProblemId(value) {

  if (
    value === null ||
    value === undefined
  ) {
    return ''
  }

  return String(value)

}


function getSubmissionStatus(submission) {

  return String(
    submission?.status ||
    submission?.result ||
    ''
  ).toLowerCase()

}


function isAcceptedSubmission(submission) {

  const status =
    getSubmissionStatus(submission)

  return (
    status === 'accepted' ||
    status === 'passed' ||
    status === 'success'
  )

}


function getSubmissionDate(submission) {

  const rawDate =
    submission?.created_at ||
    submission?.createdAt ||
    submission?.submitted_at ||
    submission?.submittedAt ||
    submission?.timestamp ||
    null

  if (!rawDate) {
    return null
  }

  const date =
    new Date(rawDate)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return date

}


function getDateKey(date) {

  if (!date) {
    return null
  }

  const year =
    date.getFullYear()

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, '0')

  const day =
    String(
      date.getDate()
    ).padStart(2, '0')

  return `${year}-${month}-${day}`

}


function getDayDifference(
  firstDate,
  secondDate
) {

  const first =
    new Date(firstDate)

  const second =
    new Date(secondDate)

  first.setHours(
    0,
    0,
    0,
    0
  )

  second.setHours(
    0,
    0,
    0,
    0
  )

  return Math.round(
    (
      second.getTime() -
      first.getTime()
    ) /
      (1000 * 60 * 60 * 24)
  )

}


function calculateCurrentStreak(
  submissions
) {

  const dates = [

    ...new Set(

      submissions

        .map(
          getSubmissionDate
        )

        .filter(Boolean)

        .map(getDateKey)

    )

  ]

    .sort(
      (a, b) =>
        new Date(b) -
        new Date(a)
    )


  if (!dates.length) {
    return 0
  }


  const today =
    new Date()

  const todayKey =
    getDateKey(today)

  const yesterday =
    new Date(today)

  yesterday.setDate(
    today.getDate() - 1
  )

  const yesterdayKey =
    getDateKey(yesterday)


  if (
    dates[0] !== todayKey &&
    dates[0] !== yesterdayKey
  ) {
    return 0
  }


  let streak = 1


  for (
    let index = 1;
    index < dates.length;
    index += 1
  ) {

    const difference =
      getDayDifference(
        new Date(
          dates[index]
        ),
        new Date(
          dates[index - 1]
        )
      )


    if (difference !== 1) {
      break
    }


    streak += 1

  }


  return streak

}


function calculateBestStreak(
  submissions
) {

  const dates = [

    ...new Set(

      submissions

        .map(
          getSubmissionDate
        )

        .filter(Boolean)

        .map(getDateKey)

    )

  ]

    .sort(
      (a, b) =>
        new Date(a) -
        new Date(b)
    )


  if (!dates.length) {
    return 0
  }


  let best = 1

  let current = 1


  for (
    let index = 1;
    index < dates.length;
    index += 1
  ) {

    const difference =
      getDayDifference(
        new Date(
          dates[index - 1]
        ),
        new Date(
          dates[index]
        )
      )


    if (difference === 1) {

      current += 1

      best =
        Math.max(
          best,
          current
        )

    } else {

      current = 1

    }

  }


  return best

}


function getProblemFromSubmission(
  submission
) {

  const submissionProblemId =
    getProblemId(
      submission?.problem_id ||
      submission?.problemId ||
      submission?.id
    )


  return problems.find(
    (problem) =>
      getProblemId(problem.id) ===
      submissionProblemId
  ) || null

}


// ============================================================
// COMPONENT
// ============================================================

function Dashboard() {

  const { user } =
    useAuth()


  // ==========================================================
  // USER
  // ==========================================================

  const [
    userName,
    setUserName
  ] = useState('Isha')


  const [
    greeting,
    setGreeting
  ] = useState('Welcome')


  // ==========================================================
  // PROGRESS
  // ==========================================================

  const [
    submissions,
    setSubmissions
  ] = useState([])


  const [
    isLoading,
    setIsLoading
  ] = useState(true)


  const [
    progressError,
    setProgressError
  ] = useState('')


  // ==========================================================
  // DYNAMIC USER / GREETING
  // ==========================================================

  useEffect(() => {

    const currentHour =
      new Date().getHours()


    if (currentHour < 12) {

      setGreeting(
        'Good morning'
      )

    } else if (currentHour < 17) {

      setGreeting(
        'Good afternoon'
      )

    } else {

      setGreeting(
        'Good evening'
      )

    }


    const unsubscribe =
      onAuthStateChanged(
        auth,
        (currentUser) => {

          if (
            currentUser?.displayName
          ) {

            setUserName(
              currentUser
                .displayName
                .split(' ')[0]
            )

            return

          }


          if (currentUser?.email) {

            const emailPrefix =
              currentUser.email
                .split('@')[0]


            const formattedName =
              emailPrefix
                .toLowerCase()
                .replace(
                  /\b\w/g,
                  (char) =>
                    char.toUpperCase()
                )


            setUserName(
              formattedName
            )

            return

          }


          setUserName(
            'Learner'
          )

        }
      )


    return () =>
      unsubscribe()

  }, [])


  // ==========================================================
  // LOAD REAL PROGRESS
  // ==========================================================

  useEffect(() => {

    let mounted = true


    const loadProgress =
      async () => {

        if (!user?.uid) {

          if (mounted) {

            setSubmissions([])

            setIsLoading(false)

          }

          return

        }


        setIsLoading(true)

        setProgressError('')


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

        } catch (error) {

          console.error(
            'Dashboard progress loading error:',
            error
          )


          if (mounted) {

            setSubmissions([])

            setProgressError(
              error?.message ||
              'Unable to load progress.'
            )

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

  }, [user?.uid])


  // ==========================================================
  // DERIVED STATISTICS
  // ==========================================================

  const dashboardStats =
    useMemo(() => {

      const uniqueProblemIds =
        new Set()


      const solvedProblemIds =
        new Set()


      for (
        const submission
        of submissions
      ) {

        const problemId =
          getProblemId(
            submission?.problem_id ||
            submission?.problemId ||
            submission?.id
          )


        if (!problemId) {
          continue
        }


        uniqueProblemIds.add(
          problemId
        )


        if (
          isAcceptedSubmission(
            submission
          )
        ) {

          solvedProblemIds.add(
            problemId
          )

        }

      }


      const problemsSolved =
        solvedProblemIds.size


      const problemsAttempted =
        uniqueProblemIds.size


      const totalProblems =
        problems.length


      const overallProgress =
        totalProblems > 0
          ? Math.round(
              (
                problemsSolved /
                totalProblems
              ) * 100
            )
          : 0


      const accuracy =
        submissions.length > 0
          ? Math.round(
              (
                submissions.filter(
                  isAcceptedSubmission
                ).length /
                submissions.length
              ) * 100
            )
          : 0


      const currentStreak =
        calculateCurrentStreak(
          submissions
        )


      const bestStreak =
        calculateBestStreak(
          submissions
        )


      const today =
        new Date()


      const weekStart =
        new Date(today)

      weekStart.setDate(
        today.getDate() - 6
      )

      weekStart.setHours(
        0,
        0,
        0,
        0
      )


      const problemsThisWeek =
        new Set(

          submissions

            .map(
              (submission) => ({
                submission,
                date:
                  getSubmissionDate(
                    submission
                  )
              })
            )

            .filter(
              ({ date }) =>
                date &&
                date >= weekStart
            )

            .map(
              ({ submission }) =>
                getProblemId(
                  submission?.problem_id ||
                  submission?.problemId ||
                  submission?.id
                )
            )

            .filter(Boolean)

        ).size


      return {

        problemsSolved,

        problemsAttempted,

        totalProblems,

        overallProgress,

        accuracy,

        currentStreak,

        bestStreak,

        problemsThisWeek

      }

    }, [
      submissions
    ])


  // ==========================================================
  // CURRENT TOPIC
  // ==========================================================

  const currentTopicData =
    useMemo(() => {

      const solvedProblemIds =
        new Set(

          submissions

            .filter(
              isAcceptedSubmission
            )

            .map(
              (submission) =>
                getProblemId(
                  submission?.problem_id ||
                  submission?.problemId ||
                  submission?.id
                )
            )

            .filter(Boolean)

        )


      // --------------------------------------------------------
      // Use the same order as the actual roadmap.
      // Select the first roadmap section that is not complete.
      // --------------------------------------------------------

      for (
        const roadmapSection
        of roadmap
      ) {

        const sectionProblems =
          problems.filter(
            (problem) => {

              const problemTopic =
                String(
                  problem.topic || ''
                ).toLowerCase()


              const sectionTitle =
                String(
                  roadmapSection.title || ''
                ).toLowerCase()


              return (
                problemTopic ===
                sectionTitle
              )

            }
          )


        if (!sectionProblems.length) {
          continue
        }


        const solvedInSection =
          sectionProblems.filter(
            (problem) =>
              solvedProblemIds.has(
                getProblemId(
                  problem.id
                )
              )
          ).length


        const sectionProgress =
          Math.round(
            (
              solvedInSection /
              sectionProblems.length
            ) * 100
          )


        if (
          solvedInSection <
          sectionProblems.length
        ) {

          return {

            title:
              roadmapSection.title,

            description:
              roadmapSection.description,

            progress:
              sectionProgress,

            solved:
              solvedInSection,

            total:
              sectionProblems.length

          }

        }

      }


      // --------------------------------------------------------
      // Fallback if every matching roadmap section is complete.
      // --------------------------------------------------------

      const firstSection =
        roadmap.find(
          (section) =>
            problems.some(
              (problem) =>
                String(
                  problem.topic || ''
                ).toLowerCase() ===
                String(
                  section.title || ''
                ).toLowerCase()
            )
        )


      return {

        title:
          firstSection?.title ||
          'DSA Practice',

        description:
          firstSection?.description ||
          'Keep strengthening your DSA problem-solving patterns.',

        progress:
          dashboardStats.overallProgress,

        solved:
          dashboardStats.problemsSolved,

        total:
          dashboardStats.totalProblems

      }

    }, [
      submissions,
      dashboardStats
    ])


  // ==========================================================
  // STATS
  // ==========================================================

  const stats = [

    {
      label:
        'Problems Solved',

      value:
        dashboardStats.problemsSolved,

      description:
        `+${dashboardStats.problemsThisWeek} this week`,

      icon:
        Trophy

    },

    {
      label:
        'Current Streak',

      value:
        `${dashboardStats.currentStreak} days`,

      description:
        dashboardStats.currentStreak > 0
          ? 'Keep it going'
          : 'Start your streak today',

      icon:
        Flame

    },

    {
      label:
        'Overall Progress',

      value:
        `${dashboardStats.overallProgress}%`,

      description:
        `${dashboardStats.problemsSolved} of ${dashboardStats.totalProblems} problems`,

      icon:
        Target

    },

    {
      label:
        'Accuracy',

      value:
        `${dashboardStats.accuracy}%`,

      description:
        `${submissions.length} total runs`,

      icon:
        Brain

    }

  ]


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="max-w-7xl mx-auto space-y-8">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <section>

        <p className="text-sm font-medium text-blue-600">

          Your learning workspace

        </p>


        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">

          {greeting}, {userName} 👋

        </h1>


        <p className="mt-2 text-slate-500">

          Keep building your problem-solving skills,
          one problem at a time.

        </p>

      </section>


      {/* ======================================================
          STATS
      ====================================================== */}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {stats.map(
          (stat) => {

            const Icon =
              stat.icon


            return (

              <div
                key={stat.label}
                className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 transition-colors"
              >

                <div className="flex items-start justify-between">

                  <div>

                    <p className="text-sm text-slate-500">
                      {stat.label}
                    </p>


                    <div className="mt-2 text-2xl font-bold text-slate-900">

                      {isLoading ? (

                        <Loader2
                          size={20}
                          className="animate-spin text-slate-400 mt-1"
                        />

                      ) : (

                        stat.value

                      )}

                    </div>

                  </div>


                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">

                    <Icon size={19} />

                  </div>

                </div>


                <p className="mt-3 text-xs text-slate-400">

                  {isLoading
                    ? 'Loading progress...'
                    : stat.description}

                </p>

              </div>

            )

          }
        )}

      </section>


      {/* ======================================================
          ERROR MESSAGE
      ====================================================== */}

      {progressError && (

        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-700">

          Progress could not be loaded right now.

        </div>

      )}


      {/* ======================================================
          MAIN LEARNING AREA
      ====================================================== */}

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Continue Learning */}

        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-6">

          <div className="flex items-start justify-between">

            <div>

              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">

                Continue Learning

              </p>


              <h2 className="mt-2 text-xl font-semibold text-slate-900">

                {currentTopicData.title}

              </h2>


              <p className="mt-1 text-sm text-slate-500">

                {currentTopicData.description}

              </p>

            </div>


            <div className="hidden sm:flex w-11 h-11 rounded-xl bg-slate-100 items-center justify-center text-slate-600">

              <Code2 size={20} />

            </div>

          </div>


          {/* Progress */}

          <div className="mt-6">

            <div className="flex items-center justify-between mb-2">

              <span className="text-sm font-medium text-slate-700">

                Topic progress

              </span>


              <span className="text-sm font-semibold text-slate-900">

                {currentTopicData.progress}%

              </span>

            </div>


            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">

              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{
                  width:
                    `${currentTopicData.progress}%`
                }}
              />

            </div>

          </div>


          <div className="mt-6 flex items-center justify-between">

            <p className="text-sm text-slate-500">

              {currentTopicData.solved}
              {' '}of{' '}
              {currentTopicData.total}
              {' '}problems completed

            </p>


            <Link
              to="/practice"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >

              Continue Practice

              <ArrowRight size={16} />

            </Link>

          </div>

        </div>


        {/* AI Coach */}

        <div className="bg-slate-900 text-white rounded-2xl p-6">

          <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">

            <Brain size={21} />

          </div>


          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">

            AI Coach

          </p>


          <h2 className="mt-2 text-xl font-semibold">

            Stuck on a problem?

          </h2>


          <p className="mt-2 text-sm leading-relaxed text-slate-400">

            Get progressive hints, understand your mistakes,
            and learn the reasoning behind a solution.

          </p>


          <Link
            to="/ai-coach"
            className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 transition-colors"
          >

            Open AI Coach

            <ArrowRight size={16} />

          </Link>

        </div>

      </section>


      {/* ======================================================
          TODAY'S CHALLENGE
      ====================================================== */}

      <section>

        <div className="flex items-center justify-between mb-4">

          <div>

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">

              Daily Practice

            </p>


            <h2 className="mt-1 text-xl font-semibold text-slate-900">

              Today's Challenge

            </h2>

          </div>


          <Link
            to="/practice"
            className="text-sm font-medium text-slate-500 hover:text-slate-900"
          >

            View all

          </Link>

        </div>


        <div className="bg-white border border-slate-200 rounded-2xl p-6">

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

            <div className="flex items-start gap-4">

              <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">

                <Code2 size={20} />

              </div>


              <div>

                <div className="flex flex-wrap items-center gap-2">

                  <h3 className="font-semibold text-slate-900">

                    Two Sum

                  </h3>


                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-medium">

                    Easy

                  </span>

                </div>


                <p className="mt-1 text-sm text-slate-500">

                  Arrays · Hash Map

                </p>


                <p className="mt-3 text-sm text-slate-600">

                  Find two numbers in an array that
                  add up to a target value.

                </p>

              </div>

            </div>


            <Link
              to="/problem/two-sum"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >

              Start Problem

              <ArrowRight size={16} />

            </Link>

          </div>

        </div>

      </section>

    </div>

  )

}


export default Dashboard