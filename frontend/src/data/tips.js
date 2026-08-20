export const tips = [
  {
    id: 'problem-solving-foundation',
    title: 'Break Problems into Small Testable Functions',
    category: 'Problem Solving',
    difficulty: 'General',
    readTime: '2 min read',

    description:
      'Before coding the full solution, break the problem into smaller logical steps and test each idea with simple examples.',

    actionPoints: [
      'Write down a sample input and expected output before coding.',
      'Check the constraints before choosing a data structure or algorithm.',
      'Think about edge cases such as empty input, one element, duplicates, or negative values.',
      'Explain the brute-force approach first, then identify how to optimize it.'
    ],

    relatedPatterns: [
      'Arrays',
      'Hash Map',
      'Two Pointers',
      'Sliding Window'
    ]
  },

  {
    id: 'hash-map-recognition',
    title: 'Recognize When a Hash Map Is the Right Tool',
    category: 'Patterns',
    difficulty: 'Core Pattern',
    readTime: '3 min read',

    description:
      'Hash maps are especially useful when you need fast lookup, frequency counting, or a relationship between a value and additional information.',

    actionPoints: [
      'Ask yourself whether you need to quickly check whether a value has already appeared.',
      'For Two Sum, store each number together with its index.',
      'For frequency problems, map each value to its count.',
      'Average lookup and insertion are typically O(1).'
    ],

    relatedPatterns: [
      'Hash Map',
      'Hash Set',
      'Frequency Counting',
      'Prefix Sum'
    ]
  },

  {
    id: 'two-pointers-vs-sliding-window',
    title: 'Recognize the Two-Pointer vs Sliding-Window Pattern',
    category: 'Patterns',
    difficulty: 'Core Pattern',
    readTime: '3 min read',

    description:
      'Both techniques use multiple indices, but they solve different kinds of problems. Learn to recognize the difference before coding.',

    actionPoints: [
      'Use two pointers when comparing elements from different positions, especially in sorted arrays.',
      'Use sliding windows for contiguous subarrays or substrings.',
      'For Two Sum II, move the left or right pointer based on the current sum.',
      'For Longest Substring Without Repeating Characters, expand and shrink a window while maintaining a condition.'
    ],

    relatedPatterns: [
      'Two Pointers',
      'Sliding Window',
      '3Sum',
      'String Traversal'
    ]
  },

  {
    id: 'prefix-sum',
    title: 'Use Prefix Sums for Repeated Subarray-Sum Questions',
    category: 'Patterns',
    difficulty: 'Intermediate',
    readTime: '3 min read',

    description:
      'When a problem repeatedly asks about sums of contiguous ranges, a running prefix sum can turn expensive repeated calculations into an efficient approach.',

    actionPoints: [
      'Maintain a running sum while traversing the array.',
      'For Subarray Sum Equals K, look for an earlier prefix sum equal to currentSum - k.',
      'Initialize the frequency map with prefix sum 0 occurring once.',
      'This commonly reduces an O(N²) brute-force solution to O(N).'
    ],

    relatedPatterns: [
      'Prefix Sum',
      'Hash Map',
      'Subarray Sum Equals K'
    ]
  },

  {
    id: 'binary-search-boundaries',
    title: 'Avoid Common Binary Search Boundary Mistakes',
    category: 'Common Mistakes',
    difficulty: 'Pitfall Prevention',
    readTime: '3 min read',

    description:
      'Most binary-search bugs come from incorrect boundaries, incorrect loop conditions, or failing to decide what the answer should represent.',

    actionPoints: [
      'Decide whether your search interval is [left, right] or [left, right).',
      'Use mid = left + (right - left) / 2.',
      'When searching for an exact value, eliminate the middle element after checking it.',
      'For Search Insert Position, think about where the left boundary ends when the loop finishes.',
      'For Sqrt(x), compare using a wider numeric type when multiplication may overflow.'
    ],

    relatedPatterns: [
      'Binary Search',
      'Search Insert Position',
      'Sqrt(x)'
    ]
  },

  {
    id: 'stack-recognition',
    title: 'Learn to Recognize Stack Problems',
    category: 'Patterns',
    difficulty: 'Core Pattern',
    readTime: '3 min read',

    description:
      'A stack is often the right choice when the most recently seen item must be processed first or when you need to match nested structures.',

    actionPoints: [
      'Use a stack for matching opening and closing brackets.',
      'Use a monotonic stack when looking for the next greater or smaller element.',
      'For Daily Temperatures, store indices whose warmer day has not been found yet.',
      'Think about whether an unresolved previous element is waiting for a future element.'
    ],

    relatedPatterns: [
      'Stack',
      'Monotonic Stack',
      'Valid Parentheses',
      'Daily Temperatures'
    ]
  },

  {
    id: 'debug-small-example',
    title: 'Debug by Tracing a Small Example',
    category: 'Debugging',
    difficulty: 'Troubleshooting',
    readTime: '3 min read',

    description:
      'When your code fails, do not immediately rewrite it. Trace the smallest example that exposes the bug and follow every important variable.',

    actionPoints: [
      'Write down the value of important variables after every loop iteration.',
      'Check whether your pointer moves are correct.',
      'Look carefully at < versus <= conditions.',
      'Check 0-based versus 1-based indexing.',
      'Test empty arrays, single-element inputs, duplicates, and all-negative values when relevant.'
    ],

    relatedPatterns: [
      'Binary Search',
      'Two Pointers',
      'Sliding Window',
      'Arrays'
    ]
  },

  {
    id: 'linked-list-pointers',
    title: 'Think in Pointers When Solving Linked Lists',
    category: 'Patterns',
    difficulty: 'Core Pattern',
    readTime: '3 min read',

    description:
      'Linked-list problems become easier when you focus on how references move rather than thinking about indices.',

    actionPoints: [
      'Use previous and current pointers when reversing a linked list.',
      'Save current.next before changing a node reference.',
      'Use slow and fast pointers to detect cycles.',
      'Always consider the empty-list and single-node cases.'
    ],

    relatedPatterns: [
      'Linked List',
      'Fast & Slow Pointers',
      'Reverse Linked List',
      'Linked List Cycle'
    ]
  },

  {
    id: 'tree-traversal',
    title: 'Choose DFS or BFS Based on the Tree Question',
    category: 'Patterns',
    difficulty: 'Intermediate',
    readTime: '3 min read',

    description:
      'Tree problems often become straightforward once you identify whether the problem is asking for depth-oriented processing or level-by-level processing.',

    actionPoints: [
      'Use DFS and recursion when the answer naturally depends on a node and its children.',
      'Use BFS with a queue when you need level-order processing.',
      'For Maximum Depth, combine the depths of the left and right subtrees.',
      'For Level Order Traversal, process one queue level at a time.'
    ],

    relatedPatterns: [
      'DFS',
      'BFS',
      'Recursion',
      'Binary Tree'
    ]
  },

  {
    id: 'dp-recognition',
    title: 'Recognize the Dynamic Programming Pattern',
    category: 'Dynamic Programming',
    difficulty: 'Intermediate',
    readTime: '4 min read',

    description:
      'Dynamic programming is useful when a problem contains overlapping subproblems and an optimal answer can be built from smaller answers.',

    actionPoints: [
      'Ask whether the same smaller problem is being solved repeatedly.',
      'Define exactly what dp[i] means before writing code.',
      'Find the transition from previous states to the current state.',
      'Identify the base cases.',
      'Start with a recursive idea and then convert it to memoization or tabulation.'
    ],

    relatedPatterns: [
      '1D DP',
      'Climbing Stairs',
      'House Robber',
      'Coin Change'
    ]
  },

  {
    id: 'graph-grid-traversal',
    title: 'Treat Grid Problems as Graph Traversal',
    category: 'Graphs',
    difficulty: 'Intermediate',
    readTime: '3 min read',

    description:
      'Many matrix problems are really graph-traversal problems where each cell is a node connected to its neighboring cells.',

    actionPoints: [
      'Define the four possible directions: up, down, left, and right.',
      'When an unvisited land cell is found, start a DFS or BFS.',
      'Mark cells as visited so the same island is not counted twice.',
      'Check grid boundaries before visiting a neighbor.'
    ],

    relatedPatterns: [
      'DFS',
      'BFS',
      'Grid Traversal',
      'Number of Islands'
    ]
  },

  {
    id: 'complexity-constraints',
    title: 'Let the Constraints Decide Your Complexity',
    category: 'Complexity',
    difficulty: 'Analysis',
    readTime: '3 min read',

    description:
      'Before choosing an algorithm, look at the maximum input size. The constraints often tell you which time complexities are realistic.',

    actionPoints: [
      'For N around 10^5, look for O(N) or O(N log N) solutions.',
      'Be cautious with O(N²) when N can be 10^5.',
      'Sorting, hashing, two pointers, sliding windows, and binary search are common optimization tools.',
      'Always state both time and auxiliary-space complexity in an interview.'
    ],

    relatedPatterns: [
      'Big-O',
      'Binary Search',
      'Hash Map',
      'Sorting'
    ]
  },

  {
    id: 'interview-communication',
    title: 'Communicate Your Thinking During an Interview',
    category: 'Interview',
    difficulty: 'Soft Skills',
    readTime: '4 min read',

    description:
      'Interviewers evaluate your reasoning as well as your final code. A good explanation makes your solution easier to follow and debug.',

    actionPoints: [
      'Restate the problem in your own words.',
      'Ask clarifying questions about input constraints and edge cases.',
      'Explain the brute-force idea before presenting the optimized approach.',
      'State time and space complexity.',
      'Explain why your chosen data structure or pattern fits the problem.'
    ],

    relatedPatterns: [
      'Technical Interview',
      'DSA Interview',
      'Problem Solving'
    ]
  },

  {
    id: 'spaced-repetition',
    title: 'Revisit Problems Instead of Solving Them Once',
    category: 'Revision',
    difficulty: 'Strategy',
    readTime: '3 min read',

    description:
      'Long-term DSA improvement comes from recalling patterns repeatedly, not from solving a problem once and never seeing it again.',

    actionPoints: [
      'Day 1: Solve the problem normally.',
      'Day 3: Re-solve it without looking at the solution.',
      'Day 7: Write the approach and complexity from memory.',
      'Day 21: Re-code the solution and review the edge cases.',
      'Pay special attention to problems where you needed multiple hints.'
    ],

    relatedPatterns: [
      'Revision',
      'Problem Solving',
      'Interview Preparation'
    ]
  }
]