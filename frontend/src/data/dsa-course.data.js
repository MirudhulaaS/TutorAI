(function () {
  'use strict';

  angular
    .module('dsaTutorApp')
    .constant('DSA_COURSE_DATA', {
      title: 'DSA Learning Roadmap',
      subtitle: 'Pattern-first curriculum for working software developers (Coursera-aligned)',
      cadenceTip: '60–90 min/day • Learn the pattern first • State edge cases & complexity out loud',
      modules: [
        {
          id: 'phase-1',
          phaseLabel: 'MODULE 1 · Week 1',
          title: 'Complexity and Algorithmic Foundations',
          description: 'Asymptotic notation, amortized analysis, space trade-offs, and standard library mastery.',
          weight: 1,
          orderIndex: 1,
          chapters: [
            {
              id: 'ch-1-1',
              moduleId: 'phase-1',
              orderIndex: 1,
              isIntro: true,
              title: 'Asymptotic Analysis & Runtimes',
              duration: '45 min',
              topics: ['Big-O, Θ, Ω', 'Amortized O(1)', 'Auxiliary vs Total Space', 'Master Theorem'],
              summary: 'Reason formally about worst-case, tight, and amortized bounds alongside real memory footprints.',
              learningObjectives: [
                'Distinguish Big-O (upper bound), Big-Omega (lower bound), and Big-Theta (tight bound) using growth rates.',
                'Calculate amortized O(1) cost for dynamic array resizing and hash table rehashing using the aggregate method.',
                'Separate auxiliary space (working memory + call stack) from total space in iterative and recursive code.',
                'Estimate whether an algorithm will pass within a 1-second time limit given input constraint n.'
              ],
              sections: [
                {
                  heading: '1. Formal Asymptotic Notation: O, Θ, and Ω',
                  paragraphs: [
                    'Asymptotic analysis measures how an algorithm’s resource usage scales as input size n approaches infinity, ignoring hardware constants and lower-order terms. Formally, f(n) = O(g(n)) if there exist positive constants c and n₀ such that f(n) ≤ c · g(n) for all n ≥ n₀.',
                    'Big-Omega (Ω) defines an asymptotic lower bound (at least this fast/slow), while Big-Theta (Θ) defines a tight bound when both O and Ω hold. In everyday engineering and coding interviews, people often say "O(n log n)" when they technically mean Θ(n log n) in the worst or average case.'
                  ],
                  workedExample: {
                    title: 'Dropping Constants & Lower-Order Terms',
                    walkthrough: 'Suppose a function runs 3n² + 12n + 50 operations. For n ≥ 12, 12n ≤ n² and 50 ≤ n², so 3n² + 12n + 50 ≤ 5n². Thus the tight asymptotic bound is Θ(n²).'
                  }
                },
                {
                  heading: '2. Common Runtimes & Practical Input Limits',
                  bullets: [
                    'O(1) Constant — Array index lookup, hash table probe (avg), stack push/pop. Handles any n.',
                    'O(log n) Logarithmic — Binary search, balanced BST lookup, heap sift. For n = 10⁹, log₂(n) ≈ 30 steps.',
                    'O(n) Linear — Single pass, two pointers, sliding window, Kadane’s algorithm. Safe up to n ≈ 10⁷–10⁸.',
                    'O(n log n) Linearithmic — Merge Sort, Heap Sort, sorting + sweep-line. Safe up to n ≈ 10⁵–10⁶.',
                    'O(n²) Quadratic — Nested pair loops, naive DP. Safe only up to n ≈ 2,000–5,000.',
                    'O(2ⁿ) & O(n!) — Unpruned subsets (n ≤ 20) and permutations (n ≤ 10).'
                  ]
                },
                {
                  heading: '3. Amortized Complexity & Auxiliary vs. Total Space',
                  paragraphs: [
                    'A worst-case bound on a single operation can be overly pessimistic when expensive operations happen rarely. Dynamic arrays (Python list, Java ArrayList, C++ std::vector) double capacity when full: a single append at capacity 2ᵏ copies 2ᵏ elements, but across n appends total copies are 1 + 2 + 4 + ... + n < 2n, giving O(2n / n) = O(1) amortized time per append.',
                    'Always separate Auxiliary Space (extra memory allocated by your algorithm, including recursion stack frames) from Total Space (which includes the input array/graph). An in-place sort uses O(1) or O(log n) auxiliary space even though the input takes O(n) total space.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'Dynamic Array Append', best: 'O(1)', average: 'O(1)', worst: 'O(n) resize', space: 'O(n) total' },
                { name: 'Binary Search', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1) iter / O(log n) rec' },
                { name: 'Merge Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n) auxiliary' }
              ],
              codeExample: {
                language: 'python',
                title: 'Auxiliary Space: O(1) iterative vs O(n) recursive call stack',
                code: 'def sum_iterative(nums):\n    total = 0          # O(1) auxiliary space\n    for x in nums:\n        total += x\n    return total\n\ndef sum_recursive(nums, i=0):\n    if i == len(nums):\n        return 0\n    # Each recursive call pushes a frame onto the call stack -> O(n) auxiliary space\n    return nums[i] + sum_recursive(nums, i + 1)'
              },
              realWorldApps: [
                'Database query planners compare O(n) sequential table scans against O(log n) B-tree index lookups.',
                'Service SLAs: an O(n²) endpoint works fine in staging with 100 rows, then times out in production at 50,000 rows.'
              ],
              pitfalls: [
                'Forgetting hidden O(n) operations inside loops (e.g., string concatenation in immutable-string languages or `list.pop(0)` in Python).',
                'Confusing O(V + E) graph complexity with O(V) when E can be up to V².'
              ],
              courseraRef: 'Coursera Alignment: Stanford "Divide and Conquer, Sorting and Searching, and Randomized Algorithms" (Week 1: Asymptotic Analysis) & UC San Diego "Algorithmic Toolbox" (Week 1–2).',
              gfgRef: 'Analysis of Algorithms — Asymptotic Notations (O, Ω, Θ) & Time/Space Complexity.',
              practiceProblems: [
                { title: 'Count Digits & Prime Check (Sieve of Eratosthenes)', pattern: 'O(n log log n) math & complexity analysis', difficulty: 'Easy' },
                { title: 'Analysis of Nested & Logarithmic Loops', pattern: 'Tight bound Θ() derivation', difficulty: 'Easy' }
              ],
              questions: [
                {
                  prompt: 'A dynamic array doubles its capacity whenever it is full. What is the amortized time complexity of a single append operation over n appends?',
                  options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                  correctIndex: 0,
                  explanation: 'Resizes happen at powers of 2 (1, 2, 4, ..., n), so total copy work is < 2n across n appends, averaging O(1) per append.'
                },
                {
                  prompt: 'Which metric excludes the memory occupied by the input array itself and only counts extra allocations and call stack frames?',
                  options: ['Total space complexity', 'Auxiliary space complexity', 'Amortized space', 'Cache footprint'],
                  correctIndex: 1,
                  explanation: 'Auxiliary space measures extra working memory used by the algorithm, including recursion stack frames.'
                },
                {
                  prompt: 'You have an input size of n = 200,000 and a 1-second time budget (~10⁸ basic ops). Which worst-case complexity is most likely to time out?',
                  options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
                  correctIndex: 2,
                  explanation: 'n² = 4 × 10¹⁰ operations, far exceeding ~10⁸ ops/sec, whereas n log₂ n ≈ 3.5 × 10⁶ easily passes.'
                },
                {
                  prompt: 'What is the auxiliary space complexity of a recursive DFS on a balanced binary tree of n nodes?',
                  options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                  correctIndex: 1,
                  explanation: 'Recursion depth equals the height of the tree, which is O(log n) for a balanced binary tree.'
                }
              ]
            },
            {
              id: 'ch-1-2',
              moduleId: 'phase-1',
              orderIndex: 2,
              isIntro: false,
              title: 'Language & Standard Library Mastery',
              duration: '35 min',
              topics: ['Collections', 'Custom Comparators', 'Heaps & Deques', 'Recursion Limits'],
              summary: 'Eliminate implementation bugs by mastering built-in containers, comparators, heaps, and stack limits.',
              learningObjectives: [
                'Select the right standard-library container for O(1) queue/deque, O(1) hash lookup, and O(log n) priority queue operations.',
                'Write bug-free multi-key sort comparators in your primary language.',
                'Identify language-specific performance traps such as string immutability and recursion depth limits.'
              ],
              sections: [
                {
                  heading: '1. Core Standard Library Primitives',
                  paragraphs: [
                    'In real engineering and timed assessments, re-implementing a hash map or binary heap from scratch wastes time and introduces bugs. Instead, master the exact API and complexity guarantees of your primary language’s standard library.',
                    'Know five primitives cold: (1) dynamic array, (2) hash map & hash set, (3) double-ended queue (`deque`), (4) priority queue / heap, and (5) custom sorting comparator.'
                  ]
                },
                {
                  heading: '2. Language-Specific Traps to Avoid',
                  bullets: [
                    'Python: `heapq` is a min-heap only (negate values or use `( -priority, item )` for max-heap); `list.pop(0)` is O(n) — always use `collections.deque.popleft()`; default recursion limit is 1000 (`sys.setrecursionlimit`).',
                    'JavaScript/TypeScript: `[10, 2, 1].sort()` sorts lexicographically as `["1", "10", "2"]` unless you pass `(a, b) => a - b`; `Array.shift()` is O(n).',
                    'Java: `Arrays.sort(int[])` uses Dual-Pivot Quicksort (O(n²) worst-case on adversarial inputs), whereas `Collections.sort` uses TimSort (guaranteed O(n log n)). Prefer `ArrayDeque` over `Stack`.',
                    'C++: `std::priority_queue` is a max-heap by default; `std::unordered_map` can suffer O(n) hash-collision attacks without a custom splitmix64 hash.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'deque.append / popleft', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' },
                { name: 'list.pop(0) / arr.shift()', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
                { name: 'heapq.heappush / heappop', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(n)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Idiomatic Python: custom sort key, max-heap, and O(1) deque',
                code: 'import heapq\nfrom collections import deque\n\n# 1. Multi-key sort: end time ascending, start time descending\nintervals.sort(key=lambda x: (x[1], -x[0]))\n\n# 2. Simulate max-heap with negated priorities\nmax_heap = []\nheapq.heappush(max_heap, -42)\nlargest = -heapq.heappop(max_heap)\n\n# 3. O(1) BFS queue\nq = deque([0])\nnode = q.popleft()'
              },
              realWorldApps: [
                'Using `deque` instead of `list.pop(0)` in Python BFS/worker queues avoids accidental O(n²) degradation under load.',
                'TimSort (Python & Java objects) exploits already-sorted runs in real-world data for near-O(n) performance.'
              ],
              pitfalls: [
                'Building strings inside a loop with `+=` in Java/Python/JS creates O(n²) copies — use a list/StringBuilder and `join` instead.',
                'Putting mutable lists as dictionary keys or set elements (unhashable) instead of tuples.'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Data Structures" (Week 1–2) & Princeton "Algorithms, Part I" (Elementary Sorts & Priority Queues).',
              gfgRef: 'Language-Specific DSA Tracks — C++ STL, Java Collections, Python Built-ins.',
              practiceProblems: [
                { title: 'Sort Intervals / Pairs with Custom Comparator', pattern: 'Multi-key comparator sorting', difficulty: 'Easy' },
                { title: 'Implement Queue using Collections Deque', pattern: 'O(1) enqueue & dequeue', difficulty: 'Easy' }
              ],
              questions: [
                {
                  prompt: 'In JavaScript, what does `[10, 2, 1].sort()` return without a comparator function?',
                  options: ['[1, 2, 10]', '[1, 10, 2]', '[10, 2, 1]', 'Throws a TypeError'],
                  correctIndex: 1,
                  explanation: 'Without a comparator, `Array.prototype.sort()` converts elements to strings and sorts in UTF-16 lexicographical order: "1", "10", "2".'
                },
                {
                  prompt: 'Why should you use `collections.deque` instead of a Python `list` for a FIFO queue?',
                  options: [
                    '`deque` supports random indexing in O(1)',
                    '`deque.popleft()` is O(1), whereas `list.pop(0)` is O(n)',
                    '`deque` uses less memory for small lists',
                    '`list` cannot store integers'
                  ],
                  correctIndex: 1,
                  explanation: 'Removing index 0 from a dynamic array shifts all remaining elements left in O(n) time; a doubly-linked block deque pops from either end in O(1).'
                },
                {
                  prompt: 'In Python, what happens if a recursive DFS exceeds ~1,000 nested calls by default?',
                  options: [
                    'It automatically switches to iteration',
                    'It raises `RecursionError`',
                    'It silently returns None',
                    'It doubles the heap size'
                  ],
                  correctIndex: 1,
                  explanation: 'CPython caps recursion depth (default 1000) to prevent C stack overflow, raising `RecursionError`.'
                }
              ]
            }
          ]
        },
        {
          id: 'phase-2',
          phaseLabel: 'MODULE 2 · Weeks 2–3',
          title: 'Linear Structures, Hashing & Core Patterns',
          description: 'Arrays, hashing internals, two pointers, sliding windows, linked lists, monotonic stacks, and deques.',
          weight: 2,
          orderIndex: 2,
          chapters: [
            {
              id: 'ch-2-1',
              moduleId: 'phase-2',
              orderIndex: 1,
              isIntro: false,
              title: 'Arrays, Strings & Hashing',
              duration: '50 min',
              topics: ['Prefix Sums', 'Difference Arrays', '2D Matrix Rotation', 'Hash Collisions & Load Factor'],
              summary: 'Turn O(n²) range queries into O(1) lookups with prefix sums and understand hash table internals.',
              learningObjectives: [
                'Precompute 1D and 2D prefix sums to answer arbitrary subarray sum queries in O(1).',
                'Combine prefix sums with a hash map to count subarrays matching a target sum in O(n).',
                'Use difference arrays to apply k range-update operations in O(n + k) total time.',
                'Explain separate chaining vs. open addressing, load factor, and amortized O(1) rehashing.'
              ],
              sections: [
                {
                  heading: '1. Prefix Sums & Subarray Invariants',
                  paragraphs: [
                    'A prefix sum array `pref` of length `n + 1` stores `pref[i] = sum(nums[0..i-1])` with `pref[0] = 0`. Any contiguous range sum `sum(nums[L..R])` equals `pref[R + 1] - pref[L]` in O(1) time.',
                    'When elements can be negative (so sliding window fails), combine prefix sums with a hash map `seen[prefix_sum] = count`. At index `j`, any earlier index `i` with `pref[i] == pref[j] - k` defines a subarray `(i..j]` summing to `k`.'
                  ],
                  workedExample: {
                    title: 'Subarray Sum Equals K on [1, 2, 3, -1, 1], k = 3',
                    walkthrough: 'Initialize seen = {0: 1}. Prefix sums: 1 (need -2: 0), 3 (need 0: +1 -> count=1), 6 (need 3: +1 -> count=2), 5 (need 2: 0), 6 (need 3: +1 -> count=3). Total = 3 subarrays ([1,2], [3], [3,-1,1]).'
                  }
                },
                {
                  heading: '2. Difference Arrays & 2D Matrix Rotation',
                  bullets: [
                    'Difference Array: To add `val` to every element in `[L, R]`, do `diff[L] += val` and `diff[R + 1] -= val` in O(1), then take a single prefix sum at the end.',
                    'In-place 90° Clockwise Matrix Rotation: Transpose the matrix (`matrix[i][j] <-> matrix[j][i]`), then reverse each row. O(n²) time, O(1) auxiliary space.',
                    'String Pattern Searching: Naive O(n·m) vs. KMP (prefix-function LPS array) and Rabin-Karp (rolling hash) for O(n + m) substring search.'
                  ]
                },
                {
                  heading: '3. Hash Tables: Collisions, Load Factor & Rehashing',
                  paragraphs: [
                    'A hash table maps keys via a hash function `h(key) % capacity` into an array of buckets. Collisions occur when distinct keys map to the same bucket and are resolved via Separate Chaining (linked list/balanced tree per bucket) or Open Addressing (linear/quadratic probing).',
                    'The load factor `α = entries / buckets` governs performance. When `α` exceeds a threshold (typically 0.75), the table allocates 2× buckets and rehashes all entries in O(n), keeping average lookup/insert at O(1) amortized.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'Prefix Sum Query [L, R]', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n) precompute' },
                { name: 'Hash Map Lookup/Insert', best: 'O(1)', average: 'O(1)', worst: 'O(n) collisions', space: 'O(n)' },
                { name: 'Difference Array Range Add', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(n)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Subarray Sum Equals K (O(n) Prefix Sum + Hash Map)',
                code: 'def subarray_sum(nums, k):\n    count = 0\n    prefix = 0\n    seen = {0: 1}  # empty prefix has sum 0\n    for x in nums:\n        prefix += x\n        count += seen.get(prefix - k, 0)\n        seen[prefix] = seen.get(prefix, 0) + 1\n    return count'
              },
              realWorldApps: [
                'Distributed caches (Redis, Memcached) and database hash indexes rely on uniform hashing and load-factor management.',
                'Time-series analytics dashboards use prefix sums for instant rolling-window aggregations.'
              ],
              pitfalls: [
                'Forgetting `seen = {0: 1}` misses subarrays starting at index 0.',
                'Using sliding window on arrays with negative numbers (shrinking the window is no longer monotonic).'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Data Structures" (Week 3: Hash Tables) & Princeton "Algorithms, Part I" (Hash Tables).',
              gfgRef: 'Arrays, Strings & Hashing — Prefix Sums, Kadane’s Algorithm, Matrix Rotation & Collision Handling.',
              practiceProblems: [
                { title: 'Kadane’s Algorithm (Maximum Subarray Sum)', pattern: 'Linear O(n) prefix/running state', difficulty: 'Medium' },
                { title: 'Subarray with Given Sum / Sum Equals K', pattern: 'Prefix Sum + Hash Map', difficulty: 'Medium' },
                { title: 'KMP Pattern Searching', pattern: 'LPS array O(n + m)', difficulty: 'Hard' }
              ],
              questions: [
                {
                  prompt: 'Why does a hash table trigger rehashing when its load factor exceeds a threshold (e.g., 0.75)?',
                  options: [
                    'To sort keys alphabetically',
                    'To keep collision chains short and preserve O(1) average lookup',
                    'To reduce total memory usage',
                    'To eliminate the need for a hash function'
                  ],
                  correctIndex: 1,
                  explanation: 'High load factors increase collisions, degrading lookup toward O(n). Resizing restores O(1) average lookup.'
                },
                {
                  prompt: 'Which two in-place operations rotate an N×N matrix 90 degrees clockwise?',
                  options: [
                    'Reverse columns, then reverse rows',
                    'Transpose the matrix, then reverse each row',
                    'Transpose the matrix, then reverse each column',
                    'Shift all elements right by N'
                  ],
                  correctIndex: 1,
                  explanation: 'Transposing swaps `(r, c) -> (c, r)`, and reversing each row maps `(c, r) -> (c, N - 1 - r)`, which is a 90° clockwise rotation.'
                },
                {
                  prompt: 'Why is `seen = {0: 1}` initialized before iterating in Subarray Sum Equals K?',
                  options: [
                    'To avoid division by zero',
                    'To count subarrays that start at index 0 where `prefix == k`',
                    'To handle empty arrays',
                    'To sort prefix sums'
                  ],
                  correctIndex: 1,
                  explanation: 'If `prefix == k` at index `j`, `prefix - k == 0` must be present once in `seen` to count `nums[0..j]`.'
                }
              ]
            },
            {
              id: 'ch-2-2',
              moduleId: 'phase-2',
              orderIndex: 2,
              isIntro: false,
              title: 'Two Pointers & Sliding Window',
              duration: '50 min',
              topics: ['Opposite-End Pointers', 'Fast & Slow Pointers', 'Fixed Window', 'Variable Window'],
              summary: 'Collapse O(n²) pair and contiguous subarray searches into single-pass O(n) pointer invariants.',
              learningObjectives: [
                'Apply opposite-end two pointers to sorted pair/triplet problems and in-place partitioning.',
                'Use Floyd’s fast-and-slow pointers to detect cycles and find midpoints in O(1) space.',
                'Distinguish fixed-size windows from dynamic (expand-and-shrink) sliding windows.'
              ],
              sections: [
                {
                  heading: '1. Opposite-End & Fast-Slow Two Pointers',
                  bullets: [
                    'Opposite-End Pointers: Place `left = 0, right = n - 1` on sorted arrays (Two Sum II, 3Sum, Container With Most Water). Because the array is sorted, comparing `nums[left] + nums[right]` to `target` deterministically eliminates either `left` or `right` in O(1).',
                    'Fast-and-Slow Pointers: Move `slow` by 1 step and `fast` by 2 steps. Used to find the middle of a linked list, detect cycles, and find the cycle entry point in O(1) auxiliary space.'
                  ]
                },
                {
                  heading: '2. Fixed vs. Dynamic Sliding Window',
                  paragraphs: [
                    'A Fixed Sliding Window maintains a constant length `k`: add `nums[i]`, remove `nums[i - k]`, and update the answer once `i >= k - 1`.',
                    'A Dynamic (Variable-Size) Sliding Window expands `right` to include elements until a constraint breaks (or is satisfied), then advances `left` until the window invariant is restored. Because neither `left` nor `right` ever moves backward, each element is visited at most twice -> O(n) total time.'
                  ],
                  workedExample: {
                    title: 'Minimum Size Subarray Sum >= Target (All Positive Numbers)',
                    walkthrough: 'Expand `right` adding to `window_sum`. Whenever `window_sum >= target`, record `right - left + 1`, subtract `nums[left]`, and increment `left` to shrink as much as possible.'
                  }
                }
              ],
              complexityTable: [
                { name: 'Opposite-End (sorted)', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
                { name: 'Variable Sliding Window', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(k) window state' },
                { name: '3Sum (Sort + Two Pointers)', best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1) aux' }
              ],
              codeExample: {
                language: 'python',
                title: 'Longest Substring Without Repeating Characters (Variable Window)',
                code: 'def length_of_longest_substring(s):\n    last_seen = {}\n    left = best = 0\n    for right, ch in enumerate(s):\n        # Jump left past previous occurrence if inside current window\n        if ch in last_seen and last_seen[ch] >= left:\n            left = last_seen[ch] + 1\n        last_seen[ch] = right\n        best = max(best, right - left + 1)\n    return best'
              },
              realWorldApps: [
                'Network rate limiters (sliding window log/counter) track requests in the last T seconds.',
                'Streaming telemetry anomaly detection computes rolling averages/maxima over fixed time windows.'
              ],
              pitfalls: [
                'Forgetting `last_seen[ch] >= left` in substring problems, which would move `left` backward.',
                'Skipping duplicate-skipping logic in 3Sum, producing duplicate triplets.'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Algorithmic Toolbox" (Greedy/Two-Pointer warmups) & Stanford "Algorithms" (Linear-time scans).',
              gfgRef: 'Two Pointers & Sliding Window Technique on Arrays and Strings.',
              practiceProblems: [
                { title: 'Trapping Rain Water', pattern: 'Opposite-end Two Pointers O(n) time, O(1) space', difficulty: 'Hard' },
                { title: 'Longest Substring Without Repeating Characters', pattern: 'Dynamic Sliding Window', difficulty: 'Medium' },
                { title: 'Detect Loop in Linked List (Floyd’s Cycle)', pattern: 'Fast & Slow Pointers', difficulty: 'Easy' }
              ],
              questions: [
                {
                  prompt: 'In a variable-size sliding window where both `left` and `right` only move forward, what is the worst-case time complexity?',
                  options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
                  correctIndex: 1,
                  explanation: 'Each element is entered by `right` once and exited by `left` at most once, giving O(2n) = O(n).'
                },
                {
                  prompt: 'Why does the variable-size sliding window for "Minimum Subarray Sum >= Target" require all numbers to be positive?',
                  options: [
                    'Negative numbers cannot be stored in arrays',
                    'With negative numbers, shrinking the window does not monotonically decrease the sum',
                    'Positive numbers guarantee O(1) space',
                    'Sorting is required otherwise'
                  ],
                  correctIndex: 1,
                  explanation: 'Sliding window shrinking assumes removing `nums[left]` monotonically reduces the sum (or relaxes the constraint); negative values break that invariant.'
                },
                {
                  prompt: 'In Floyd’s cycle detection, if `fast` moves 2 steps and `slow` moves 1 step, what happens when a cycle exists?',
                  options: [
                    'They never meet',
                    'They are guaranteed to meet inside the cycle',
                    'They meet at the head of the list',
                    'They require O(n) extra space'
                  ],
                  correctIndex: 1,
                  explanation: 'Inside the cycle, `fast` closes the gap to `slow` by 1 node per step, guaranteeing a collision.'
                }
              ]
            },
            {
              id: 'ch-2-3',
              moduleId: 'phase-2',
              orderIndex: 3,
              isIntro: false,
              title: 'Linked Lists, Stacks & Queues',
              duration: '50 min',
              topics: ['Pointer Reversal', 'LRU Cache', 'Monotonic Stack', 'Monotonic Deque'],
              summary: 'Master pointer manipulation, O(1) LRU caches, monotonic stacks, and sliding window deques.',
              learningObjectives: [
                'Reverse linked lists, detect/locate cycles, and merge sorted lists cleanly using dummy sentinel nodes.',
                'Design an O(1) `get`/`put` LRU Cache combining a Hash Map and a Doubly Linked List.',
                'Use monotonic stacks to solve Next Greater Element and Histogram problems in O(n).',
                'Use a monotonic deque to compute Sliding Window Maximum in O(n) total time.'
              ],
              sections: [
                {
                  heading: '1. Linked Lists & LRU Cache Design',
                  paragraphs: [
                    'Use a dummy sentinel node (`dummy = ListNode(0)`) whenever the head of a linked list might change (merging, removing nodes, partitioning) to eliminate null-head special cases.',
                    'An LRU (Least Recently Used) Cache requires O(1) lookup and O(1) eviction of the oldest item. A Hash Map (`key -> Node`) provides O(1) lookup, while a Doubly Linked List with sentinel `head` and `tail` nodes provides O(1) node removal and move-to-front.'
                  ]
                },
                {
                  heading: '2. Monotonic Stacks & Monotonic Deques',
                  paragraphs: [
                    'A monotonic stack maintains elements in strictly increasing or decreasing order. Before pushing `nums[i]`, pop all elements that violate the monotonic order — each popped element has just found its Next Greater (or Smaller) Element!',
                    'A monotonic deque extends this to sliding windows: pop smaller elements from the back (they can never be the window maximum) and pop out-of-window indices from the front.'
                  ],
                  workedExample: {
                    title: 'Next Greater Element on [2, 1, 5, 3]',
                    walkthrough: 'Push idx 0 (2). 1 < 2 -> push idx 1 (1). 5 > 1 -> pop 1 (ans=5); 5 > 2 -> pop 0 (ans=5); push idx 2 (5). 3 < 5 -> push idx 3 (3). Result: [5, 5, -1, -1].'
                  }
                }
              ],
              complexityTable: [
                { name: 'LRU Cache get / put', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(capacity)' },
                { name: 'Monotonic Stack (Next Greater)', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(n)' },
                { name: 'Sliding Window Max (Deque)', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(k)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Sliding Window Maximum in O(n) with Monotonic Decreasing Deque',
                code: 'from collections import deque\n\ndef max_sliding_window(nums, k):\n    dq = deque()  # stores indices with decreasing values\n    res = []\n    for i, val in enumerate(nums):\n        if dq and dq[0] <= i - k:\n            dq.popleft()  # evict out-of-window front\n        while dq and nums[dq[-1]] <= val:\n            dq.pop()      # maintain decreasing order\n        dq.append(i)\n        if i >= k - 1:\n            res.append(nums[dq[0]])\n    return res'
              },
              realWorldApps: [
                'CPU page replacement, CDN edge caching, and Redis `maxmemory-policy allkeys-lru` use LRU/approximated-LRU structures.',
                'Compiler expression parsers and balanced-tag validators rely on stacks.'
              ],
              pitfalls: [
                'Storing values instead of indices in a monotonic deque/stack — indices let you check window expiration (`dq[0] <= i - k`) and compute widths.',
                'Forgetting to update both `prev` and `next` pointers in a doubly linked list during LRU eviction.'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Data Structures" (Week 1: Basic Data Structures — Linked Lists, Stacks, Queues) & Princeton "Algorithms, Part I" (Stacks and Queues).',
              gfgRef: 'Linked Lists (Singly, Doubly, Circular), Stacks, Queues & Monotonic Deques.',
              practiceProblems: [
                { title: 'LRU Cache Implementation', pattern: 'Hash Map + Doubly Linked List', difficulty: 'Medium' },
                { title: 'Next Greater Element & Stock Span', pattern: 'Monotonic Stack O(n)', difficulty: 'Medium' },
                { title: 'Sliding Window Maximum', pattern: 'Monotonic Deque O(n)', difficulty: 'Hard' }
              ],
              questions: [
                {
                  prompt: 'Which two data structures combine to implement an LRU Cache with O(1) `get` and `put`?',
                  options: [
                    'Binary Search Tree + Stack',
                    'Hash Map + Doubly Linked List',
                    'Min-Heap + Array',
                    'Trie + Queue'
                  ],
                  correctIndex: 1,
                  explanation: 'The Hash Map gives O(1) key lookup to the node, and the Doubly Linked List gives O(1) move-to-front and tail eviction.'
                },
                {
                  prompt: 'Why do we store indices rather than raw values in the Sliding Window Maximum deque?',
                  options: [
                    'Indices take less memory',
                    'So we can check if the front element has fallen outside the `[i - k + 1, i]` window',
                    'Values cannot be compared',
                    'Deques only accept integers'
                  ],
                  correctIndex: 1,
                  explanation: 'Knowing the index `dq[0]` lets us evict it in O(1) as soon as `dq[0] <= i - k`.'
                },
                {
                  prompt: 'What is the amortized time per element for a monotonic stack processing an array of length n?',
                  options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
                  correctIndex: 0,
                  explanation: 'Each element is pushed once and popped at most once, so total work is O(n), or O(1) amortized per element.'
                }
              ]
            }
          ]
        },
        {
          id: 'phase-3',
          phaseLabel: 'MODULE 3 · Weeks 4–5',
          title: 'Searching, Sorting & Recursion',
          description: 'Comparison vs non-comparison sorts, binary search on answer, and backtracking.',
          weight: 2,
          orderIndex: 3,
          chapters: [
            {
              id: 'ch-3-1',
              moduleId: 'phase-3',
              orderIndex: 1,
              isIntro: false,
              title: 'Sorting Algorithms & Trade-offs',
              duration: '40 min',
              topics: ['Merge Sort', 'Quick Sort', 'Heap Sort', 'Stability', 'Counting & Radix Sort'],
              summary: 'Choose the right sort based on stability, worst-case guarantees, cache locality, and bounded keys.',
              learningObjectives: [
                'Compare Merge Sort, Quick Sort, and Heap Sort across worst-case time, auxiliary space, and stability.',
                'Explain why comparison-based sorting has an Ω(n log n) lower bound.',
                'Apply Counting Sort and Radix Sort when keys are bounded integers.'
              ],
              sections: [
                {
                  heading: '1. Merge Sort vs. Quick Sort vs. Heap Sort',
                  bullets: [
                    'Merge Sort: Divide-and-conquer, guaranteed O(n log n) worst-case, stable (preserves relative order of equal keys), requires O(n) auxiliary space on arrays (O(1) extra links on linked lists). Ideal for external disk sorting.',
                    'Quick Sort: O(n log n) average, O(log n) stack space, excellent CPU cache locality, unstable. Worst-case O(n²) occurs on already-sorted inputs with naive pivot selection — mitigated by random pivot or median-of-three.',
                    'Heap Sort: O(n log n) worst-case, O(1) auxiliary space, unstable, poorer cache locality due to jumping across array indices.'
                  ]
                },
                {
                  heading: '2. Breaking Ω(n log n) with Non-Comparison Sorts',
                  paragraphs: [
                    'Any comparison-based sort forms a decision tree with n! leaves, requiring at least log₂(n!) = Ω(n log n) comparisons in the worst case.',
                    'When keys are integers in a bounded range `[0..k]`, Counting Sort tallies frequencies in O(n + k). Radix Sort sorts digit-by-digit from least-significant to most-significant digit using a stable Counting Sort pass in O(d · (n + b)).'
                  ]
                }
              ],
              complexityTable: [
                { name: 'Merge Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n) · Stable' },
                { name: 'Quick Sort (randomized)', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n) · Unstable' },
                { name: 'Heap Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1) · Unstable' },
                { name: 'Counting Sort', best: 'O(n + k)', average: 'O(n + k)', worst: 'O(n + k)', space: 'O(n + k) · Stable' }
              ],
              codeExample: {
                language: 'python',
                title: 'Quickselect: O(n) average Kth Largest Element',
                code: 'import random\n\ndef quickselect(nums, k):\n    # Find k-th smallest (0-indexed)\n    pivot = random.choice(nums)\n    low = [x for x in nums if x < pivot]\n    mid = [x for x in nums if x == pivot]\n    high = [x for x in nums if x > pivot]\n    if k < len(low):\n        return quickselect(low, k)\n    if k < len(low) + len(mid):\n        return pivot\n    return quickselect(high, k - len(low) - len(mid))'
              },
              realWorldApps: [
                'Database `ORDER BY` external merge-sort spills sorted runs to disk when data exceeds RAM.',
                'Quickselect powers O(n) percentile estimation (p95/p99 latency) without full sorting.'
              ],
              pitfalls: [
                'Choosing the first element as Quick Sort pivot on sorted/reverse-sorted data triggers O(n²) stack overflow.',
                'Using an unstable sort when multi-pass sorting (e.g., Radix Sort or secondary-key UI table sorting).'
              ],
              courseraRef: 'Coursera Alignment: Princeton "Algorithms, Part I" (Week 3: Mergesort & Quicksort) & Stanford "Divide and Conquer" (Week 2–3).',
              gfgRef: 'Sorting Algorithms & Divide and Conquer — Merge Sort, Quick Sort, Counting & Radix Sort.',
              practiceProblems: [
                { title: 'Count Inversions in an Array', pattern: 'Modified Merge Sort O(n log n)', difficulty: 'Medium' },
                { title: 'Kth Smallest / Largest Element', pattern: 'Quickselect O(n) avg', difficulty: 'Medium' },
                { title: 'Sort 0s, 1s, and 2s (Dutch National Flag)', pattern: '3-way partitioning O(n)', difficulty: 'Easy' }
              ],
              questions: [
                {
                  prompt: 'Which sorting algorithm guarantees O(n log n) worst-case time AND is stable?',
                  options: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'],
                  correctIndex: 2,
                  explanation: 'Merge Sort is stable and always O(n log n), at the cost of O(n) auxiliary space for arrays.'
                },
                {
                  prompt: 'Why must Radix Sort use a stable sort (like Counting Sort) for each digit pass?',
                  options: [
                    'To use O(1) memory',
                    'To preserve the relative order established by less-significant digits',
                    'To avoid negative numbers',
                    'To run in O(log n) time'
                  ],
                  correctIndex: 1,
                  explanation: 'If two numbers share the same current digit, stability ensures their ordering from previous lower-digit passes is preserved.'
                },
                {
                  prompt: 'What is the theoretical lower bound for any comparison-based sorting algorithm?',
                  options: ['Ω(n)', 'Ω(n log n)', 'Ω(n²)', 'Ω(log n)'],
                  correctIndex: 1,
                  explanation: 'A binary decision tree distinguishing n! permutations must have height at least log₂(n!) = Ω(n log n).'
                }
              ]
            },
            {
              id: 'ch-3-2',
              moduleId: 'phase-3',
              orderIndex: 2,
              isIntro: false,
              title: 'Binary Search & Binary Search on Answer',
              duration: '50 min',
              topics: ['Boundary Conditions', 'Lower/Upper Bound', 'Rotated Arrays', 'Monotonic Predicates'],
              summary: 'Eliminate off-by-one bugs and apply binary search to optimization/feasibility problems.',
              learningObjectives: [
                'Write bug-free lower-bound (`first >= target`) and upper-bound (`first > target`) binary searches.',
                'Search in rotated sorted arrays by identifying which half is sorted.',
                'Transform optimization problems ("minimum capacity such that...") into Binary Search on Answer.'
              ],
              sections: [
                {
                  heading: '1. Exact Search vs. Boundary Search',
                  paragraphs: [
                    'Classic binary search (`lo <= hi`) returns when `nums[mid] == target`. Boundary binary search (`lo < hi`) converges `lo` to the first index satisfying a monotonic condition `cond(mid)`.',
                    'Always compute `mid = lo + (hi - lo) // 2` to prevent integer overflow, and verify that both branches (`hi = mid` and `lo = mid + 1`) strictly shrink the interval `[lo, hi]` so the loop never hangs.'
                  ]
                },
                {
                  heading: '2. Binary Search on Answer',
                  paragraphs: [
                    'Many interview and optimization problems do not give you a sorted array at all. Instead, they ask for the minimum speed, capacity, or maximum distance such that a task is feasible.',
                    'If `feasible(x)` is monotonic (False, False, ..., True, True), binary search over the answer space `[min_val, max_val]` in O(log(range) · cost(feasible)).'
                  ],
                  workedExample: {
                    title: 'Koko Eating Bananas (Minimum Eating Speed k)',
                    walkthrough: 'Range is [1, max(piles)]. `feasible(k)` checks if sum(ceil(p / k)) <= H in O(n). Binary search finds the smallest `k` where `feasible(k)` is True in O(n log(max_pile)).'
                  }
                }
              ],
              complexityTable: [
                { name: 'Standard Binary Search', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
                { name: 'Rotated Array Search', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
                { name: 'Binary Search on Answer', best: 'O(n log R)', average: 'O(n log R)', worst: 'O(n log R)', space: 'O(1)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Binary Search on Answer template (minimum feasible x)',
                code: 'def min_feasible(lo, hi, feasible):\n    # Invariant: answer is always inside [lo, hi]\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        if feasible(mid):\n            hi = mid       # mid works; try smaller\n        else:\n            lo = mid + 1   # mid fails; must go larger\n    return lo'
              },
              realWorldApps: [
                '`git bisect` uses binary search over commit history to isolate the exact commit that introduced a regression.',
                'Capacity planning & autoscaling: finding the minimum number of workers to meet an SLA latency threshold.'
              ],
              pitfalls: [
                'Infinite loop when setting `lo = mid` with `mid = (lo + hi) // 2` when `hi = lo + 1` (use `lo + (hi - lo + 1) // 2` for upper-bound).',
                'Setting `hi` too small for Binary Search on Answer (e.g., `sum(weights)` vs `max(weights)`).'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Algorithmic Toolbox" (Week 4: Divide-and-Conquer & Binary Search).',
              gfgRef: 'Searching Algorithms — Binary Search, Rotated Array Search & Peak Element.',
              practiceProblems: [
                { title: 'Search in a Rotated Sorted Array', pattern: 'Modified Binary Search', difficulty: 'Medium' },
                { title: 'Allocate Minimum Number of Pages / Koko Bananas', pattern: 'Binary Search on Answer', difficulty: 'Hard' },
                { title: 'Find Peak Element', pattern: 'Binary Search on slope', difficulty: 'Medium' }
              ],
              questions: [
                {
                  prompt: 'What property must a feasibility predicate `f(x)` satisfy to use Binary Search on Answer?',
                  options: [
                    'It must be linear',
                    'It must be monotonic (e.g. False...False, True...True)',
                    'It must return an integer',
                    'It must run in O(1) time'
                  ],
                  correctIndex: 1,
                  explanation: 'Monotonicity guarantees that if `f(mid)` is true, all values above (or below) `mid` share the same validity.'
                },
                {
                  prompt: 'In a rotated sorted array with distinct elements, how do you decide which half to search?',
                  options: [
                    'Always search the left half first',
                    'At least one half `[lo..mid]` or `[mid..hi]` is sorted; check if `target` lies inside the sorted half',
                    'Sort the array first',
                    'Use linear scan'
                  ],
                  correctIndex: 1,
                  explanation: 'A single rotation splits the array into two sorted subarrays, so one side of `mid` is always strictly sorted.'
                },
                {
                  prompt: 'Why is `lo + (hi - lo) // 2` preferred over `(lo + hi) // 2` in Java/C++?',
                  options: [
                    'It prevents signed integer overflow when `lo + hi > INT_MAX`',
                    'It is faster to compute',
                    'It rounds up instead of down',
                    'It handles negative indices'
                  ],
                  correctIndex: 0,
                  explanation: 'Adding `lo + hi` directly can overflow 32-bit signed integers; subtracting first keeps the intermediate value within bounds.'
                }
              ]
            },
            {
              id: 'ch-3-3',
              moduleId: 'phase-3',
              orderIndex: 3,
              isIntro: false,
              title: 'Recursion & Backtracking',
              duration: '45 min',
              topics: ['Call Stack Frames', 'State Restoration', 'Subsets & Permutations', 'Pruning'],
              summary: 'Explore combinatorial decision trees systematically with choose-explore-unchoose and pruning.',
              learningObjectives: [
                'Trace recursion call stack frames, base cases, and state restoration.',
                'Distinguish subsets (2ⁿ), combinations (C(n, k)), and permutations (n!).',
                'Prune redundant branches early (sorting + duplicate skipping, bound checks).'
              ],
              sections: [
                {
                  heading: '1. The Backtracking Template: Choose → Explore → Unchoose',
                  paragraphs: [
                    'Backtracking is depth-first search over an implicit decision tree. Each recursive call represents a partial candidate `path`. We append a choice, recurse, and pop the choice upon return so sibling branches see the exact prior state.',
                    'Always copy `path[:]` when recording a valid leaf solution, because `path` continues to be mutated by subsequent recursive calls.'
                  ]
                },
                {
                  heading: '2. Subsets, Combinations, Permutations & Pruning',
                  bullets: [
                    'Subsets: At index `i`, branch on include vs. exclude (or loop `j` from `start` to `n-1`). Complexity: O(n · 2ⁿ).',
                    'Combinations: Pass `start` forward so `[1, 2]` and `[2, 1]` are never both generated.',
                    'Permutations: Maintain a `used[]` boolean array across all indices `0..n-1`. Complexity: O(n · n!).',
                    'Deduplication & Pruning: Sort `nums` first; skip `nums[i] == nums[i-1]` when `i > start` (subsets/combinations) or `!used[i-1]` (permutations).'
                  ]
                }
              ],
              complexityTable: [
                { name: 'Subsets', best: 'O(n · 2ⁿ)', average: 'O(n · 2ⁿ)', worst: 'O(n · 2ⁿ)', space: 'O(n) stack' },
                { name: 'Permutations', best: 'O(n · n!)', average: 'O(n · n!)', worst: 'O(n · n!)', space: 'O(n) stack' },
                { name: 'N-Queens (pruned)', best: 'O(n!)', average: 'O(n!)', worst: 'O(n!)', space: 'O(n) sets' }
              ],
              codeExample: {
                language: 'python',
                title: 'Combination Sum II (with sorting & duplicate pruning)',
                code: 'def combination_sum2(candidates, target):\n    candidates.sort()\n    res, path = [], []\n    def dfs(start, rem):\n        if rem == 0:\n            res.append(path[:])\n            return\n        for i in range(start, len(candidates)):\n            if candidates[i] > rem:\n                break  # pruning: sorted array\n            if i > start and candidates[i] == candidates[i - 1]:\n                continue  # skip duplicate at same depth\n            path.append(candidates[i])\n            dfs(i + 1, rem - candidates[i])\n            path.pop()\n    dfs(0, target)\n    return res'
              },
              realWorldApps: [
                'Constraint solvers (SAT, regex engines, scheduling/timetabling) use backtracking with aggressive pruning.',
                'Route/configuration generators explore valid combinations under policy constraints.'
              ],
              pitfalls: [
                'Appending `path` instead of `path[:]` to `res`, resulting in empty lists at the end.',
                'Forgetting to sort before checking `candidates[i] == candidates[i - 1]` for duplicate pruning.'
              ],
              courseraRef: 'Coursera Alignment: Stanford "Algorithms" & Princeton "Algorithms, Part I/II" (Recursive Search & Constraint Satisfaction).',
              gfgRef: 'Recursion & Backtracking — N-Queen, Sudoku Solver, Permutations & Subsets.',
              practiceProblems: [
                { title: 'N-Queen Problem', pattern: 'Backtracking with diagonal/column pruning', difficulty: 'Hard' },
                { title: 'Sudoku Solver', pattern: 'Constraint-pruned Backtracking', difficulty: 'Hard' },
                { title: 'Combination Sum & Subsets II', pattern: 'Sorted Backtracking + deduplication', difficulty: 'Medium' }
              ],
              questions: [
                {
                  prompt: 'Why do we copy `path[:]` instead of appending `path` directly to `res` in backtracking?',
                  options: [
                    'To sort the elements',
                    'Because `path` is mutated in-place as recursion unwinds',
                    'To reduce memory usage',
                    'Because lists cannot be nested'
                  ],
                  correctIndex: 1,
                  explanation: '`path` is shared across recursive calls and popped on backtrack; storing a reference leaves `res` full of empty lists.'
                },
                {
                  prompt: 'In Combination Sum II, what does `if i > start and candidates[i] == candidates[i - 1]: continue` prevent?',
                  options: [
                    'Negative numbers',
                    'Infinite recursion',
                    'Generating duplicate combinations at the same decision-tree level',
                    'Exceeding array bounds'
                  ],
                  correctIndex: 2,
                  explanation: 'After sorting, skipping identical adjacent values at the same tree depth (`i > start`) prevents identical combination branches.'
                },
                {
                  prompt: 'How many permutations exist for n distinct elements?',
                  options: ['2ⁿ', 'n²', 'n!', 'n log n'],
                  correctIndex: 2,
                  explanation: 'There are n choices for the first position, n-1 for the second, etc., giving n! permutations.'
                }
              ]
            }
          ]
        },
        {
          id: 'phase-4',
          phaseLabel: 'MODULE 4 · Weeks 6–8',
          title: 'Trees, Heaps & Graphs',
          description: 'Hierarchical traversals, balanced/B-trees, priority queues, topological sort, shortest paths, and Union-Find.',
          weight: 3,
          orderIndex: 4,
          chapters: [
            {
              id: 'ch-4-1',
              moduleId: 'phase-4',
              orderIndex: 1,
              isIntro: false,
              title: 'Trees & Binary Search Trees (BST)',
              duration: '55 min',
              topics: ['DFS & BFS', 'Diameter & LCA', 'Serialization', 'BST Invariants', 'AVL / Red-Black / B-Trees'],
              summary: 'Master tree recursion, Lowest Common Ancestor, BST bounds, and storage-engine B-trees.',
              learningObjectives: [
                'Choose Preorder, Inorder, Postorder DFS, or Level-Order BFS based on information flow.',
                'Compute tree height, diameter, and Lowest Common Ancestor (LCA) in O(n).',
                'Validate BST invariants using min/max bounds rather than local parent-child checks.',
                'Explain why AVL/Red-Black trees balance RAM structures while B/B+ trees power disk/SSD indexes.'
              ],
              sections: [
                {
                  heading: '1. DFS Traversals & Information Flow',
                  bullets: [
                    'Preorder (Root → Left → Right): Top-down state passing, tree serialization/cloning.',
                    'Inorder (Left → Root → Right): Visits a BST in sorted ascending order.',
                    'Postorder (Left → Right → Root): Bottom-up aggregation (subtree height, diameter, LCA, tree DP).',
                    'BFS (Level-Order Queue): Shortest path in unweighted trees, right-side view, zigzag traversal.'
                  ]
                },
                {
                  heading: '2. BST Invariants & Balanced / B-Trees',
                  paragraphs: [
                    'A common bug is checking only `node.left.val < node.val < node.right.val`. The true BST invariant requires EVERY node in the left subtree to be `< node.val` and EVERY node in the right subtree to be `> node.val`, enforced by passing `(lo, hi)` bounds top-down.',
                    'Unbalanced BSTs degrade to O(n) chains. Self-balancing trees (AVL, Red-Black) use rotations to guarantee O(log n) height in memory. B-trees and B+ trees generalize BSTs to high branching factors (hundreds of keys per node) so each node fits a 4KB/16KB disk page, keeping database index lookups to 3–4 I/Os.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'DFS / BFS Traversal', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(h) DFS / O(w) BFS' },
                { name: 'BST Search / Insert', best: 'O(log n)', average: 'O(log n)', worst: 'O(n) skewed', space: 'O(h)' },
                { name: 'Balanced BST (AVL/RB)', best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)', space: 'O(n)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Lowest Common Ancestor (LCA) in a Binary Tree',
                code: 'def lowest_common_ancestor(root, p, q):\n    if not root or root == p or root == q:\n        return root\n    left = lowest_common_ancestor(root.left, p, q)\n    right = lowest_common_ancestor(root.right, p, q)\n    if left and right:\n        return root  # p and q are in different subtrees\n    return left or right'
              },
              realWorldApps: [
                'PostgreSQL, MySQL InnoDB, and SQLite use B+ trees for primary and secondary indexes.',
                'DOM trees, ASTs in compilers, and file-system hierarchies use tree traversals.'
              ],
              pitfalls: [
                'Validating BSTs by checking only immediate children instead of `(lo, hi)` range bounds.',
                'Computing diameter by calling `height()` inside every node (O(n²)) instead of returning height while updating a global max (O(n)).'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Data Structures" (Week 4–6: Binary Search Trees) & Princeton "Algorithms, Part I" (Balanced Search Trees).',
              gfgRef: 'Trees — Binary Tree Traversals, BST, AVL Trees, Red-Black Trees & B-Trees.',
              practiceProblems: [
                { title: 'Diameter of a Binary Tree', pattern: 'Postorder DFS O(n)', difficulty: 'Easy' },
                { title: 'Lowest Common Ancestor (LCA)', pattern: 'Recursive DFS O(n)', difficulty: 'Medium' },
                { title: 'Serialize and Deserialize Binary Tree', pattern: 'Preorder / BFS traversal', difficulty: 'Hard' }
              ],
              questions: [
                {
                  prompt: 'Which DFS traversal of a Binary Search Tree visits nodes in ascending sorted order?',
                  options: ['Preorder', 'Inorder', 'Postorder', 'Level-order BFS'],
                  correctIndex: 1,
                  explanation: 'Inorder (Left → Root → Right) visits all smaller left-subtree values before the root, then larger right-subtree values.'
                },
                {
                  prompt: 'Why do database storage engines prefer B+ trees over standard binary search trees?',
                  options: [
                    'B+ trees do not require sorting',
                    'High branching factor packs many keys per disk page, reducing I/O depth',
                    'B+ trees use O(1) memory',
                    'Binary trees cannot store integers'
                  ],
                  correctIndex: 1,
                  explanation: 'A high fan-out keeps tree height very shallow (3–4 levels for millions of rows), minimizing expensive disk/SSD page reads.'
                },
                {
                  prompt: 'In `lowest_common_ancestor(root, p, q)`, if both `left` and `right` recursive calls return non-null nodes, what does that mean?',
                  options: [
                    'The tree is invalid',
                    '`p` and `q` lie in opposite subtrees, so `root` is their LCA',
                    '`p` is an ancestor of `q`',
                    'Neither `p` nor `q` exists'
                  ],
                  correctIndex: 1,
                  explanation: 'When `p` is found in one subtree and `q` in the other, the current `root` is the deepest node containing both.'
                }
              ]
            },
            {
              id: 'ch-4-2',
              moduleId: 'phase-4',
              orderIndex: 2,
              isIntro: false,
              title: 'Heaps & Priority Queues',
              duration: '45 min',
              topics: ['Min/Max Heap', 'O(n) Heapify', 'Top-K Elements', 'K-Way Merge', 'Stream Median'],
              summary: 'Leverage heaps for scheduling, top-K filtering, K-way merges, and running medians.',
              learningObjectives: [
                'Explain why bottom-up `heapify` runs in O(n) rather than O(n log n).',
                'Solve Top-K Largest/Frequent in O(n log K) time and O(K) space.',
                'Merge K sorted lists in O(N log K) and maintain a streaming median with two heaps.'
              ],
              sections: [
                {
                  heading: '1. Binary Heap Mechanics & O(n) Heapify',
                  paragraphs: [
                    'A binary heap is a complete binary tree stored compactly in an array: for index `i`, children are at `2i + 1` and `2i + 2`, and parent is at `(i - 1) // 2`.',
                    'Inserting or popping takes O(log n). Building a heap bottom-up (`heapify`) starts from the last non-leaf `n // 2 - 1` and sifts down: 50% of nodes are leaves (0 work), 25% sift at most 1 level, etc., summing to O(n) total work.'
                  ]
                },
                {
                  heading: '2. Core Heap Patterns',
                  bullets: [
                    'Top-K Largest: Keep a min-heap of size K. Any element smaller than the root is discarded; final heap holds the K largest in O(n log K).',
                    'K-Way Merge: Push `(val, list_idx, elem_idx)` for the head of each of K sorted lists; pop min and push next from that list -> O(N log K).',
                    'Median from Data Stream: Maintain a max-heap `low` and min-heap `high` where `len(low) >= len(high)` and `len(low) - len(high) <= 1`.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'Heapify (bottom-up)', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1) in-place' },
                { name: 'Top-K Elements', best: 'O(n log K)', average: 'O(n log K)', worst: 'O(n log K)', space: 'O(K)' },
                { name: 'K-Way Merge (N total)', best: 'O(N log K)', average: 'O(N log K)', worst: 'O(N log K)', space: 'O(K)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Running Stream Median with Two Heaps',
                code: 'import heapq\n\nclass MedianFinder:\n    def __init__(self):\n        self.low = []   # max-heap (negated)\n        self.high = []  # min-heap\n\n    def add_num(self, num):\n        heapq.heappush(self.low, -num)\n        heapq.heappush(self.high, -heapq.heappop(self.low))\n        if len(self.high) > len(self.low):\n            heapq.heappush(self.low, -heapq.heappop(self.high))\n\n    def find_median(self):\n        if len(self.low) > len(self.high):\n            return -self.low[0]\n        return (-self.low[0] + self.high[0]) / 2.0'
              },
              realWorldApps: [
                'OS task schedulers, timer wheels, and event-driven simulators pop the next earliest deadline from a min-heap.',
                'LSM-tree compaction (RocksDB, Cassandra) uses K-way merge to combine sorted SSTable files.'
              ],
              pitfalls: [
                'Using a max-heap of size n for Top-K Largest (O(n) space) instead of a min-heap of size K (O(K) space).',
                'Pushing tuples `(priority, node)` into Python `heapq` where `node` is not comparable — include a tie-breaker index `(priority, idx, node)`.'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Data Structures" (Week 2: Priority Queues & Disjoint Sets) & Princeton "Algorithms, Part I" (Priority Queues).',
              gfgRef: 'Heaps — Min/Max Heap, Heapify, K-Way Merge & Median in a Stream.',
              practiceProblems: [
                { title: 'Merge K Sorted Lists / Arrays', pattern: 'Min-Heap O(N log K)', difficulty: 'Hard' },
                { title: 'Find Median in a Data Stream', pattern: 'Two Heaps (Max + Min)', difficulty: 'Hard' },
                { title: 'Top K Frequent Elements', pattern: 'Min-Heap / Bucket Sort', difficulty: 'Medium' }
              ],
              questions: [
                {
                  prompt: 'What is the time complexity of building a binary heap in-place from an unsorted array of n elements (`heapify`)?',
                  options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                  correctIndex: 2,
                  explanation: 'Bottom-up heapify takes O(n) time because half the nodes are leaves (0 work) and only the root sifts log n levels.'
                },
                {
                  prompt: 'To find the K largest elements in a stream of n numbers using O(K) space, which heap should you maintain?',
                  options: [
                    'A max-heap of size n',
                    'A min-heap of size K',
                    'A max-heap of size K',
                    'Two stacks'
                  ],
                  correctIndex: 1,
                  explanation: 'A min-heap of size K keeps the Kth largest at the top, so any smaller incoming element is discarded in O(log K).'
                },
                {
                  prompt: 'What is the time complexity to merge K sorted arrays containing N total elements using a min-heap?',
                  options: ['O(N)', 'O(N log K)', 'O(N · K)', 'O(K log N)'],
                  correctIndex: 1,
                  explanation: 'The heap holds at most K elements (one per array), so each of the N pops/pushes takes O(log K) time.'
                }
              ]
            },
            {
              id: 'ch-4-3',
              moduleId: 'phase-4',
              orderIndex: 3,
              isIntro: false,
              title: 'Graphs, Topological Sort & Shortest Paths',
              duration: '60 min',
              topics: ['Adjacency List vs Matrix', 'BFS & DFS', 'Kahn’s Topological Sort', 'Dijkstra & Bellman-Ford', 'Union-Find'],
              summary: 'Model dependency resolution, connectivity, and weighted shortest paths across graphs.',
              learningObjectives: [
                'Choose adjacency lists O(V + E) vs. adjacency matrices O(V²) based on graph density.',
                'Run BFS for unweighted shortest paths and DFS for cycle detection / connected components.',
                'Use Kahn’s algorithm for DAG dependency ordering and cycle detection.',
                'Apply Dijkstra, Bellman-Ford, and Disjoint Set Union (Union-Find with path compression & rank).'
              ],
              sections: [
                {
                  heading: '1. Graph Representations & Traversals',
                  paragraphs: [
                    'Most real-world graphs (social networks, road maps, dependency DAGs) are sparse, making an Adjacency List O(V + E) far more memory-efficient than an Adjacency Matrix O(V²).',
                    'BFS explores level-by-level and guarantees the shortest path (minimum edges) in unweighted graphs. DFS explores depth-first and tracks `visiting` (on current recursion stack) vs `visited` states to detect cycles in directed graphs.'
                  ]
                },
                {
                  heading: '2. Topological Sort, Shortest Paths & Union-Find',
                  bullets: [
                    'Topological Sort (Kahn’s Algorithm): Compute `in_degree[v]` for all vertices, enqueue all 0-in-degree vertices, and decrement neighbors as you pop. If `len(order) < V`, a cycle exists.',
                    'Dijkstra’s Algorithm: Uses a min-heap to greedily finalize shortest paths for non-negative edge weights in O((V + E) log V).',
                    'Bellman-Ford: Relaxes all E edges V-1 times in O(V · E); handles negative weights and detects negative-weight cycles on a V-th pass.',
                    'Minimum Spanning Tree (Prim’s & Kruskal’s): Connects all V vertices with minimum total edge weight — Kruskal’s sorts edges + Union-Find in O(E log E); Prim’s grows from a vertex with a min-heap.',
                    'Disjoint Set Union (Union-Find): With path compression and union by rank, `find` and `union` run in O(α(n)) ≈ O(1) amortized.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'BFS / DFS', best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
                { name: 'Kahn’s Topological Sort', best: 'O(V + E)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
                { name: 'Dijkstra (Min-Heap)', best: 'O((V+E) log V)', average: 'O((V+E) log V)', worst: 'O((V+E) log V)', space: 'O(V)' },
                { name: 'Union-Find (Compressed)', best: 'O(α(n))', average: 'O(α(n))', worst: 'O(α(n))', space: 'O(V)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Dijkstra’s Shortest Path (Min-Heap with lazy deletion)',
                code: 'import heapq\n\ndef dijkstra(n, adj, src):\n    dist = [float("inf")] * n\n    dist[src] = 0\n    pq = [(0, src)]\n    while pq:\n        d, u = heapq.heappop(pq)\n        if d > dist[u]:\n            continue  # stale heap entry\n        for v, w in adj[u]:\n            if d + w < dist[v]:\n                dist[v] = d + w\n                heapq.heappush(pq, (dist[v], v))\n    return dist'
              },
              realWorldApps: [
                'Build systems (Bazel, Make, npm/pip dependency resolvers) and Airflow DAGs use Topological Sort.',
                'GPS navigation and OSPF network routing use Dijkstra’s algorithm.',
                'Kruskal’s Minimum Spanning Tree uses Union-Find to avoid cycles.'
              ],
              pitfalls: [
                'Marking a node visited on pop instead of on push in BFS causes duplicate queue entries and TLE.',
                'Running Dijkstra on graphs with negative edge weights (use Bellman-Ford instead).'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Algorithms on Graphs" (Weeks 1–5) & Princeton "Algorithms, Part II" (Directed Graphs & Shortest Paths).',
              gfgRef: 'Graphs — BFS/DFS, Cycle Detection, Topological Sort, Dijkstra, Bellman-Ford, Prim’s & Kruskal’s MST.',
              practiceProblems: [
                { title: 'Course Schedule (Topological Sort / Cycle Detection)', pattern: 'Kahn’s BFS or 3-color DFS', difficulty: 'Medium' },
                { title: 'Shortest Path in Weighted Graph (Dijkstra)', pattern: 'Min-Heap Priority Queue', difficulty: 'Medium' },
                { title: 'Minimum Spanning Tree (Kruskal’s / Prim’s)', pattern: 'Union-Find / Min-Heap', difficulty: 'Medium' }
              ],
              questions: [
                {
                  prompt: 'When does Dijkstra’s algorithm fail to guarantee the correct shortest path?',
                  options: [
                    'When the graph is directed',
                    'When the graph contains negative edge weights',
                    'When the graph has cycles of positive weight',
                    'When the graph is disconnected'
                  ],
                  correctIndex: 1,
                  explanation: 'Dijkstra greedily finalizes the closest unvisited node, assuming future edges cannot reduce its distance — which breaks with negative weights.'
                },
                {
                  prompt: 'In Kahn’s algorithm, how do you know the directed graph contains a cycle?',
                  options: [
                    'Fewer than V nodes are added to the topological order',
                    'Any node has out-degree > 1',
                    'The graph is weighted',
                    'A node has in-degree 0'
                  ],
                  correctIndex: 0,
                  explanation: 'Nodes in a cycle never reach in-degree 0, so the resulting order has fewer than V vertices.'
                },
                {
                  prompt: 'Which two optimizations give Union-Find its near-constant O(α(n)) amortized time?',
                  options: [
                    'Sorting edges and binary search',
                    'Path compression and union by rank/size',
                    'Adjacency matrix and BFS',
                    'Memoization and tabulation'
                  ],
                  correctIndex: 1,
                  explanation: 'Union by rank keeps trees shallow and path compression flattens parent pointers during `find`.'
                }
              ]
            }
          ]
        },
        {
          id: 'phase-5',
          phaseLabel: 'MODULE 5 · Weeks 9–10+',
          title: 'Dynamic Programming, Greedy & Specialized Topics',
          description: 'Greedy exchange arguments, core DP families, bitmasks, and tries.',
          weight: 3,
          orderIndex: 5,
          chapters: [
            {
              id: 'ch-5-1',
              moduleId: 'phase-5',
              orderIndex: 1,
              isIntro: false,
              title: 'Greedy Algorithms & Intervals',
              duration: '40 min',
              topics: ['Greedy Choice Property', 'Exchange Arguments', 'Interval Scheduling', 'Interval Merging'],
              summary: 'Prove when local greedy choices yield global optima and master interval sorting patterns.',
              learningObjectives: [
                'Verify greedy correctness using an exchange argument before coding.',
                'Distinguish interval merging (sort by start) from interval scheduling (sort by end).',
                'Solve greedy load allocation and jump/gas-station problems in O(n) or O(n log n).'
              ],
              sections: [
                {
                  heading: '1. Greedy Choice & Exchange Arguments',
                  paragraphs: [
                    'A greedy algorithm commits to the locally optimal choice at each step without backtracking. Because greedy fails on many problems (like Coin Change with arbitrary denominations), always justify it with an exchange argument: show that any optimal solution can be transformed to match the greedy choice without becoming worse.'
                  ]
                },
                {
                  heading: '2. Classic Interval Patterns',
                  bullets: [
                    'Merge Overlapping Intervals: Sort by `start` ascending; merge if `curr.start <= prev.end`.',
                    'Activity Selection / Non-Overlapping Intervals: Sort by `end` ascending; greedily pick the interval that finishes earliest to maximize remaining time.',
                    'Fractional Knapsack & Huffman Coding: Sort items by value/weight ratio for Fractional Knapsack; build optimal prefix-free codes bottom-up with a min-heap in Huffman Coding.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'Merge Intervals', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
                { name: 'Activity Selection', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1) aux' },
                { name: 'Jump Game (Greedy)', best: 'O(n)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Non-Overlapping Intervals (Minimum Removals)',
                code: 'def erase_overlap_intervals(intervals):\n    intervals.sort(key=lambda x: x[1])  # earliest end first\n    kept = 0\n    prev_end = float("-inf")\n    for start, end in intervals:\n        if start >= prev_end:\n            kept += 1\n            prev_end = end\n    return len(intervals) - kept'
              },
              realWorldApps: [
                'Calendar conflict detection, CPU job scheduling, and Huffman coding compression.',
                'Cloud bin-packing / VM placement heuristics.'
              ],
              pitfalls: [
                'Sorting by `start` or `length` instead of `end` in Activity Selection.',
                'Assuming greedy works on 0/1 Knapsack or general Coin Change (which require DP).'
              ],
              courseraRef: 'Coursera Alignment: Stanford "Greedy Algorithms, Minimum Spanning Trees, and Dynamic Programming" (Week 1–2) & UC San Diego "Algorithmic Toolbox" (Week 3).',
              gfgRef: 'Greedy Algorithms — Activity Selection, Huffman Coding, Fractional Knapsack & Job Sequencing.',
              practiceProblems: [
                { title: 'Activity Selection / Non-Overlapping Intervals', pattern: 'Sort by earliest finish time', difficulty: 'Medium' },
                { title: 'Fractional Knapsack', pattern: 'Sort by value/weight ratio', difficulty: 'Easy' },
                { title: 'Huffman Encoding', pattern: 'Min-Heap greedy tree merge', difficulty: 'Medium' }
              ],
              questions: [
                {
                  prompt: 'To select the maximum number of non-overlapping intervals, how should you sort the intervals first?',
                  options: [
                    'By start time descending',
                    'By end time ascending',
                    'By interval length descending',
                    'No sorting is needed'
                  ],
                  correctIndex: 1,
                  explanation: 'Picking the interval that finishes earliest leaves the largest remaining timeline for subsequent intervals.'
                },
                {
                  prompt: 'What technique is commonly used to prove a greedy algorithm is globally optimal?',
                  options: ['Master Theorem', 'Exchange argument', 'Amortized accounting', 'Union-Find'],
                  correctIndex: 1,
                  explanation: 'An exchange argument shows an optimal solution can be transformed step-by-step into the greedy solution without worsening the objective.'
                },
                {
                  prompt: 'Why does greedy fail for 0/1 Knapsack?',
                  options: [
                    'Items cannot be sorted',
                    'Taking the highest value/weight item can leave unusable capacity that a combination of other items would fill better',
                    'Weights are always negative',
                    'It takes O(n!) time'
                  ],
                  correctIndex: 1,
                  explanation: 'Because items are indivisible (0/1), local value-density choices can block better global combinations.'
                }
              ]
            },
            {
              id: 'ch-5-2',
              moduleId: 'phase-5',
              orderIndex: 2,
              isIntro: false,
              title: 'Dynamic Programming (DP)',
              duration: '60 min',
              topics: ['Memoization vs Tabulation', '1D & 2D DP', '0/1 & Unbounded Knapsack', 'LCS & LIS'],
              summary: 'Identify overlapping subproblems, formulate recurrence relations, and optimize DP space.',
              learningObjectives: [
                'Recognize optimal substructure and overlapping subproblems.',
                'Convert a top-down memoized recursion into a bottom-up tabulated table with rolling-array space optimization.',
                'Distinguish 0/1 Knapsack (backwards capacity loop) from Unbounded Knapsack (forwards capacity loop).',
                'Solve Longest Common Subsequence (LCS) and Longest Increasing Subsequence (LIS).'
              ],
              sections: [
                {
                  heading: '1. The 4-Step DP Framework',
                  bullets: [
                    '1. Define State: What minimal parameters uniquely identify a subproblem? (e.g., `dp[i]` or `dp[i][c]`).',
                    '2. Recurrence Relation: How does `dp[state]` depend on smaller states?',
                    '3. Base Cases: Smallest valid inputs (`dp[0] = 0`, empty string, etc.).',
                    '4. Iteration Order & Space Optimization: Fill dependencies first; collapse 2D `dp[i][j]` to 1D if row `i` only depends on row `i - 1`.'
                  ]
                },
                {
                  heading: '2. Core DP Families',
                  paragraphs: [
                    'In 0/1 Knapsack, each item can be picked at most once, so the 1D capacity loop runs backwards (`capacity` down to `w`) to read from the previous item’s state. In Unbounded Knapsack (e.g., Coin Change), items can be reused, so the loop runs forwards (`w` up to `capacity`).',
                    'Grid / String DP (Unique Paths, Edit Distance, LCS) uses `dp[i][j]` over prefixes `s1[0..i]` and `s2[0..j]`. LIS can be solved in O(n²) DP or O(n log n) with patience sorting + binary search.'
                  ]
                }
              ],
              complexityTable: [
                { name: '0/1 Knapsack (1D opt)', best: 'O(n · W)', average: 'O(n · W)', worst: 'O(n · W)', space: 'O(W)' },
                { name: 'LCS / Edit Distance', best: 'O(m · n)', average: 'O(m · n)', worst: 'O(m · n)', space: 'O(min(m, n))' },
                { name: 'LIS (Binary Search)', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' }
              ],
              codeExample: {
                language: 'python',
                title: '0/1 Knapsack with O(W) space optimization',
                code: 'def knapsack_01(weights, values, capacity):\n    dp = [0] * (capacity + 1)\n    for w, v in zip(weights, values):\n        # Iterate backwards so each item is used at most once\n        for c in range(capacity, w - 1, -1):\n            dp[c] = max(dp[c], dp[c - w] + v)\n    return dp[capacity]'
              },
              realWorldApps: [
                'Git diff / Myers diff and DNA sequence alignment (Needleman-Wunsch) are Edit Distance / LCS variants.',
                'Route planning, text justification (Knuth-Plass), and resource allocation.'
              ],
              pitfalls: [
                'Iterating capacity forwards in 0/1 Knapsack silently turns it into Unbounded Knapsack.',
                'Off-by-one indexing between 1-based DP tables `dp[i][j]` and 0-based strings `s[i - 1]`.'
              ],
              courseraRef: 'Coursera Alignment: Stanford "Greedy Algorithms, Minimum Spanning Trees, and Dynamic Programming" (Week 3–4) & UC San Diego "Algorithmic Toolbox" (Week 5–6).',
              gfgRef: 'Dynamic Programming — Memoization vs Tabulation, 0/1 Knapsack, LCS, Edit Distance & LIS.',
              practiceProblems: [
                { title: '0/1 Knapsack Problem', pattern: '1D backwards-loop DP O(n·W)', difficulty: 'Medium' },
                { title: 'Longest Common Subsequence (LCS) & Edit Distance', pattern: '2D String DP', difficulty: 'Medium' },
                { title: 'Longest Increasing Subsequence (LIS)', pattern: 'Patience Sorting + Binary Search O(n log n)', difficulty: 'Medium' }
              ],
              questions: [
                {
                  prompt: 'In 1D space-optimized 0/1 Knapsack, why must the capacity loop iterate backwards from `capacity` down to `w`?',
                  options: [
                    'To sort weights automatically',
                    'To ensure each item is used at most once instead of multiple times',
                    'To avoid negative array indices',
                    'To make the loop O(log W)'
                  ],
                  correctIndex: 1,
                  explanation: 'Iterating backwards reads `dp[c - w]` from the previous item’s row; iterating forwards would reuse the current item.'
                },
                {
                  prompt: 'What two properties indicate a problem is suited for Dynamic Programming?',
                  options: [
                    'Sorted input and O(1) space',
                    'Overlapping subproblems and optimal substructure',
                    'Directed cycles and negative weights',
                    'Balanced tree height and unique keys'
                  ],
                  correctIndex: 1,
                  explanation: 'Optimal substructure lets you build solutions from subproblems, and overlapping subproblems make caching worthwhile.'
                },
                {
                  prompt: 'What is the time complexity of Longest Increasing Subsequence (LIS) when optimized with patience sorting and binary search?',
                  options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'],
                  correctIndex: 1,
                  explanation: 'Maintaining a `tails` array and binary-searching the insertion index for each of the n elements takes O(n log n).'
                }
              ]
            },
            {
              id: 'ch-5-3',
              moduleId: 'phase-5',
              orderIndex: 3,
              isIntro: false,
              title: 'Bit Manipulation & Advanced Structures',
              duration: '40 min',
              topics: ['Bitwise Operators', 'Bitmasks', 'Tries (Prefix Trees)', 'Segment & Fenwick Trees'],
              summary: 'Apply bitwise/bitmask tricks and Tries for autocomplete and prefix matching.',
              learningObjectives: [
                'Use XOR, shifts, and `x & (x - 1)` for O(1) bit checks and parity tricks.',
                'Represent small subsets (n ≤ 20) as integer bitmasks.',
                'Implement a Trie (Prefix Tree) for O(L) insert, search, and `startsWith`.'
              ],
              sections: [
                {
                  heading: '1. Bitwise Tricks & Bitmasks',
                  bullets: [
                    '`x ^ x == 0` and `x ^ 0 == x`: Cancels paired numbers in O(n) time, O(1) space.',
                    '`x & (x - 1)`: Clears the lowest set bit. A positive integer is a power of 2 iff `(x & (x - 1)) == 0`.',
                    'Bitmasks: `(mask >> i) & 1` tests bit `i`; `mask | (1 << i)` sets bit `i`. Useful for TSP/subset DP.'
                  ]
                },
                {
                  heading: '2. Tries (Prefix Trees) & Range-Query Trees',
                  paragraphs: [
                    'A Trie stores strings character-by-character along tree edges, sharing common prefixes. Insert, exact search, and prefix search all run in O(L) time where L is word length — independent of the number of words stored.',
                    'Segment Trees and Fenwick (Binary Indexed) Trees support O(log n) range queries (sum/min/max) with point/range updates, mainly needed for range-query-heavy roles or competitive programming.'
                  ]
                }
              ],
              complexityTable: [
                { name: 'Trie Insert / Search / Prefix', best: 'O(L)', average: 'O(L)', worst: 'O(L)', space: 'O(total chars)' },
                { name: 'Fenwick Tree Query / Update', best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)', space: 'O(n)' },
                { name: 'Bitwise `x & (x - 1)`', best: 'O(1)', average: 'O(1)', worst: 'O(1)', space: 'O(1)' }
              ],
              codeExample: {
                language: 'python',
                title: 'Trie (Prefix Tree) Implementation',
                code: 'class TrieNode:\n    def __init__(self):\n        self.children = {}\n        self.is_end = False\n\nclass Trie:\n    def __init__(self):\n        self.root = TrieNode()\n\n    def insert(self, word):\n        cur = self.root\n        for ch in word:\n            cur = cur.children.setdefault(ch, TrieNode())\n        cur.is_end = True\n\n    def starts_with(self, prefix):\n        cur = self.root\n        for ch in prefix:\n            if ch not in cur.children:\n                return False\n            cur = cur.children[ch]\n        return True'
              },
              realWorldApps: [
                'Search-bar autocomplete, spell checkers, and IP routing tables (longest-prefix match) use Tries / Radix Trees.',
                'Linux file permissions (`chmod`), feature flags, and Bloom filters use bitmasks.'
              ],
              pitfalls: [
                'Operator precedence: in C++/Java/Python, `==` binds tighter than `&`, so always parenthesize `(x & 1) == 0`.',
                'Forgetting to check `x > 0` before using `(x & (x - 1)) == 0` to test for powers of 2.'
              ],
              courseraRef: 'Coursera Alignment: UC San Diego "Algorithms on Strings" (Week 1: Tries) & Princeton "Algorithms, Part II" (Tries).',
              gfgRef: 'Bit Magic & Advanced Structures — Bitwise Operators, Tries & Segment Trees.',
              practiceProblems: [
                { title: 'Single Number (Find Unique Element)', pattern: 'XOR cancellation O(n), O(1)', difficulty: 'Easy' },
                { title: 'Implement Trie (Prefix Tree)', pattern: 'O(L) insert, search, startsWith', difficulty: 'Medium' },
                { title: 'Range Sum Query - Mutable (Segment / Fenwick Tree)', pattern: 'O(log n) update & query', difficulty: 'Medium' }
              ],
              questions: [
                {
                  prompt: 'What does the expression `x & (x - 1)` accomplish for a positive integer `x`?',
                  options: [
                    'Doubles x',
                    'Clears the lowest set bit (rightmost 1-bit) of x',
                    'Flips all bits of x',
                    'Checks if x is odd'
                  ],
                  correctIndex: 1,
                  explanation: 'Subtracting 1 flips the rightmost 1 to 0 and trailing 0s to 1; ANDing with x clears that lowest set bit.'
                },
                {
                  prompt: 'What is the time complexity to insert or search a word of length L in a Trie?',
                  options: ['O(1)', 'O(log n)', 'O(L)', 'O(n · L)'],
                  correctIndex: 2,
                  explanation: 'Trie operations traverse one node per character of the word, taking O(L) time independent of dictionary size.'
                },
                {
                  prompt: 'Which bitwise property lets you find the single non-duplicate number in an array where every other number appears twice?',
                  options: [
                    '`x | x == 0`',
                    '`x ^ x == 0` and `x ^ 0 == x`',
                    '`x & x == 0`',
                    '`~x == 0`'
                  ],
                  correctIndex: 1,
                  explanation: 'XOR is commutative and associative, so all duplicate pairs cancel to 0, leaving only the unique number.'
                }
              ]
            }
          ]
        }
      ]
    });
})();
