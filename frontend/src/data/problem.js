export const problems = [
  {
    "id": "two-sum",
    "title": "Two Sum",
    "difficulty": "Easy",
    "topic": "Arrays & Hashing",
    "pattern": "Hash Map",
    "description": "Given an array of integers and a target value, return the indices of the two numbers that add up to the target.",
    "examples": [
      {
        "input": "nums = [2, 7, 11, 15], target = 9",
        "output": "[0, 1]"
      }
    ],
    "constraints": [
      "Each input has exactly one solution.",
      "You may not use the same element twice.",
      "The answer can be returned in any order."
    ],
    "hints": [
      "For each number, think about what other number you need to reach the target.",
      "Can you store numbers you have already seen in a HashMap?"
    ],
    "testCases": [
      {
        "input": "nums = [2, 7, 11, 15], target = 9",
        "expected": "[0, 1]"
      },
      {
        "input": "nums = [3, 2, 4], target = 6",
        "expected": "[1, 2]"
      },
      {
        "input": "nums = [3, 3], target = 6",
        "expected": "[0, 1]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function twoSum(nums, target) {\n\n    // Write your solution here\n\n}",
      "python": "def twoSum(nums, target):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "contains-duplicate",
    "title": "Contains Duplicate",
    "difficulty": "Easy",
    "topic": "Arrays & Hashing",
    "pattern": "Hash Set",
    "description": "Given an integer array, return true if any value appears at least twice and false if every element is distinct.",
    "examples": [
      {
        "input": "nums = [1, 2, 3, 1]",
        "output": "true"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 100000",
      "The array contains integers."
    ],
    "hints": [
      "Keep track of the numbers you have already seen.",
      "A HashSet can detect duplicates efficiently."
    ],
    "testCases": [
      {
        "input": "nums = [1, 2, 3, 1]",
        "expected": "true"
      },
      {
        "input": "nums = [1, 2, 3, 4]",
        "expected": "false"
      },
      {
        "input": "nums = [1, 1, 1, 3, 3]",
        "expected": "true"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public boolean containsDuplicate(int[] nums) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function containsDuplicate(nums) {\n\n    // Write your solution here\n\n}",
      "python": "def containsDuplicate(nums):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "best-time-to-buy-and-sell-stock",
    "title": "Best Time to Buy and Sell Stock",
    "difficulty": "Easy",
    "topic": "Arrays & Hashing",
    "pattern": "One Pass / Greedy",
    "description": "Given an array where prices[i] is the price of a stock on day i, find the maximum profit possible by buying on one day and selling on a later day.",
    "examples": [
      {
        "input": "prices = [7, 1, 5, 3, 6, 4]",
        "output": "5"
      }
    ],
    "constraints": [
      "1 <= prices.length <= 100000",
      "You must buy before selling."
    ],
    "hints": [
      "Keep track of the minimum price seen so far.",
      "At each day, calculate the profit if you sell today."
    ],
    "testCases": [
      {
        "input": "prices = [7, 1, 5, 3, 6, 4]",
        "expected": "5"
      },
      {
        "input": "prices = [7, 6, 4, 3, 1]",
        "expected": "0"
      },
      {
        "input": "prices = [2, 4, 1, 7]",
        "expected": "6"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int maxProfit(int[] prices) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function maxProfit(prices) {\n\n    // Write your solution here\n\n}",
      "python": "def maxProfit(prices):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "maximum-subarray",
    "title": "Maximum Subarray",
    "difficulty": "Medium",
    "topic": "Arrays & Hashing",
    "pattern": "Kadane's Algorithm",
    "description": "Given an integer array, find the contiguous subarray with the largest sum and return its sum.",
    "examples": [
      {
        "input": "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        "output": "6"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 100000",
      "Each element is an integer."
    ],
    "hints": [
      "Track the best subarray ending at the current position.",
      "If the current sum becomes harmful, start a new subarray."
    ],
    "testCases": [
      {
        "input": "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        "expected": "6"
      },
      {
        "input": "nums = [1]",
        "expected": "1"
      },
      {
        "input": "nums = [5,4,-1,7,8]",
        "expected": "23"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int maxSubArray(int[] nums) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function maxSubArray(nums) {\n\n    // Write your solution here\n\n}",
      "python": "def maxSubArray(nums):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "product-of-array-except-self",
    "title": "Product of Array Except Self",
    "difficulty": "Medium",
    "topic": "Arrays & Hashing",
    "pattern": "Prefix/Suffix",
    "description": "Given an integer array, return an array where each element is the product of all elements except the element at the current index.",
    "examples": [
      {
        "input": "nums = [1,2,3,4]",
        "output": "[24,12,8,6]"
      }
    ],
    "constraints": [
      "2 <= nums.length <= 100000",
      "The solution should run in O(n) time.",
      "Do not use division."
    ],
    "hints": [
      "For every position, calculate the product of elements to its left.",
      "Then multiply it by the product of elements to its right."
    ],
    "testCases": [
      {
        "input": "nums = [1,2,3,4]",
        "expected": "[24,12,8,6]"
      },
      {
        "input": "nums = [-1,1,0,-3,3]",
        "expected": "[0,0,9,0,0]"
      },
      {
        "input": "nums = [2,3,4,5]",
        "expected": "[60,40,30,24]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int[] productExceptSelf(int[] nums) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function productExceptSelf(nums) {\n\n    // Write your solution here\n\n}",
      "python": "def productExceptSelf(nums):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "majority-element",
    "title": "Majority Element",
    "difficulty": "Easy",
    "topic": "Arrays & Hashing",
    "pattern": "Boyer-Moore Voting",
    "description": "Given an array of integers, find the element that appears more than half of the time.",
    "examples": [
      {
        "input": "nums = [2,2,1,1,1,2,2]",
        "output": "2"
      }
    ],
    "constraints": [
      "The majority element always exists.",
      "1 <= nums.length <= 100000"
    ],
    "hints": [
      "Think of the majority element as a candidate.",
      "Increase the count when you see the candidate and decrease it otherwise."
    ],
    "testCases": [
      {
        "input": "nums = [3,2,3]",
        "expected": "3"
      },
      {
        "input": "nums = [2,2,1,1,1,2,2]",
        "expected": "2"
      },
      {
        "input": "nums = [1]",
        "expected": "1"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int majorityElement(int[] nums) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function majorityElement(nums) {\n\n    // Write your solution here\n\n}",
      "python": "def majorityElement(nums):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "missing-number",
    "title": "Missing Number",
    "difficulty": "Easy",
    "topic": "Arrays & Hashing",
    "pattern": "XOR / Math",
    "description": "Given an array containing n distinct numbers from the range [0, n], return the only number missing from the range.",
    "examples": [
      {
        "input": "nums = [3,0,1]",
        "output": "2"
      }
    ],
    "constraints": [
      "All numbers are unique.",
      "The array contains n numbers from 0 to n."
    ],
    "hints": [
      "XOR has the property that a number XOR itself becomes zero.",
      "XOR all indices and values together."
    ],
    "testCases": [
      {
        "input": "nums = [3,0,1]",
        "expected": "2"
      },
      {
        "input": "nums = [0,1]",
        "expected": "2"
      },
      {
        "input": "nums = [9,6,4,2,3,5,7,0,1]",
        "expected": "8"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int missingNumber(int[] nums) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function missingNumber(nums) {\n\n    // Write your solution here\n\n}",
      "python": "def missingNumber(nums):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "merge-sorted-array",
    "title": "Merge Sorted Array",
    "difficulty": "Easy",
    "topic": "Arrays & Hashing",
    "pattern": "Two Pointers",
    "description": "Merge two sorted arrays into the first array in non-decreasing order.",
    "examples": [
      {
        "input": "nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3",
        "output": "[1,2,2,3,5,6]"
      }
    ],
    "constraints": [
      "nums1 has enough space to hold all elements.",
      "Both arrays are sorted."
    ],
    "hints": [
      "Start filling nums1 from the end.",
      "Compare the largest remaining elements of both arrays."
    ],
    "testCases": [
      {
        "input": "nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3",
        "expected": "[1,2,2,3,5,6]"
      },
      {
        "input": "nums1 = [1], m = 1, nums2 = [], n = 0",
        "expected": "[1]"
      },
      {
        "input": "nums1 = [0], m = 0, nums2 = [1], n = 1",
        "expected": "[1]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public void merge(int[] nums1, int m, int[] nums2, int n) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function merge(nums1, m, nums2, n) {\n\n    // Write your solution here\n\n}",
      "python": "def merge(nums1, m, nums2, n):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "rotate-array",
    "title": "Rotate Array",
    "difficulty": "Medium",
    "topic": "Arrays & Hashing",
    "pattern": "Array Manipulation",
    "description": "Rotate an array to the right by k steps.",
    "examples": [
      {
        "input": "nums = [1,2,3,4,5,6,7], k = 3",
        "output": "[5,6,7,1,2,3,4]"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 100000",
      "0 <= k <= 100000"
    ],
    "hints": [
      "Reduce k using the array length.",
      "Consider reversing parts of the array."
    ],
    "testCases": [
      {
        "input": "nums = [1,2,3,4,5,6,7], k = 3",
        "expected": "[5,6,7,1,2,3,4]"
      },
      {
        "input": "nums = [-1,-100,3,99], k = 2",
        "expected": "[3,99,-1,-100]"
      },
      {
        "input": "nums = [1,2], k = 1",
        "expected": "[2,1]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public void rotate(int[] nums, int k) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function rotate(nums, k) {\n\n    // Write your solution here\n\n}",
      "python": "def rotate(nums, k):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "subarray-sum-equals-k",
    "title": "Subarray Sum Equals K",
    "difficulty": "Medium",
    "topic": "Arrays & Hashing",
    "pattern": "Prefix Sum + Hash Map",
    "description": "Given an integer array and an integer k, return the total number of subarrays whose sum equals k.",
    "examples": [
      {
        "input": "nums = [1,1,1], k = 2",
        "output": "2"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 20000",
      "Elements may be positive, negative, or zero."
    ],
    "hints": [
      "Use a running prefix sum.",
      "If currentSum - k has appeared before, it represents a valid subarray."
    ],
    "testCases": [
      {
        "input": "nums = [1,1,1], k = 2",
        "expected": "2"
      },
      {
        "input": "nums = [1,2,3], k = 3",
        "expected": "2"
      },
      {
        "input": "nums = [1,-1,0], k = 0",
        "expected": "3"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int subarraySum(int[] nums, int k) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function subarraySum(nums, k) {\n\n    // Write your solution here\n\n}",
      "python": "def subarraySum(nums, k):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "two-sum-ii",
    "title": "Two Sum II – Input Array Is Sorted",
    "difficulty": "Medium",
    "topic": "Two Pointers & Sliding Window",
    "pattern": "Two Pointers",
    "description": "Given a 1-indexed sorted array, find two numbers that add up to a target value.",
    "examples": [
      {
        "input": "numbers = [2,7,11,15], target = 9",
        "output": "[1,2]"
      }
    ],
    "constraints": [
      "The array is sorted in non-decreasing order.",
      "Exactly one solution exists.",
      "The answer uses 1-based indexing."
    ],
    "hints": [
      "Use one pointer at the beginning and one at the end.",
      "Move the left pointer when the sum is too small and the right pointer when it is too large."
    ],
    "testCases": [
      {
        "input": "numbers = [2,7,11,15], target = 9",
        "expected": "[1,2]"
      },
      {
        "input": "numbers = [2,3,4], target = 6",
        "expected": "[1,3]"
      },
      {
        "input": "numbers = [-1,0], target = -1",
        "expected": "[1,2]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int[] twoSum(int[] numbers, int target) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function twoSum(numbers, target) {\n\n    // Write your solution here\n\n}",
      "python": "def twoSum(numbers, target):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "3sum",
    "title": "3Sum",
    "difficulty": "Medium",
    "topic": "Two Pointers & Sliding Window",
    "pattern": "Sorting + Two Pointers",
    "description": "Given an integer array, return all unique triplets whose sum is zero.",
    "examples": [
      {
        "input": "nums = [-1,0,1,2,-1,-4]",
        "output": "[[-1,-1,2],[-1,0,1]]"
      }
    ],
    "constraints": [
      "3 <= nums.length <= 3000",
      "Triplets must be unique."
    ],
    "hints": [
      "Sort the array first.",
      "Fix one element and solve the remaining two-sum problem with two pointers."
    ],
    "testCases": [
      {
        "input": "nums = [-1,0,1,2,-1,-4]",
        "expected": "[[-1,-1,2],[-1,0,1]]"
      },
      {
        "input": "nums = [0,1,1]",
        "expected": "[]"
      },
      {
        "input": "nums = [0,0,0]",
        "expected": "[[0,0,0]]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public List<List<Integer>> threeSum(int[] nums) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function threeSum(nums) {\n\n    // Write your solution here\n\n}",
      "python": "def threeSum(nums):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "container-with-most-water",
    "title": "Container With Most Water",
    "difficulty": "Medium",
    "topic": "Two Pointers & Sliding Window",
    "pattern": "Two Pointers",
    "description": "Given an array of heights, find two lines that together with the x-axis form a container containing the most water.",
    "examples": [
      {
        "input": "height = [1,8,6,2,5,4,8,3,7]",
        "output": "49"
      }
    ],
    "constraints": [
      "2 <= height.length <= 100000",
      "Each height is non-negative."
    ],
    "hints": [
      "Start with the widest container.",
      "Move the pointer at the shorter line inward."
    ],
    "testCases": [
      {
        "input": "height = [1,8,6,2,5,4,8,3,7]",
        "expected": "49"
      },
      {
        "input": "height = [1,1]",
        "expected": "1"
      },
      {
        "input": "height = [4,3,2,1,4]",
        "expected": "16"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int maxArea(int[] height) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function maxArea(height) {\n\n    // Write your solution here\n\n}",
      "python": "def maxArea(height):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "trapping-rain-water",
    "title": "Trapping Rain Water",
    "difficulty": "Hard",
    "topic": "Two Pointers & Sliding Window",
    "pattern": "Two Pointers",
    "description": "Given an elevation map represented by an array of heights, calculate how much rainwater can be trapped after raining.",
    "examples": [
      {
        "input": "height = [0,1,0,2,1,0,1,3,2,1,2,1]",
        "output": "6"
      }
    ],
    "constraints": [
      "1 <= height.length <= 20000",
      "0 <= height[i] <= 100000"
    ],
    "hints": [
      "Water at a position depends on the tallest walls on both sides.",
      "Two pointers can maintain the maximum height seen from each side."
    ],
    "testCases": [
      {
        "input": "height = [0,1,0,2,1,0,1,3,2,1,2,1]",
        "expected": "6"
      },
      {
        "input": "height = [4,2,0,3,2,5]",
        "expected": "9"
      },
      {
        "input": "height = [1,2,3,4]",
        "expected": "0"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int trap(int[] height) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function trap(height) {\n\n    // Write your solution here\n\n}",
      "python": "def trap(height):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "longest-substring-without-repeating-characters",
    "title": "Longest Substring Without Repeating Characters",
    "difficulty": "Medium",
    "topic": "Two Pointers & Sliding Window",
    "pattern": "Sliding Window",
    "description": "Given a string, find the length of the longest substring without repeating characters.",
    "examples": [
      {
        "input": "s = \"abcabcbb\"",
        "output": "3"
      }
    ],
    "constraints": [
      "0 <= s.length <= 50000",
      "The string contains standard characters."
    ],
    "hints": [
      "Maintain a sliding window containing unique characters.",
      "When a duplicate appears, move the left side of the window."
    ],
    "testCases": [
      {
        "input": "s = \"abcabcbb\"",
        "expected": "3"
      },
      {
        "input": "s = \"bbbbb\"",
        "expected": "1"
      },
      {
        "input": "s = \"pwwkew\"",
        "expected": "3"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function lengthOfLongestSubstring(s) {\n\n    // Write your solution here\n\n}",
      "python": "def lengthOfLongestSubstring(s):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "valid-anagram",
    "title": "Valid Anagram",
    "difficulty": "Easy",
    "topic": "Strings & Stack",
    "pattern": "Frequency Counting",
    "description": "Given two strings, determine whether one string is an anagram of the other.",
    "examples": [
      {
        "input": "s = \"anagram\", t = \"nagaram\"",
        "output": "true"
      }
    ],
    "constraints": [
      "The strings contain lowercase English letters.",
      "Anagrams contain the same characters with the same frequencies."
    ],
    "hints": [
      "Count the frequency of every character.",
      "Both strings must have identical frequency counts."
    ],
    "testCases": [
      {
        "input": "s = \"anagram\", t = \"nagaram\"",
        "expected": "true"
      },
      {
        "input": "s = \"rat\", t = \"car\"",
        "expected": "false"
      },
      {
        "input": "s = \"listen\", t = \"silent\"",
        "expected": "true"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public boolean isAnagram(String s, String t) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function isAnagram(s, t) {\n\n    // Write your solution here\n\n}",
      "python": "def isAnagram(s, t):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "valid-parentheses",
    "title": "Valid Parentheses",
    "difficulty": "Easy",
    "topic": "Strings & Stack",
    "pattern": "Stack",
    "description": "Given a string containing brackets, determine whether the brackets are correctly matched and properly nested.",
    "examples": [
      {
        "input": "s = \"()[]{}\"",
        "output": "true"
      }
    ],
    "constraints": [
      "The string contains only parentheses, brackets, and braces.",
      "Every opening bracket must have the correct closing bracket."
    ],
    "hints": [
      "Use a stack for opening brackets.",
      "When you encounter a closing bracket, compare it with the top of the stack."
    ],
    "testCases": [
      {
        "input": "s = \"()[]{}\"",
        "expected": "true"
      },
      {
        "input": "s = \"([)]\"",
        "expected": "false"
      },
      {
        "input": "s = \"{[]}\"",
        "expected": "true"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public boolean isValid(String s) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function isValid(s) {\n\n    // Write your solution here\n\n}",
      "python": "def isValid(s):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "longest-palindromic-substring",
    "title": "Longest Palindromic Substring",
    "difficulty": "Medium",
    "topic": "Strings & Stack",
    "pattern": "Expand Around Center",
    "description": "Given a string, return the longest palindromic substring.",
    "examples": [
      {
        "input": "s = \"babad\"",
        "output": "\"bab\""
      }
    ],
    "constraints": [
      "1 <= s.length <= 1000",
      "The string contains letters and digits."
    ],
    "hints": [
      "Every palindrome has a center.",
      "Try expanding around each character and each pair of characters."
    ],
    "testCases": [
      {
        "input": "s = \"babad\"",
        "expected": "\"bab\""
      },
      {
        "input": "s = \"cbbd\"",
        "expected": "\"bb\""
      },
      {
        "input": "s = \"a\"",
        "expected": "\"a\""
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public String longestPalindrome(String s) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function longestPalindrome(s) {\n\n    // Write your solution here\n\n}",
      "python": "def longestPalindrome(s):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "daily-temperatures",
    "title": "Daily Temperatures",
    "difficulty": "Medium",
    "topic": "Strings & Stack",
    "pattern": "Monotonic Stack",
    "description": "Given daily temperatures, return how many days you must wait after each day to get a warmer temperature.",
    "examples": [
      {
        "input": "temperatures = [73,74,75,71,69,72,76,73]",
        "output": "[1,1,4,2,1,1,0,0]"
      }
    ],
    "constraints": [
      "1 <= temperatures.length <= 100000",
      "30 <= temperatures[i] <= 100"
    ],
    "hints": [
      "Keep indices whose warmer day has not been found.",
      "A decreasing stack of temperatures can help find the next warmer day."
    ],
    "testCases": [
      {
        "input": "temperatures = [73,74,75,71,69,72,76,73]",
        "expected": "[1,1,4,2,1,1,0,0]"
      },
      {
        "input": "temperatures = [30,40,50,60]",
        "expected": "[1,1,1,0]"
      },
      {
        "input": "temperatures = [30,60,90]",
        "expected": "[1,1,0]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int[] dailyTemperatures(int[] temperatures) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function dailyTemperatures(temperatures) {\n\n    // Write your solution here\n\n}",
      "python": "def dailyTemperatures(temperatures):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "binary-search",
    "title": "Binary Search",
    "difficulty": "Easy",
    "topic": "Binary Search",
    "pattern": "Binary Search",
    "description": "Given a sorted array of integers and a target value, return the index of the target or -1 if it does not exist.",
    "examples": [
      {
        "input": "nums = [-1,0,3,5,9,12], target = 9",
        "output": "4"
      }
    ],
    "constraints": [
      "The array is sorted in ascending order.",
      "All values are distinct."
    ],
    "hints": [
      "Use left and right boundaries.",
      "Compare the middle element with the target to eliminate half the search space."
    ],
    "testCases": [
      {
        "input": "nums = [-1,0,3,5,9,12], target = 9",
        "expected": "4"
      },
      {
        "input": "nums = [-1,0,3,5,9,12], target = 2",
        "expected": "-1"
      },
      {
        "input": "nums = [5], target = 5",
        "expected": "0"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int search(int[] nums, int target) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function search(nums, target) {\n\n    // Write your solution here\n\n}",
      "python": "def search(nums, target):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "search-insert-position",
    "title": "Search Insert Position",
    "difficulty": "Easy",
    "topic": "Binary Search",
    "pattern": "Binary Search",
    "description": "Given a sorted array and a target value, return the index if the target exists or the index where it should be inserted.",
    "examples": [
      {
        "input": "nums = [1,3,5,6], target = 5",
        "output": "2"
      }
    ],
    "constraints": [
      "The array is sorted in ascending order.",
      "All values are distinct."
    ],
    "hints": [
      "Use binary search.",
      "If the target is not found, the left pointer gives the insertion position."
    ],
    "testCases": [
      {
        "input": "nums = [1,3,5,6], target = 5",
        "expected": "2"
      },
      {
        "input": "nums = [1,3,5,6], target = 2",
        "expected": "1"
      },
      {
        "input": "nums = [1,3,5,6], target = 7",
        "expected": "4"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int searchInsert(int[] nums, int target) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function searchInsert(nums, target) {\n\n    // Write your solution here\n\n}",
      "python": "def searchInsert(nums, target):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "sqrt-x",
    "title": "Sqrt(x)",
    "difficulty": "Easy",
    "topic": "Binary Search",
    "pattern": "Binary Search",
    "description": "Given a non-negative integer x, return the integer square root of x, which is the largest integer whose square is less than or equal to x.",
    "examples": [
      {
        "input": "x = 8",
        "output": "2"
      }
    ],
    "constraints": [
      "0 <= x <= 2^31 - 1",
      "The result must be an integer."
    ],
    "hints": [
      "Search for the answer between 0 and x.",
      "Use binary search and avoid integer overflow when calculating mid * mid."
    ],
    "testCases": [
      {
        "input": "x = 4",
        "expected": "2"
      },
      {
        "input": "x = 8",
        "expected": "2"
      },
      {
        "input": "x = 0",
        "expected": "0"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int mySqrt(int x) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function mySqrt(x) {\n\n    // Write your solution here\n\n}",
      "python": "def mySqrt(x):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "reverse-linked-list",
    "title": "Reverse Linked List",
    "difficulty": "Easy",
    "topic": "Linked List",
    "pattern": "Iteration / Pointers",
    "description": "Given the head of a singly linked list, reverse the list and return the new head.",
    "examples": [
      {
        "input": "head = [1,2,3,4,5]",
        "output": "[5,4,3,2,1]"
      }
    ],
    "constraints": [
      "The number of nodes is between 0 and 5000.",
      "Each node contains an integer."
    ],
    "hints": [
      "Maintain previous and current pointers.",
      "Reverse the next pointer of each node as you traverse the list."
    ],
    "testCases": [
      {
        "input": "head = [1,2,3,4,5]",
        "expected": "[5,4,3,2,1]"
      },
      {
        "input": "head = [1,2]",
        "expected": "[2,1]"
      },
      {
        "input": "head = []",
        "expected": "[]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public ListNode reverseList(ListNode head) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function reverseList(head) {\n\n    // Write your solution here\n\n}",
      "python": "def reverseList(head):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "linked-list-cycle",
    "title": "Linked List Cycle",
    "difficulty": "Easy",
    "topic": "Linked List",
    "pattern": "Fast & Slow Pointers",
    "description": "Given the head of a linked list, determine whether the linked list contains a cycle.",
    "examples": [
      {
        "input": "head = [3,2,0,-4], pos = 1",
        "output": "true"
      }
    ],
    "constraints": [
      "The linked list may contain a cycle.",
      "pos indicates the node where the tail connects."
    ],
    "hints": [
      "Use two pointers moving at different speeds.",
      "If the fast and slow pointers meet, a cycle exists."
    ],
    "testCases": [
      {
        "input": "head = [3,2,0,-4], pos = 1",
        "expected": "true"
      },
      {
        "input": "head = [1,2], pos = 0",
        "expected": "true"
      },
      {
        "input": "head = [1], pos = -1",
        "expected": "false"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public boolean hasCycle(ListNode head) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function hasCycle(head) {\n\n    // Write your solution here\n\n}",
      "python": "def hasCycle(head):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "maximum-depth-of-binary-tree",
    "title": "Maximum Depth of Binary Tree",
    "difficulty": "Easy",
    "topic": "Trees",
    "pattern": "DFS / Recursion",
    "description": "Given the root of a binary tree, return its maximum depth.",
    "examples": [
      {
        "input": "root = [3,9,20,null,null,15,7]",
        "output": "3"
      }
    ],
    "constraints": [
      "The number of nodes is between 0 and 10000.",
      "The tree may be empty."
    ],
    "hints": [
      "The depth of a node is one plus the maximum depth of its children.",
      "Use recursion to perform DFS."
    ],
    "testCases": [
      {
        "input": "root = [3,9,20,null,null,15,7]",
        "expected": "3"
      },
      {
        "input": "root = [1,null,2]",
        "expected": "2"
      },
      {
        "input": "root = []",
        "expected": "0"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int maxDepth(TreeNode root) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function maxDepth(root) {\n\n    // Write your solution here\n\n}",
      "python": "def maxDepth(root):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "binary-tree-level-order-traversal",
    "title": "Binary Tree Level Order Traversal",
    "difficulty": "Medium",
    "topic": "Trees",
    "pattern": "BFS / Queue",
    "description": "Given the root of a binary tree, return its level order traversal from left to right.",
    "examples": [
      {
        "input": "root = [3,9,20,null,null,15,7]",
        "output": "[[3],[9,20],[15,7]]"
      }
    ],
    "constraints": [
      "The number of nodes is between 0 and 2000.",
      "Use BFS to process nodes level by level."
    ],
    "hints": [
      "Use a queue to store nodes waiting to be processed.",
      "Process all nodes currently in the queue before moving to the next level."
    ],
    "testCases": [
      {
        "input": "root = [3,9,20,null,null,15,7]",
        "expected": "[[3],[9,20],[15,7]]"
      },
      {
        "input": "root = [1]",
        "expected": "[[1]]"
      },
      {
        "input": "root = []",
        "expected": "[]"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function levelOrder(root) {\n\n    // Write your solution here\n\n}",
      "python": "def levelOrder(root):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "climbing-stairs",
    "title": "Climbing Stairs",
    "difficulty": "Easy",
    "topic": "Dynamic Programming",
    "pattern": "1D DP",
    "description": "You are climbing a staircase with n steps. Each time you can climb either one or two steps. Return the number of distinct ways to reach the top.",
    "examples": [
      {
        "input": "n = 5",
        "output": "8"
      }
    ],
    "constraints": [
      "1 <= n <= 45"
    ],
    "hints": [
      "The number of ways to reach step n depends on the previous two steps.",
      "This follows the Fibonacci pattern."
    ],
    "testCases": [
      {
        "input": "n = 2",
        "expected": "2"
      },
      {
        "input": "n = 3",
        "expected": "3"
      },
      {
        "input": "n = 5",
        "expected": "8"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int climbStairs(int n) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function climbStairs(n) {\n\n    // Write your solution here\n\n}",
      "python": "def climbStairs(n):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "house-robber",
    "title": "House Robber",
    "difficulty": "Medium",
    "topic": "Dynamic Programming",
    "pattern": "1D DP",
    "description": "Given an array representing money in each house, determine the maximum amount of money you can rob without robbing two adjacent houses.",
    "examples": [
      {
        "input": "nums = [2,7,9,3,1]",
        "output": "12"
      }
    ],
    "constraints": [
      "1 <= nums.length <= 100",
      "0 <= nums[i] <= 400"
    ],
    "hints": [
      "At each house, choose between robbing it or skipping it.",
      "Track the best answer up to the previous two houses."
    ],
    "testCases": [
      {
        "input": "nums = [2,7,9,3,1]",
        "expected": "12"
      },
      {
        "input": "nums = [1,2,3,1]",
        "expected": "4"
      },
      {
        "input": "nums = [2,1,1,2]",
        "expected": "4"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int rob(int[] nums) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function rob(nums) {\n\n    // Write your solution here\n\n}",
      "python": "def rob(nums):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "coin-change",
    "title": "Coin Change",
    "difficulty": "Medium",
    "topic": "Dynamic Programming",
    "pattern": "Unbounded Knapsack / DP",
    "description": "Given an array of coin denominations and a target amount, return the minimum number of coins needed to make that amount. Return -1 if it cannot be made.",
    "examples": [
      {
        "input": "coins = [1,2,5], amount = 11",
        "output": "3"
      }
    ],
    "constraints": [
      "1 <= coins.length <= 12",
      "0 <= amount <= 10000",
      "Each coin denomination is positive."
    ],
    "hints": [
      "Create a DP array where dp[i] represents the minimum coins needed for amount i.",
      "For every amount, try using each available coin."
    ],
    "testCases": [
      {
        "input": "coins = [1,2,5], amount = 11",
        "expected": "3"
      },
      {
        "input": "coins = [2], amount = 3",
        "expected": "-1"
      },
      {
        "input": "coins = [1], amount = 0",
        "expected": "0"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int coinChange(int[] coins, int amount) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function coinChange(coins, amount) {\n\n    // Write your solution here\n\n}",
      "python": "def coinChange(coins, amount):\n\n    # Write your solution here\n\n    pass"
    }
  },

  {
    "id": "number-of-islands",
    "title": "Number of Islands",
    "difficulty": "Medium",
    "topic": "Graphs & Greedy",
    "pattern": "DFS / BFS",
    "description": "Given a 2D grid of land and water, return the number of islands. An island is formed by connected land cells horizontally or vertically.",
    "examples": [
      {
        "input": "grid = [[\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\"],[\"0\",\"0\",\"1\"]]",
        "output": "2"
      }
    ],
    "constraints": [
      "The grid contains '1' for land and '0' for water.",
      "Cells are connected horizontally or vertically.",
      "The grid dimensions are at most 300 by 300."
    ],
    "hints": [
      "Whenever you find unvisited land, start a DFS or BFS.",
      "Mark all connected land cells as visited."
    ],
    "testCases": [
      {
        "input": "grid = [[\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\"],[\"0\",\"0\",\"1\"]]",
        "expected": "2"
      },
      {
        "input": "grid = [[\"1\",\"1\",\"1\"],[\"0\",\"1\",\"0\"],[\"1\",\"1\",\"1\"]]",
        "expected": "1"
      },
      {
        "input": "grid = [[\"0\",\"0\"],[\"0\",\"0\"]]",
        "expected": "0"
      }
    ],
    "starterCode": {
      "java": "class Solution {\n    public int numIslands(char[][] grid) {\n\n        // Write your solution here\n\n    }\n}",
      "javascript": "function numIslands(grid) {\n\n    // Write your solution here\n\n}",
      "python": "def numIslands(grid):\n\n    # Write your solution here\n\n    pass"
    }
  }
];