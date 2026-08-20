import { useEffect, useMemo, useRef, useState } from 'react'

import {
  Bot,
  Brain,
  Check,
  ChevronDown,
  Code2,
  Lightbulb,
  MessageCircle,
  RefreshCcw,
  Send,
  Sparkles,
  Target,
  X,
  Search,
  FileCode2,
  Paperclip
} from 'lucide-react'

import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'

import { useLocation } from 'react-router-dom'

import { getCoachResponse } from '../../services/aiCoachService'


// ============================================================
// FILE ATTACHMENT CONFIGURATION
// ============================================================

const ALLOWED_EXTENSIONS = [
  'txt',
  'py',
  'java',
  'cpp',
  'c',
  'h',
  'hpp',
  'js',
  'jsx',
  'ts',
  'tsx',
  'html',
  'css',
  'sql',
  'php',
  'go',
  'rs',
  'kt',
  'json',
  'xml',
  'md'
]

const ACCEPTED_FILE_TYPES =
  ALLOWED_EXTENSIONS
    .map(
      (extension) =>
        `.${extension}`
    )
    .join(',')

const MAX_FILE_SIZE =
  1024 * 1024


// ============================================================
// COACHING MODES
// ============================================================

const coachingModes = [
  {
    id: 'hint',
    label: 'Give me a hint',
    description: 'Get guidance without seeing the solution.',
    icon: Lightbulb
  },
  {
    id: 'explain',
    label: 'Explain approach',
    description: 'Understand the problem-solving strategy.',
    icon: Brain
  },
  {
    id: 'analyze',
    label: 'Analyze mistake',
    description: 'Find where your reasoning went wrong.',
    icon: Search
  },
  {
    id: 'review',
    label: 'Review my code',
    description: 'Get feedback on your current solution.',
    icon: Code2
  },
  {
    id: 'roadmap',
    label: 'Roadmap Guidance',
    description: 'Decide what to learn next in your DSA journey.',
    icon: Target
  }
]


// ============================================================
// QUICK PROMPTS
// ============================================================

const quickPrompts = [
  'Give me a hint',
  'Explain the approach',
  'What should I think about first?',
  'What is the time complexity?'
]


// ============================================================
// HELPER FUNCTIONS
// ============================================================

function createThreadId() {

  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID()
  }

  return (
    `thread-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`
  )

}


function formatFileSize(bytes) {

  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`

}


function getFileExtension(fileName) {

  if (
    !fileName ||
    !fileName.includes('.')
  ) {
    return ''
  }

  return fileName
    .split('.')
    .pop()
    .toLowerCase()

}


function getResponseText(response) {

  if (
    response === null ||
    response === undefined
  ) {
    return 'I could not generate a response. Please try again.'
  }

  if (
    typeof response === 'string'
  ) {
    return response
  }

  if (
    typeof response === 'object'
  ) {
    return (
      response.answer ||
      response.response ||
      response.content ||
      response.message ||
      'I could not generate a response. Please try again.'
    )
  }

  return String(response)

}


// ============================================================
// MARKDOWN MESSAGE RENDERER
// ============================================================

function renderMessageContent(content) {

  if (
    content === null ||
    content === undefined
  ) {
    return null
  }


  if (
    typeof content !== 'string'
  ) {

    if (
      typeof content === 'object'
    ) {

      content =
        content.answer ||
        content.response ||
        content.content ||
        JSON.stringify(
          content,
          null,
          2
        )

    } else {

      content =
        String(content)

    }

  }


  return (
    <ReactMarkdown
      remarkPlugins={[
        remarkMath
      ]}
      rehypePlugins={[
        rehypeKatex
      ]}
      components={{

        p: ({ children }) => (
          <p className="mb-3 last:mb-0 text-slate-700">
            {children}
          </p>
        ),


        h1: ({ children }) => (
          <h1 className="text-base font-bold text-slate-900 mb-3 mt-4 first:mt-0">
            {children}
          </h1>
        ),


        h2: ({ children }) => (
          <h2 className="text-sm font-bold text-slate-900 mb-2 mt-4 first:mt-0">
            {children}
          </h2>
        ),


        h3: ({ children }) => (
          <h3 className="text-sm font-semibold text-slate-900 mb-2 mt-3 first:mt-0">
            {children}
          </h3>
        ),


        h4: ({ children }) => (
          <h4 className="text-sm font-semibold text-slate-900 mb-2 mt-3 first:mt-0">
            {children}
          </h4>
        ),


        strong: ({ children }) => (
          <strong className="font-semibold text-slate-900">
            {children}
          </strong>
        ),


        em: ({ children }) => (
          <em className="italic text-slate-700">
            {children}
          </em>
        ),


        ul: ({ children }) => (
          <ul className="list-disc pl-5 mb-3 space-y-1 text-slate-700">
            {children}
          </ul>
        ),


        ol: ({ children }) => (
          <ol className="list-decimal pl-5 mb-3 space-y-1 text-slate-700">
            {children}
          </ol>
        ),


        li: ({ children }) => (
          <li className="leading-6 text-slate-700">
            {children}
          </li>
        ),


        code: ({
          className,
          children,
          ...props
        }) => {

          const codeText =
            String(children)

          const isCodeBlock =
            Boolean(
              className?.startsWith(
                'language-'
              )
            ) ||
            codeText.includes('\n')


          if (!isCodeBlock) {

            return (
              <code
                className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-900 font-mono text-[11px] font-medium"
                {...props}
              >
                {children}
              </code>
            )

          }


          return (
            <code
              className="font-mono text-[11px] leading-5 text-slate-200"
              {...props}
            >
              {children}
            </code>
          )

        },


        pre: ({ children }) => (
          <pre className="my-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-[11px] leading-5 text-slate-200">
            {children}
          </pre>
        ),


        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-blue-300 pl-3 my-3 text-slate-600 italic">
            {children}
          </blockquote>
        ),


        hr: () => (
          <hr className="my-4 border-slate-200" />
        ),


        a: ({
          children,
          href
        }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-700 underline"
          >
            {children}
          </a>
        ),


        table: ({ children }) => (
          <div className="my-3 overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              {children}
            </table>
          </div>
        ),


        th: ({ children }) => (
          <th className="border border-slate-200 bg-slate-100 px-3 py-2 text-left font-semibold text-slate-700">
            {children}
          </th>
        ),


        td: ({ children }) => (
          <td className="border border-slate-200 px-3 py-2 text-slate-700">
            {children}
          </td>
        )

      }}
    >
      {content}
    </ReactMarkdown>
  )

}


// ============================================================
// COMPONENT
// ============================================================

function AICoach() {

  const location =
    useLocation()


  // ==========================================================
  // LOCATION / INITIAL CONTEXT
  // ==========================================================

  const locationState =
    location.state || {}


  const initialMode =
    locationState.mode ||
    'explain'


  const initialMessage =
    locationState.message ||
    ''


  const problemContext =
    locationState.problem ||
    null


  const initialCode =
    locationState.code ||
    ''


  const initialLanguage =
    locationState.language ||
    'java'


  // ==========================================================
  // REFS
  // ==========================================================

  const messagesEndRef =
    useRef(null)


  const fileInputRef =
    useRef(null)


  const threadIdRef =
    useRef(createThreadId())


  const messagesRef =
    useRef([])


  // ==========================================================
  // STATE
  // ==========================================================

  const [
    selectedMode,
    setSelectedMode
  ] = useState(
    initialMode
  )


  const [
    language,
    setLanguage
  ] = useState(
    initialLanguage
  )


  const [
    code,
    setCode
  ] = useState(
    initialCode
  )


  const [
    input,
    setInput
  ] = useState(
    initialMessage
  )


  const [
    attachedFile,
    setAttachedFile
  ] = useState(null)


  const [
    messages,
    setMessages
  ] = useState([])


  const [
    isThinking,
    setIsThinking
  ] = useState(false)


  const [
    error,
    setError
  ] = useState('')


  const [
    showContext,
    setShowContext
  ] = useState(false)


  // ==========================================================
  // CURRENT MODE
  // ==========================================================

  const currentMode =
    useMemo(() => {

      return (
        coachingModes.find(
          (mode) =>
            mode.id ===
            selectedMode
        ) ||
        coachingModes[0]
      )

    }, [
      selectedMode
    ])


  // ==========================================================
  // PROBLEM CONTEXT STATUS
  // ==========================================================

  const hasProblemContext =
    Boolean(
      problemContext
    )


  // ==========================================================
  // WELCOME MESSAGE
  // ==========================================================

  const createWelcomeMessage =
    () => {

      if (
        problemContext
      ) {

        return (
          `I’m ready to help you with **${problemContext.title}**. ` +
          `What would you like to work on?`
        )

      }


      return (
        'I’m your DSA Coach. Ask me about a problem, ' +
        'your approach, complexity, or your code.'
      )

    }


  // ==========================================================
  // UPDATE MESSAGES
  // ==========================================================

  const updateMessages =
    (updater) => {

      setMessages(
        (previousMessages) => {

          const nextMessages =
            typeof updater === 'function'
              ? updater(
                  previousMessages
                )
              : updater


          messagesRef.current =
            nextMessages


          return nextMessages

        }
      )

    }


  // ==========================================================
  // INITIALIZE CHAT
  // ==========================================================

  useEffect(() => {

    threadIdRef.current =
      createThreadId()


    const nextMode =
      coachingModes.some(
        (mode) =>
          mode.id ===
          initialMode
      )
        ? initialMode
        : 'explain'


    setSelectedMode(
      nextMode
    )


    setLanguage(
      initialLanguage
    )


    setCode(
      initialCode
    )


    const welcomeMessage = {

      id:
        `welcome-${Date.now()}`,

      role:
        'assistant',

      content:
        createWelcomeMessage()

    }


    messagesRef.current =
      [welcomeMessage]


    setMessages(
      [welcomeMessage]
    )


    setInput(
      initialMessage
    )


    setAttachedFile(
      null
    )


    setError('')


    setIsThinking(
      false
    )


    setShowContext(
      false
    )


    if (
      fileInputRef.current
    ) {

      fileInputRef.current.value =
        ''

    }

  }, [
    problemContext?.id,
    problemContext?.title,
    initialMode,
    initialCode,
    initialLanguage,
    initialMessage
  ])


  // ==========================================================
  // UPDATE CONTEXT WHEN NAVIGATION STATE CHANGES
  // ==========================================================

  useEffect(() => {

    if (
      locationState.code !==
      undefined
    ) {

      setCode(
        locationState.code ||
        ''
      )

    }


    if (
      locationState.language
    ) {

      setLanguage(
        locationState.language
      )

    }

  }, [
    locationState.code,
    locationState.language
  ])


  // ==========================================================
  // SCROLL CHAT
  // ==========================================================

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior:
        'smooth'
    })

  }, [
    messages,
    isThinking
  ])


  // ==========================================================
  // FILE VALIDATION
  // ==========================================================

  const validateFile =
    (file) => {

      if (!file) {
        return 'No file selected.'
      }


      if (
        file.size === 0
      ) {

        return (
          'The selected file is empty.'
        )

      }


      if (
        file.size >
        MAX_FILE_SIZE
      ) {

        return (
          'File is too large. Maximum allowed size is 1 MB.'
        )

      }


      const extension =
        getFileExtension(
          file.name
        )


      if (
        !ALLOWED_EXTENSIONS.includes(
          extension
        )
      ) {

        return (
          'Unsupported file format. Please upload source code or plain text files.'
        )

      }


      return ''

    }


  // ==========================================================
  // HANDLE FILE SELECTION
  // ==========================================================

  const handleFileChange =
    (event) => {

      const file =
        event.target.files?.[0]


      setError('')


      if (!file) {
        return
      }


      const validationError =
        validateFile(
          file
        )


      if (
        validationError
      ) {

        setError(
          validationError
        )


        if (
          fileInputRef.current
        ) {

          fileInputRef.current.value =
            ''

        }


        return

      }


      const reader =
        new FileReader()


      reader.onload =
        (loadEvent) => {

          const content =
            loadEvent.target?.result


          if (
            typeof content !==
            'string'
          ) {

            setError(
              'Unable to read the selected file.'
            )

            return

          }


          setAttachedFile({

            file,

            name:
              file.name,

            size:
              file.size,

            type:
              file.type ||
              getFileExtension(
                file.name
              ),

            content

          })

        }


      reader.onerror =
        () => {

          setError(
            'Failed to read file contents.'
          )

        }


      reader.readAsText(
        file
      )

    }


  // ==========================================================
  // REMOVE ATTACHED FILE
  // ==========================================================

  const handleRemoveFile =
    () => {

      setAttachedFile(
        null
      )


      setError('')


      if (
        fileInputRef.current
      ) {

        fileInputRef.current.value =
          ''

      }

    }


  // ==========================================================
  // SEND MESSAGE
  // ==========================================================

  const handleSend =
    async (
      messageOverride = null
    ) => {

      if (
        isThinking
      ) {
        return
      }


      const messageText =
        (
          messageOverride !==
          null
            ? messageOverride
            : input
        ).trim()


      if (
        !messageText &&
        !attachedFile
      ) {

        return

      }


      setError('')


      const currentAttachedFile =
        attachedFile


      let finalMessageContent =
        messageText


      // ------------------------------------------------------
      // ADD FILE CONTENT TO THE MESSAGE
      // ------------------------------------------------------

      if (
        currentAttachedFile
      ) {

        const attachmentBlock =

          `\n\n[Attached File: ${currentAttachedFile.name} ` +
          `(${formatFileSize(currentAttachedFile.size)})]\n` +
          '```text\n' +
          `${currentAttachedFile.content}\n` +
          '```'


        finalMessageContent =
          `${finalMessageContent}${attachmentBlock}`
            .trim()

      }


      const userMessage = {

        id:
          `user-${Date.now()}`,

        role:
          'user',

        content:
          messageText ||
          `Uploaded ${
            currentAttachedFile?.name ||
            'file'
          }`,

        file:
          currentAttachedFile
            ? {

                name:
                  currentAttachedFile.name,

                size:
                  currentAttachedFile.size

              }
            : null

      }


      const conversationBeforeRequest =
        messagesRef.current.map(
          (message) => ({

            role:
              message.role,

            content:
              message.content

          })
        )


      const conversation = [

        ...conversationBeforeRequest,

        {

          role:
            'user',

          content:
            finalMessageContent

        }

      ]


      updateMessages(
        (previousMessages) => [

          ...previousMessages,

          userMessage

        ]
      )


      setInput('')


      setAttachedFile(
        null
      )


      if (
        fileInputRef.current
      ) {

        fileInputRef.current.value =
          ''

      }


      setIsThinking(
        true
      )


      try {

        const response =
          await getCoachResponse({

            message:
              finalMessageContent,

            mode:
              selectedMode,

            language,

            // Keep the existing problem/code context.
            // The uploaded file is included in the message
            // above rather than replacing the current editor code.
            code,

            problem:
              problemContext,

            conversation,

            thread_id:
              threadIdRef.current

          })


        if (
          response?.thread_id
        ) {

          threadIdRef.current =
            response.thread_id

        }


        const assistantMessage = {

          id:
            `assistant-${Date.now()}`,

          role:
            'assistant',

          content:
            getResponseText(
              response
            )

        }


        updateMessages(
          (previousMessages) => [

            ...previousMessages,

            assistantMessage

          ]
        )

      }

      catch (err) {

        console.error(
          'AI Coach error:',
          err
        )


        const errorMessage =
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          'Something went wrong while getting a response. Please try again.'


        setError(
          errorMessage
        )

      }

      finally {

        setIsThinking(
          false
        )

      }

    }


  // ==========================================================
  // ENTER KEY
  // ==========================================================

  const handleKeyDown =
    (event) => {

      if (
        event.key ===
          'Enter' &&
        !event.shiftKey
      ) {

        event.preventDefault()

        handleSend()

      }

    }


  // ==========================================================
  // CLEAR CHAT
  // ==========================================================

  const handleClearChat =
    () => {

      if (
        isThinking
      ) {
        return
      }


      threadIdRef.current =
        createThreadId()


      const welcomeMessage = {

        id:
          `welcome-${Date.now()}`,

        role:
          'assistant',

        content:
          problemContext

            ? `Let’s start fresh with **${problemContext.title}**. What would you like help with?`

            : 'Let’s start fresh. What would you like help with?'

      }


      messagesRef.current =
        [welcomeMessage]


      setMessages(
        [welcomeMessage]
      )


      setInput('')


      setAttachedFile(
        null
      )


      setError('')


      setShowContext(
        false
      )


      if (
        fileInputRef.current
      ) {

        fileInputRef.current.value =
          ''

      }

    }


  // ==========================================================
  // CHANGE MODE
  // ==========================================================

  const handleModeChange =
    (mode) => {

      if (
        isThinking
      ) {
        return
      }


      setSelectedMode(
        mode
      )


      setError('')

    }


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="max-w-[1450px] mx-auto pb-8">

      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <div className="mb-5">

        <div className="flex items-center justify-between gap-4">

          <div>

            <div className="flex items-center gap-2.5">

              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">

                <Sparkles
                  size={17}
                />

              </div>


              <div>

                <h1 className="text-xl font-bold tracking-tight text-slate-900">

                  AI Coach

                </h1>


                <p className="mt-0.5 text-xs text-slate-500">

                  Your personal DSA learning assistant

                </p>

              </div>

            </div>

          </div>


          {/* STATUS */}

          <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white">

            <span
              className={`w-2 h-2 rounded-full ${
                isThinking
                  ? 'bg-blue-500 animate-pulse'
                  : 'bg-emerald-500'
              }`}
            />


            <span className="text-[11px] font-semibold text-slate-600">

              {isThinking
                ? 'Thinking...'
                : 'Ready'}

            </span>

          </div>

        </div>

      </div>


      {/* ======================================================
          MAIN WORKSPACE
      ====================================================== */}

      <div className="grid grid-cols-1 xl:grid-cols-[270px_minmax(0,1fr)] gap-4">

        {/* ====================================================
            LEFT SIDEBAR
        ==================================================== */}

        <aside className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

          {/* COACHING MODES */}

          <div className="p-4">

            <div className="px-2 mb-3">

              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">

                Coaching Modes

              </p>

            </div>


            <div className="space-y-1.5">

              {coachingModes.map(
                (mode) => {

                  const Icon =
                    mode.icon


                  const isActive =
                    selectedMode ===
                    mode.id


                  return (

                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        handleModeChange(
                          mode.id
                        )
                      }
                      disabled={
                        isThinking
                      }
                      className={`
                        w-full
                        text-left
                        p-3
                        rounded-xl
                        border
                        transition
                        ${
                          isActive
                            ? 'border-blue-100 bg-blue-50/70'
                            : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                        }
                        disabled:opacity-60
                        disabled:cursor-not-allowed
                      `}
                    >

                      <div className="flex items-start gap-3">

                        <div
                          className={`
                            w-8
                            h-8
                            rounded-lg
                            flex
                            items-center
                            justify-center
                            shrink-0
                            ${
                              isActive
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-500'
                            }
                          `}
                        >

                          <Icon
                            size={15}
                          />

                        </div>


                        <div className="min-w-0">

                          <p
                            className={`
                              text-xs
                              font-semibold
                              ${
                                isActive
                                  ? 'text-blue-700'
                                  : 'text-slate-700'
                              }
                            `}
                          >
                            {mode.label}
                          </p>


                          <p className="mt-0.5 text-[10px] leading-4 text-slate-500">

                            {mode.description}

                          </p>

                        </div>

                      </div>

                    </button>

                  )

                }
              )}

            </div>

          </div>


          {/* CURRENT PROBLEM */}

          <div className="border-t border-slate-100 p-4">

            <div className="flex items-center justify-between mb-3">

              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">

                Current Problem

              </p>


              {hasProblemContext && (

                <Check
                  size={13}
                  className="text-emerald-500"
                />

              )}

            </div>


            {hasProblemContext ? (

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">

                <div className="flex items-start gap-2.5">

                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">

                    <FileCode2
                      size={15}
                      className="text-blue-600"
                    />

                  </div>


                  <div className="min-w-0">

                    <p className="text-xs font-semibold text-slate-800 truncate">

                      {problemContext.title}

                    </p>


                    <div className="flex items-center gap-2 mt-1">

                      {problemContext.difficulty && (

                        <>

                          <span className="text-[10px] text-emerald-600 font-medium">

                            {problemContext.difficulty}

                          </span>


                          <span className="text-slate-300">

                            •

                          </span>

                        </>

                      )}


                      <span className="text-[10px] text-slate-500">

                        {language}

                      </span>

                    </div>

                  </div>

                </div>

              </div>

            ) : (

              <div className="rounded-xl border border-dashed border-slate-200 p-3">

                <p className="text-[11px] leading-4 text-slate-500">

                  Open a problem from Practice to give
                  your coach more context.

                </p>

              </div>

            )}

          </div>


          {/* CODE CONTEXT */}

          {hasProblemContext && (

            <div className="border-t border-slate-100 p-4">

              <button
                type="button"
                onClick={() =>
                  setShowContext(
                    (previous) =>
                      !previous
                  )
                }
                className="w-full flex items-center justify-between text-left"
              >

                <div className="flex items-center gap-2">

                  <Code2
                    size={14}
                    className="text-slate-400"
                  />


                  <span className="text-[11px] font-semibold text-slate-600">

                    Code context

                  </span>

                </div>


                <ChevronDown
                  size={14}
                  className={`
                    text-slate-400
                    transition
                    ${
                      showContext
                        ? 'rotate-180'
                        : ''
                    }
                  `}
                />

              </button>


              {showContext && (

                <div className="mt-3">

                  <div className="flex items-center justify-between mb-2">

                    <span className="text-[10px] text-slate-400 uppercase tracking-wider">

                      {language}

                    </span>

                  </div>


                  <pre className="max-h-36 overflow-auto rounded-lg bg-slate-950 p-3 text-[10px] leading-4 text-slate-300 font-mono whitespace-pre-wrap">

                    {code ||
                      'No code available.'}

                  </pre>

                </div>

              )}

            </div>

          )}

        </aside>


        {/* ====================================================
            CHAT AREA
        ==================================================== */}

        <section className="h-[700px] bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">

          {/* CHAT HEADER */}

          <div className="h-14 shrink-0 px-5 border-b border-slate-100 flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">

                <Bot
                  size={16}
                />

              </div>


              <div>

                <p className="text-xs font-semibold text-slate-800">

                  DSA Coach

                </p>


                <p className="text-[10px] text-slate-400">

                  {currentMode.label}

                </p>

              </div>

            </div>


            <button
              type="button"
              onClick={handleClearChat}
              disabled={
                isThinking
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
              title="Clear conversation"
            >

              <RefreshCcw
                size={12}
              />

              Clear

            </button>

          </div>


          {/* MESSAGES */}

          <div className="flex-1 min-h-0 overflow-y-auto p-5">

            <div className="max-w-3xl mx-auto space-y-5">

              {messages.map(
                (message) => {

                  const isUser =
                    message.role ===
                    'user'


                  return (

                    <div
                      key={message.id}
                      className={`
                        flex
                        gap-3
                        ${
                          isUser
                            ? 'justify-end'
                            : 'justify-start'
                        }
                      `}
                    >

                      {!isUser && (

                        <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">

                          <Sparkles
                            size={13}
                          />

                        </div>

                      )}


                      <div
                        className={`
                          max-w-[78%]
                          ${
                            isUser
                              ? 'order-first'
                              : ''
                          }
                        `}
                      >

                        <div
                          className={`
                            rounded-2xl
                            px-4
                            py-3
                            ${
                              isUser
                                ? 'bg-slate-50 border border-slate-200 text-white rounded-tr-md'
                                : 'bg-slate-50 border border-slate-200 text-slate-700 rounded-tl-md'
                            }
                          `}
                        >

                          {/* ATTACHED FILE */}

                          {message.file && (

                            <div
                              className={`
                                mb-2
                                inline-flex
                                items-center
                                gap-1.5
                                text-[11px]
                                px-2.5
                                py-1
                                rounded-md
                                ${
                                  isUser
                                    ? 'bg-slate-200 text-slate-700'
                                    : 'bg-slate-200 text-slate-700'
                                }
                              `}
                            >

                              <Paperclip
                                size={12}
                              />


                              <span className="font-medium truncate max-w-[150px]">

                                {message.file.name}

                              </span>


                              <span className="opacity-75">

                                (
                                {
                                  formatFileSize(
                                    message.file.size
                                  )
                                }
                                )

                              </span>

                            </div>

                          )}


                          <div
                            className={`
                              text-xs
                              leading-6
                              ${
                                isUser
                                  ? 'text-slate-700'
                                  : 'text-slate-700'
                              }
                            `}
                          >

                            {renderMessageContent(
                              message.content
                            )}

                          </div>

                        </div>


                        <p
                          className={`
                            mt-1.5
                            text-[9px]
                            text-slate-400
                            ${
                              isUser
                                ? 'text-right'
                                : 'text-left'
                            }
                          `}
                        >

                          {isUser
                            ? 'You'
                            : 'AI Coach'}

                        </p>

                      </div>


                      {isUser && (

                        <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0 mt-0.5">

                          <MessageCircle
                            size={13}
                          />

                        </div>

                      )}

                    </div>

                  )

                }
              )}


              {/* THINKING */}

              {isThinking && (

                <div className="flex items-start gap-3">

                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">

                    <Sparkles
                      size={13}
                    />

                  </div>


                  <div className="rounded-2xl rounded-tl-md bg-slate-50 border border-slate-200 px-4 py-3">

                    <div className="flex items-center gap-1.5">

                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />


                      <span
                        className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                        style={{
                          animationDelay:
                            '120ms'
                        }}
                      />


                      <span
                        className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"
                        style={{
                          animationDelay:
                            '240ms'
                        }}
                      />

                    </div>

                  </div>

                </div>

              )}


              {/* ERROR */}

              {error && (

                <div className="rounded-xl border border-red-200 bg-red-50 p-3">

                  <div className="flex items-start gap-2">

                    <X
                      size={14}
                      className="text-red-500 mt-0.5"
                    />


                    <p className="text-xs text-red-600">

                      {error}

                    </p>

                  </div>

                </div>

              )}


              <div
                ref={messagesEndRef}
              />

            </div>

          </div>


          {/* QUICK PROMPTS */}

          <div className="px-5 pb-3">

            <div className="max-w-3xl mx-auto">

              <div className="flex items-center gap-2 overflow-x-auto pb-1">

                {quickPrompts.map(
                  (prompt) => (

                    <button
                      key={prompt}
                      type="button"
                      disabled={
                        isThinking
                      }
                      onClick={() =>
                        handleSend(
                          prompt
                        )
                      }
                      className="shrink-0 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[10px] font-medium text-slate-500 hover:border-blue-200 hover:text-blue-600 hover:bg-blue-50/40 disabled:opacity-50 transition"
                    >

                      {prompt}

                    </button>

                  )
                )}

              </div>

            </div>

          </div>


          {/* INPUT */}

          <div className="px-5 pb-5">

            <div className="max-w-3xl mx-auto">

              {/* HIDDEN FILE INPUT */}

              <input
                type="file"
                ref={fileInputRef}
                onChange={
                  handleFileChange
                }
                className="hidden"
                accept={
                  ACCEPTED_FILE_TYPES
                }
              />


              <div className="relative rounded-xl border border-slate-200 bg-white shadow-sm focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-50 transition">

                {/* ATTACHED FILE PREVIEW */}

                {attachedFile && (

                  <div className="pt-3 px-4 flex items-center">

                    <div className="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700 max-w-full">

                      <Paperclip
                        size={13}
                        className="text-slate-500 shrink-0"
                      />


                      <span
                        className="font-medium truncate max-w-[180px]"
                        title={
                          attachedFile.name
                        }
                      >

                        {attachedFile.name}

                      </span>


                      <span className="text-[10px] text-slate-400 shrink-0">

                        (
                        {
                          formatFileSize(
                            attachedFile.size
                          )
                        }
                        )

                      </span>


                      <button
                        type="button"
                        onClick={
                          handleRemoveFile
                        }
                        className="ml-1 text-slate-400 hover:text-red-500 p-0.5 rounded transition"
                        title="Remove attachment"
                      >

                        <X
                          size={13}
                        />

                      </button>

                    </div>

                  </div>

                )}


                {/* TEXTAREA */}

                <textarea
                  value={input}
                  onChange={(event) =>
                    setInput(
                      event.target.value
                    )
                  }
                  onKeyDown={
                    handleKeyDown
                  }
                  placeholder="Ask your coach anything..."
                  rows={2}
                  disabled={
                    isThinking
                  }
                  className="w-full resize-none bg-white px-4 py-3 pr-24 text-xs text-slate-700 placeholder:text-slate-400 outline-none disabled:bg-white"
                />


                {/* ACTION BUTTONS */}

                <div className="absolute right-3 bottom-3 flex items-center gap-1.5">

                  {/* ATTACH */}

                  <button
                    type="button"
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    disabled={
                      isThinking
                    }
                    className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 hover:text-slate-700 disabled:opacity-50 transition"
                    title="Attach code or text file"
                  >

                    <Paperclip
                      size={15}
                    />

                  </button>


                  {/* SEND */}

                  <button
                    type="button"
                    onClick={() =>
                      handleSend()
                    }
                    disabled={
                      (
                        !input.trim() &&
                        !attachedFile
                      ) ||
                      isThinking
                    }
                    className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center hover:bg-blue-500 disabled:bg-slate-200 disabled:text-slate-400 transition"
                    title="Send message"
                  >

                    <Send
                      size={14}
                    />

                  </button>

                </div>

              </div>


              <div className="flex items-center justify-between mt-2 px-1">

                <p className="text-[9px] text-slate-400">

                  AI Coach can make mistakes.
                  Use it as a learning assistant.

                </p>


                {hasProblemContext && (

                  <div className="hidden sm:flex items-center gap-1.5 text-[9px] text-slate-400">

                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />

                    Problem context attached

                  </div>

                )}

              </div>

            </div>

          </div>

        </section>

      </div>

    </div>

  )

}


export default AICoach