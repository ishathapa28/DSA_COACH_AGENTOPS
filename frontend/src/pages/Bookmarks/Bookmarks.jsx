import React, {
  useEffect,
  useMemo,
  useState
} from 'react'

import { Link } from 'react-router-dom'

import {
  Bookmark as BookmarkIcon,
  Trash2,
  ExternalLink,
  Search,
  CheckCircle2,
  FolderOpen,
  Loader2
} from 'lucide-react'

import useAuth from '../../hooks/useAuth'

import { problems } from '../../data/problem'


// ============================================================
// BOOKMARK STORAGE
// ============================================================

function getBookmarkStorageKey(userId) {

  return `dsaCoachBookmarks_${userId}`

}


function loadBookmarks(userId) {

  if (!userId) {
    return []
  }

  try {

    const saved =
      localStorage.getItem(
        getBookmarkStorageKey(userId)
      )

    if (!saved) {
      return []
    }

    const parsed =
      JSON.parse(saved)

    return Array.isArray(parsed)
      ? parsed
      : []

  } catch {

    return []

  }

}


// ============================================================
// COMPONENT
// ============================================================

export default function Bookmark() {

  const {
    user,
    loading: authLoading
  } = useAuth()


  const [bookmarkIds, setBookmarkIds] =
    useState([])


  const [searchQuery, setSearchQuery] =
    useState('')


  const [selectedTopic, setSelectedTopic] =
    useState('All')


  // ==========================================================
  // LOAD USER BOOKMARKS
  // ==========================================================

  useEffect(() => {

    if (authLoading) {
      return
    }


    if (!user?.uid) {

      setBookmarkIds([])

      return

    }


    setBookmarkIds(
      loadBookmarks(
        user.uid
      )
    )

  }, [
    user?.uid,
    authLoading
  ])


  // ==========================================================
  // SAVE USER BOOKMARKS
  // ==========================================================

  useEffect(() => {

    if (
      authLoading ||
      !user?.uid
    ) {
      return
    }


    localStorage.setItem(
      getBookmarkStorageKey(
        user.uid
      ),
      JSON.stringify(
        bookmarkIds
      )
    )

  }, [
    bookmarkIds,
    user?.uid,
    authLoading
  ])


  // ==========================================================
  // BUILD BOOKMARKED PROBLEM LIST
  // ==========================================================

  const bookmarks =
    useMemo(() => {

      return bookmarkIds
        .map(
          (problemId) =>
            problems.find(
              (problem) =>
                String(problem.id) ===
                String(problemId)
            )
        )
        .filter(Boolean)

    }, [
      bookmarkIds
    ])


  // ==========================================================
  // TOPICS
  // ==========================================================

  const topics =
    useMemo(() => {

      const uniqueTopics =
        [
          ...new Set(
            bookmarks
              .map(
                (problem) =>
                  problem.topic
              )
              .filter(Boolean)
          )
        ]

      return [
        'All',
        ...uniqueTopics
      ]

    }, [
      bookmarks
    ])


  // ==========================================================
  // FILTERED BOOKMARKS
  // ==========================================================

  const filteredBookmarks =
    useMemo(() => {

      const query =
        searchQuery
          .trim()
          .toLowerCase()


      return bookmarks.filter(
        (problem) => {

          const title =
            String(
              problem.title || ''
            ).toLowerCase()


          const topic =
            String(
              problem.topic || ''
            ).toLowerCase()


          const pattern =
            String(
              problem.pattern || ''
            ).toLowerCase()


          const matchesSearch =
            !query ||
            title.includes(query) ||
            topic.includes(query) ||
            pattern.includes(query)


          const matchesTopic =
            selectedTopic === 'All' ||
            problem.topic === selectedTopic


          return (
            matchesSearch &&
            matchesTopic
          )

        }
      )

    }, [
      bookmarks,
      searchQuery,
      selectedTopic
    ])


  // ==========================================================
  // REMOVE BOOKMARK
  // ==========================================================

  const handleRemoveBookmark = (
    problemId
  ) => {

    setBookmarkIds(
      (previous) =>
        previous.filter(
          (id) =>
            String(id) !==
            String(problemId)
        )
    )

  }


  // ==========================================================
  // LOADING
  // ==========================================================

  if (authLoading) {

    return (

      <div className="max-w-[1500px] mx-auto pb-12">

        <div className="min-h-[50vh] flex items-center justify-center">

          <div className="flex items-center gap-2 text-sm text-slate-500">

            <Loader2
              size={18}
              className="animate-spin text-blue-600"
            />

            Loading bookmarks...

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

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

        <div>

          <div className="flex items-center gap-2.5">

            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">

              <BookmarkIcon
                size={18}
                className="fill-blue-600"
              />

            </div>


            <h1 className="text-2xl font-bold text-slate-900">

              Bookmarked Problems

            </h1>

          </div>


          <p className="mt-1 text-sm text-slate-500">

            Quickly revisit important challenges,
            review your solutions, and practice saved problems.

          </p>

        </div>


        <div className="text-sm text-slate-500 font-medium">

          Total Saved:{' '}

          <span className="font-bold text-slate-900">

            {bookmarks.length}

          </span>

        </div>

      </div>


      {/* ======================================================
          SEARCH + FILTER
      ====================================================== */}

      {bookmarks.length > 0 && (

        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">

          {/* Search */}

          <div className="relative w-full md:w-96">

            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />


            <input
              type="text"
              placeholder="Search bookmarks by title or topic..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(
                  event.target.value
                )
              }
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />

          </div>


          {/* Topics */}

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">

            {topics.map(
              (topic) => (

                <button
                  key={topic}
                  type="button"
                  onClick={() =>
                    setSelectedTopic(
                      topic
                    )
                  }
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                    selectedTopic === topic
                      ? 'bg-blue-600 text-white shadow-sm font-semibold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >

                  {topic}

                </button>

              )
            )}

          </div>

        </div>

      )}


      {/* ======================================================
          BOOKMARK CARDS
      ====================================================== */}

      {filteredBookmarks.length > 0 ? (

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {filteredBookmarks.map(
            (problem) => {

              const difficulty =
                String(
                  problem.difficulty || ''
                )


              return (

                <div
                  key={problem.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >

                  <div>

                    {/* Top */}

                    <div className="flex items-start justify-between gap-3">

                      <div>

                        <div className="flex items-center gap-2">

                          <h2 className="text-lg font-bold text-slate-900 hover:text-blue-600 transition-colors">

                            <Link
                              to={`/problem/${problem.id}`}
                            >
                              {problem.title}
                            </Link>

                          </h2>


                          <span
                            className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                              difficulty === 'Easy'
                                ? 'bg-emerald-50 text-emerald-700'
                                : difficulty === 'Medium'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                            }`}
                          >

                            {problem.difficulty}

                          </span>

                        </div>


                        <p className="mt-1 text-xs text-slate-500 font-medium">

                          {problem.topic}

                          {problem.pattern && (
                            <>
                              {' · '}
                              {problem.pattern}
                            </>
                          )}

                        </p>

                      </div>


                      {/* Remove */}

                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveBookmark(
                            problem.id
                          )
                        }
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Remove bookmark"
                      >

                        <Trash2 size={16} />

                      </button>

                    </div>


                    {/* Description */}

                    {problem.description && (

                      <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 leading-relaxed">

                        {problem.description}

                      </div>

                    )}

                  </div>


                  {/* Footer */}

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">

                      <CheckCircle2
                        size={14}
                        className="text-slate-300"
                      />

                      <span>

                        Saved problem

                      </span>

                    </div>


                    <Link
                      to={`/problem/${problem.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-semibold transition-colors"
                    >

                      Open Workspace

                      <ExternalLink
                        size={14}
                      />

                    </Link>

                  </div>

                </div>

              )

            }
          )}

        </div>

      ) : (

        /* ====================================================
           EMPTY STATE
        ===================================================== */

        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">

          <div className="w-14 h-14 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto mb-4">

            <FolderOpen size={26} />

          </div>


          <h2 className="text-lg font-bold text-slate-900">

            No bookmarks found

          </h2>


          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">

            {searchQuery ||
            selectedTopic !== 'All'
              ? 'No saved problems matched your current filters.'
              : !user
                ? 'Please log in to save problems to your bookmarks.'
                : 'You have not bookmarked any problems yet. Open a problem and use the bookmark button to save it.'}

          </p>


          <Link
            to="/practice"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
          >

            Explore Problems

          </Link>

        </div>

      )}

    </div>

  )

}