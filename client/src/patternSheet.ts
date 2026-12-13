import groupedSheet from './patternSheet.json';

export const patternSheet = groupedSheet as unknown as [string, [string, string[]][]][];

export type CatalogProblem = {
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  pattern: string;
  topic: string;
  slug: string;
};

const easy = new Set(['Reverse a String', 'Valid Palindrome', 'Maximum Sum Subarray of Size K', 'Max Consecutive ones', 'Find Pivot Index', 'Binary Search', 'Sqrt(x)', 'Search Insert Position', 'Find kth rotation', 'Count Occurrences', 'Ceiling in a Sorted Array', 'Floor in a Sorted Array', 'Design Circular Queue', 'Design Circular Deque', 'Implement Queue using Array', 'Factorial of N', 'Print 1 to N / N to 1', 'Check Palindrome (Recursive)', 'Fibonacci Number', 'Climbing Stairs', 'Merge Sort', 'Binary Search (Recursive)', 'Search in Linked List', 'Middle of the Linked List', 'Linked List Cycle', 'Reverse a Linked List', 'Merge Two Sorted Lists', 'Remove Duplicates from Sorted List', 'Implement Doubly Linked List', 'Majority Element', 'Same Tree Check (DFS variant)', 'Symmetric Tree', 'Maximum Depth of Binary Tree', 'Minimum Depth of Binary Tree', 'Path Sum', 'Invert Binary Tree', 'Flood Fill', 'Keys and Rooms', 'Course Schedule', 'Minimum Cost to Connect Sticks', 'Subsets', 'Subsets II', 'Combination Sum', 'Permutations', 'Generate Parentheses', 'Jump Game', 'House Robber', 'Word Break', 'Missing Number', 'Power of Two', 'Single Number']);
const hard = new Set(['Trapping Rain Water', 'Sliding Window Maximum', 'Minimum Window Substring', 'Substring with Concatenation of All Words', 'Median of Two Sorted Arrays', 'Capacity To Ship Packages Within D Days', 'Split Array Largest Sum', 'Largest Rectangle in Histogram', 'Maximal Rectangle', 'Create Maximum Number', 'Reverse Nodes in k-Group', 'LFU Cache', 'Binary Tree Maximum Path Sum', 'Serialize and Deserialize Binary Tree', 'Word Ladder', 'Shortest Path Visiting All Nodes', 'Alien Dictionary', 'Swim in Rising Water', 'Find Median from Data Stream', 'N-Queens', 'Sudoku Solver', 'Word Search II', 'Expression Add Operators', 'Regular Expression Matching', 'Edit Distance', 'Scramble String', 'Burst Balloons', 'Minimum Cost to Merge Stones', 'Binary Tree Cameras', 'Best Time to Buy and Sell Stock IV']);
const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const seen = new Map<string, number>();

export const patternSheetProblems: CatalogProblem[] = patternSheet.flatMap(([topic, groups]) => groups.flatMap(([pattern, titles]) => titles.map(title => {
  const key = slugify(title), duplicate = seen.get(key) || 0;
  seen.set(key, duplicate + 1);
  return { title, difficulty: easy.has(title) ? 'Easy' : hard.has(title) ? 'Hard' : 'Medium', pattern, topic, slug: duplicate ? `${key}-${slugify(topic)}-${slugify(pattern)}` : key };
})));
