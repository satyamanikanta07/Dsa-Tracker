// Source: DSA Patterns Master Guide. Row format: "Problem name|E/M/H" + optional "|P" for LeetCode Premium.
// LeetCode links are built from the problem name (see slugify); SLUG lists the names that need a manual slug.
// Not included: the guide has a stray link under Maximum Average Subarray I for
// "Maximum Number of Vowels in a Substring of Given Length". To track it, add
// "Maximum Number of Vowels in a Substring of Given Length|M" to the Sliding Window list.
const RAW = [
  ["Two Pointers", [["", [
    "Two Sum II - Input Array Is Sorted|E", "Valid Palindrome|E", "Reverse String|E",
    "Remove Duplicates from Sorted Array|E", "Move Zeroes|E", "Container With Most Water|M",
    "3Sum|M", "3Sum Closest|M", "Sort Colors|M", "Trapping Rain Water|H"]]]],
  ["Sliding Window", [["", [
    "Maximum Average Subarray I|E", "Best Time to Buy and Sell Stock|E",
    "Longest Substring Without Repeating Characters|M", "Longest Repeating Character Replacement|M",
    "Permutation in String|M", "Find All Anagrams in a String|M", "Minimum Size Subarray Sum|M",
    "Fruit Into Baskets|M", "Minimum Window Substring|H", "Sliding Window Maximum|H"]]]],
  ["Prefix Sum", [["", [
    "Range Sum Query - Immutable|E", "Find Pivot Index|E", "Running Sum of 1d Array|E",
    "Product of Array Except Self|M", "Subarray Sum Equals K|M", "Contiguous Array|M",
    "Range Sum Query 2D - Immutable|M", "Continuous Subarray Sum|M",
    "Maximum Size Subarray Sum Equals k|M|P"]]]],
  ["HashMap", [["", [
    "Two Sum|E", "Valid Anagram|E", "Ransom Note|E", "Group Anagrams|M", "Top K Frequent Elements|M",
    "4Sum II|M", "Longest Consecutive Sequence|M", "Insert Delete GetRandom O(1)|M", "LRU Cache|M",
    "LFU Cache|H", "Copy List with Random Pointer|M"]]]],
  ["HashSet", [["", [
    "Contains Duplicate|E", "Single Number|E", "Intersection of Two Arrays|E", "Happy Number|E",
    "Longest Consecutive Sequence|M", "Linked List Cycle|E", "Word Break II|H"]]]],
  ["Stack", [["", [
    "Valid Parentheses|E", "Min Stack|M", "Evaluate Reverse Polish Notation|M", "Daily Temperatures|M",
    "Next Greater Element I|E", "Asteroid Collision|M", "Decode String|M",
    "Largest Rectangle in Histogram|H", "Trapping Rain Water|H", "Basic Calculator|H"]]]],
  ["Queue, Binary Search, Sorting", [
    ["Queue", [
      "Implement Queue using Stacks|E", "Design Circular Queue|M", "Number of Recent Calls|E",
      "Sliding Window Maximum|H", "Rotting Oranges|M"]],
    ["Binary Search", [
      "Binary Search|E", "Search Insert Position|E", "Find First and Last Position of Element in Sorted Array|M",
      "Search in Rotated Sorted Array|M", "Find Minimum in Rotated Sorted Array|M", "Koko Eating Bananas|M",
      "Capacity To Ship Packages Within D Days|M", "Median of Two Sorted Arrays|H", "Split Array Largest Sum|H"]],
    ["Sorting", [
      "Sort an Array|M", "Merge Intervals|M", "Insert Interval|M", "Non-overlapping Intervals|M",
      "Largest Number|M", "Meeting Rooms II|M|P", "Sort Colors|M"]]]],
  ["Heap (Max/Min)", [["", [
    "Kth Largest Element in an Array|M", "Last Stone Weight|E", "K Closest Points to Origin|M",
    "Top K Frequent Elements|M", "Kth Largest Element in a Stream|E", "Task Scheduler|M",
    "Find Median from Data Stream|H", "Merge k Sorted Lists|H", "The Skyline Problem|H"]]]],
  ["Recursion", [["", [
    "Climbing Stairs|E", "Fibonacci Number|E", "Power of X to the N|M", "Reverse Linked List|E",
    "Merge Two Sorted Lists|E", "Convert Sorted Array to Binary Search Tree|E", "Maximum Depth of Binary Tree|E",
    "Pow(x, n)|M", "Generate Parentheses|M", "Different Ways to Add Parentheses|M",
    "Unique Binary Search Trees II|M"]]]],
  ["Backtracking", [["", [
    "Subsets|M", "Subsets II|M", "Permutations|M", "Permutations II|M", "Combinations|M", "Combination Sum|M",
    "Combination Sum II|M", "Palindrome Partitioning|M", "Letter Combinations of a Phone Number|M",
    "Word Search|M", "N-Queens|H", "N-Queens II|H", "Sudoku Solver|H"]]]],
  ["Linked List (Singly, Doubly, Circular)", [["", [
    "Reverse Linked List|E", "Merge Two Sorted Lists|E", "Linked List Cycle|E", "Linked List Cycle II|M",
    "Middle of the Linked List|E", "Remove Nth Node From End of List|M", "Reorder List|M",
    "Reverse Nodes in k-Group|H", "Swap Nodes in Pairs|M", "Copy List with Random Pointer|M",
    "Design Circular Queue|M", "Design Circular Deque|M", "Flatten a Multilevel Doubly Linked List|M",
    "Design Browser History|M", "LRU Cache|M", "Add Two Numbers|M", "Palindrome Linked List|E"]]]],
  ["Trees (Binary Tree & BST — DFS, BFS, Traversals)", [
    ["Traversal & Basics", [
      "Binary Tree Inorder Traversal|E", "Binary Tree Preorder Traversal|E", "Binary Tree Postorder Traversal|E",
      "Binary Tree Level Order Traversal|M", "Maximum Depth of Binary Tree|E", "Same Tree|E",
      "Symmetric Tree|E", "Invert Binary Tree|E"]],
    ["BST specific", [
      "Validate Binary Search Tree|M", "Insert into a Binary Search Tree|M", "Kth Smallest Element in a BST|M",
      "Lowest Common Ancestor of a BST|M", "Convert Sorted Array to Binary Search Tree|E"]],
    ["Advanced / DFS + BFS combined", [
      "Path Sum|E", "Path Sum II|M", "Binary Tree Maximum Path Sum|H", "Lowest Common Ancestor of a Binary Tree|M",
      "Serialize and Deserialize Binary Tree|H", "Binary Tree Zigzag Level Order Traversal|M",
      "Construct Binary Tree from Preorder and Inorder Traversal|M", "Diameter of Binary Tree|E",
      "Balanced Binary Tree|E"]]]],
  ["Graphs (DFS, BFS, Union-Find, Dijkstra)", [
    ["DFS / BFS fundamentals", [
      "Number of Islands|M", "Flood Fill|E", "Max Area of Island|M", "Clone Graph|M", "Course Schedule|M",
      "Course Schedule II|M", "Pacific Atlantic Water Flow|M", "Rotting Oranges|M", "Word Ladder|H",
      "Walls and Gates|M|P"]],
    ["Union-Find", [
      "Number of Provinces|M", "Graph Valid Tree|M|P", "Redundant Connection|M", "Accounts Merge|M",
      "Number of Islands II|H|P", "Satisfiability of Equality Equations|M"]],
    ["Dijkstra / weighted shortest path", [
      "Network Delay Time|M", "Path with Maximum Probability|M", "Cheapest Flights Within K Stops|M",
      "Swim in Rising Water|H", "Path With Minimum Effort|M",
      "Minimum Cost to Make at Least One Valid Path in a Grid|H"]]]],
  // The guide lists these six groups after Graphs without a parent heading, and gives no difficulties.
  // Difficulties below are LeetCode's.
  ["Greedy", [
    ["Greedy Algorithms", ["Assign Cookies|E", "Lemonade Change|E", "Best Time to Buy and Sell Stock II|M", "Two City Scheduling|M"]],
    ["Interval Scheduling", [
      "Non-overlapping Intervals|M", "Minimum Number of Arrows to Burst Balloons|M", "Merge Intervals|M",
      "Meeting Rooms II|M|P", "Insert Interval|M"]],
    ["Jump Game Family", ["Jump Game|M", "Jump Game II|M", "Gas Station|M"]],
    ["Sorting-based Greedy", ["Task Scheduler|M", "Partition Labels|M", "Queue Reconstruction by Height|M", "Boats to Save People|M"]],
    ["String/Array Greedy with Exchange-Argument Proofs", ["Candy|H", "Remove Duplicate Letters|M", "Remove K Digits|M", "Create Maximum Number|H"]],
    ["Greedy + Heap/Priority Queue", ["Minimum Number of Refueling Stops|H", "IPO|H", "Reorganize String|M"]]]],
  ["Dynamic Programming (1D, 2D, 0/1 Knapsack)", [
    ["1D DP", [
      "Climbing Stairs|E", "House Robber|M", "House Robber II|M", "Maximum Subarray|M", "Coin Change|M",
      "Coin Change II|M", "Longest Increasing Subsequence|M", "Word Break|M", "Decode Ways|M", "Perfect Squares|M"]],
    ["2D DP", [
      "Unique Paths|M", "Unique Paths II|M", "Minimum Path Sum|M", "Longest Common Subsequence|M", "Edit Distance|M",
      "Distinct Subsequences|H", "Interleaving String|M", "Longest Palindromic Substring|M",
      "Palindromic Substrings|M", "Maximal Square|M"]],
    ["0/1 Knapsack", [
      "Partition Equal Subset Sum|M", "Target Sum|M", "Last Stone Weight II|M", "Ones and Zeroes|M",
      "Profitable Schemes|H", "Coin Change II|M"]]]],
];

const SLUG = {
  "Power of X to the N": "powx-n",
  "Lowest Common Ancestor of a BST": "lowest-common-ancestor-of-a-binary-search-tree",
};
const slugify = n => SLUG[n] || n.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/[\s-]+/g, "-");

const DSA = RAW.map(([t, groups]) => ({
  t,
  g: groups.map(([n, items]) => ({
    n,
    i: items.map(s => {
      const [name, d, p] = s.split("|");
      return { name, id: slugify(name), d, prem: p === "P" };
    }),
  })),
}));
