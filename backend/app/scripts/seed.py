import json

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import Chapter, Module, QuestionBank, User, UserProgress

MODULES_DATA = [
    {
        "slug": "phase-1",
        "phase_label": "MODULE 1 · Week 1",
        "title": "Complexity and Algorithmic Foundations",
        "description": "Asymptotic notation, amortized analysis, space trade-offs, and standard library mastery.",
        "order_index": 1,
        "weight": 1,
        "chapters": [
            {
                "slug": "ch-1-1",
                "title": "Asymptotic Analysis & Runtimes",
                "summary": "Reason formally about worst-case, tight, and amortized bounds alongside real memory footprints.",
                "duration": "45 min",
                "topics": ["Big-O, Θ, Ω", "Amortized O(1)", "Auxiliary vs Total Space", "Master Theorem"],
                "order_index": 1,
                "is_intro": True,
                "questions": [
                    {
                        "topic_tag": "Amortized Complexity",
                        "difficulty": "Easy",
                        "prompt": "A dynamic array doubles its capacity whenever it is full. What is the amortized time complexity of a single append operation over n appends?",
                        "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
                        "correct_index": 0,
                        "explanation": "Resizes happen at powers of 2, so total copy work is < 2n across n appends, averaging O(1) per append.",
                    },
                    {
                        "topic_tag": "Space Complexity",
                        "difficulty": "Easy",
                        "prompt": "Which metric excludes the memory occupied by the input array itself and only counts extra allocations and call stack frames?",
                        "options": ["Total space complexity", "Auxiliary space complexity", "Amortized space", "Cache footprint"],
                        "correct_index": 1,
                        "explanation": "Auxiliary space measures extra working memory used by the algorithm, including recursion stack frames.",
                    },
                ],
            },
            {
                "slug": "ch-1-2",
                "title": "Language & Standard Library Mastery",
                "summary": "Eliminate implementation bugs by mastering built-in containers, comparators, heaps, and stack limits.",
                "duration": "35 min",
                "topics": ["Collections", "Custom Comparators", "Heaps & Deques", "Recursion Limits"],
                "order_index": 2,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Deques & Queues",
                        "difficulty": "Easy",
                        "prompt": "Why should you use `collections.deque` instead of a Python `list` for a FIFO queue?",
                        "options": [
                            "`deque` supports random indexing in O(1)",
                            "`deque.popleft()` is O(1), whereas `list.pop(0)` is O(n)",
                            "`deque` uses less memory for small lists",
                            "`list` cannot store integers",
                        ],
                        "correct_index": 1,
                        "explanation": "Removing index 0 from a dynamic array shifts all remaining elements left in O(n) time.",
                    }
                ],
            },
        ],
    },
    {
        "slug": "phase-2",
        "phase_label": "MODULE 2 · Weeks 2–3",
        "title": "Linear Structures, Hashing & Core Patterns",
        "description": "Arrays, hashing internals, two pointers, sliding windows, linked lists, monotonic stacks, and deques.",
        "order_index": 2,
        "weight": 2,
        "chapters": [
            {
                "slug": "ch-2-1",
                "title": "Arrays, Strings & Hashing",
                "summary": "Turn O(n²) range queries into O(1) lookups with prefix sums and understand hash table internals.",
                "duration": "50 min",
                "topics": ["Prefix Sums", "Difference Arrays", "2D Matrix Rotation", "Hash Collisions & Load Factor"],
                "order_index": 1,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Hashing",
                        "difficulty": "Medium",
                        "prompt": "Why does a hash table trigger rehashing when its load factor exceeds a threshold (e.g., 0.75)?",
                        "options": [
                            "To sort keys alphabetically",
                            "To keep collision chains short and preserve O(1) average lookup",
                            "To reduce total memory usage",
                            "To eliminate the need for a hash function",
                        ],
                        "correct_index": 1,
                        "explanation": "High load factors increase collisions, degrading lookup toward O(n).",
                    }
                ],
            },
            {
                "slug": "ch-2-2",
                "title": "Two Pointers & Sliding Window",
                "summary": "Collapse O(n²) pair and contiguous subarray searches into single-pass O(n) pointer invariants.",
                "duration": "50 min",
                "topics": ["Opposite-End Pointers", "Fast & Slow Pointers", "Fixed Window", "Variable Window"],
                "order_index": 2,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Sliding Window",
                        "difficulty": "Medium",
                        "prompt": "In a variable-size sliding window where both `left` and `right` only move forward, what is the worst-case time complexity?",
                        "options": ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
                        "correct_index": 1,
                        "explanation": "Each element is entered by `right` once and exited by `left` at most once, giving O(n).",
                    }
                ],
            },
            {
                "slug": "ch-2-3",
                "title": "Linked Lists, Stacks & Queues",
                "summary": "Master pointer manipulation, O(1) LRU caches, monotonic stacks, and sliding window deques.",
                "duration": "50 min",
                "topics": ["Pointer Reversal", "LRU Cache", "Monotonic Stack", "Monotonic Deque"],
                "order_index": 3,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "LRU Cache",
                        "difficulty": "Medium",
                        "prompt": "Which two data structures combine to implement an LRU Cache with O(1) `get` and `put`?",
                        "options": [
                            "Binary Search Tree + Stack",
                            "Hash Map + Doubly Linked List",
                            "Min-Heap + Array",
                            "Trie + Queue",
                        ],
                        "correct_index": 1,
                        "explanation": "Hash Map gives O(1) lookup and Doubly Linked List gives O(1) move-to-front and tail eviction.",
                    }
                ],
            },
        ],
    },
    {
        "slug": "phase-3",
        "phase_label": "MODULE 3 · Weeks 4–5",
        "title": "Searching, Sorting & Recursion",
        "description": "Comparison vs non-comparison sorts, binary search on answer, and backtracking.",
        "order_index": 3,
        "weight": 2,
        "chapters": [
            {
                "slug": "ch-3-1",
                "title": "Sorting Algorithms & Trade-offs",
                "summary": "Choose the right sort based on stability, worst-case guarantees, cache locality, and bounded keys.",
                "duration": "40 min",
                "topics": ["Merge Sort", "Quick Sort", "Heap Sort", "Stability", "Counting & Radix Sort"],
                "order_index": 1,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Sorting",
                        "difficulty": "Easy",
                        "prompt": "Which sorting algorithm guarantees O(n log n) worst-case time AND is stable?",
                        "options": ["Quick Sort", "Heap Sort", "Merge Sort", "Selection Sort"],
                        "correct_index": 2,
                        "explanation": "Merge Sort is stable and always O(n log n).",
                    }
                ],
            },
            {
                "slug": "ch-3-2",
                "title": "Binary Search & Binary Search on Answer",
                "summary": "Eliminate off-by-one bugs and apply binary search to optimization/feasibility problems.",
                "duration": "50 min",
                "topics": ["Boundary Conditions", "Lower/Upper Bound", "Rotated Arrays", "Monotonic Predicates"],
                "order_index": 2,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Binary Search on Answer",
                        "difficulty": "Medium",
                        "prompt": "What property must a feasibility predicate `f(x)` satisfy to use Binary Search on Answer?",
                        "options": [
                            "It must be linear",
                            "It must be monotonic (e.g. False...False, True...True)",
                            "It must return an integer",
                            "It must run in O(1) time",
                        ],
                        "correct_index": 1,
                        "explanation": "Monotonicity allows discarding half the search space at each step.",
                    }
                ],
            },
            {
                "slug": "ch-3-3",
                "title": "Recursion & Backtracking",
                "summary": "Explore combinatorial decision trees systematically with choose-explore-unchoose and pruning.",
                "duration": "45 min",
                "topics": ["Call Stack Frames", "State Restoration", "Subsets & Permutations", "Pruning"],
                "order_index": 3,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Backtracking",
                        "difficulty": "Medium",
                        "prompt": "How many permutations exist for n distinct elements?",
                        "options": ["2ⁿ", "n²", "n!", "n log n"],
                        "correct_index": 2,
                        "explanation": "There are n! permutations of n distinct elements.",
                    }
                ],
            },
        ],
    },
    {
        "slug": "phase-4",
        "phase_label": "MODULE 4 · Weeks 6–8",
        "title": "Trees, Heaps & Graphs",
        "description": "Hierarchical traversals, balanced/B-trees, priority queues, topological sort, shortest paths, and Union-Find.",
        "order_index": 4,
        "weight": 3,
        "chapters": [
            {
                "slug": "ch-4-1",
                "title": "Trees & Binary Search Trees (BST)",
                "summary": "Master tree recursion, Lowest Common Ancestor, BST bounds, and storage-engine B-trees.",
                "duration": "55 min",
                "topics": ["DFS & BFS", "Diameter & LCA", "Serialization", "BST Invariants", "AVL / Red-Black / B-Trees"],
                "order_index": 1,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "BST",
                        "difficulty": "Easy",
                        "prompt": "Which DFS traversal of a Binary Search Tree visits nodes in ascending sorted order?",
                        "options": ["Preorder", "Inorder", "Postorder", "Level-order BFS"],
                        "correct_index": 1,
                        "explanation": "Inorder (Left -> Root -> Right) visits BST nodes in sorted order.",
                    }
                ],
            },
            {
                "slug": "ch-4-2",
                "title": "Heaps & Priority Queues",
                "summary": "Leverage heaps for scheduling, top-K filtering, K-way merges, and running medians.",
                "duration": "45 min",
                "topics": ["Min/Max Heap", "O(n) Heapify", "Top-K Elements", "K-Way Merge", "Stream Median"],
                "order_index": 2,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Heapify",
                        "difficulty": "Medium",
                        "prompt": "What is the time complexity of building a binary heap in-place from an unsorted array of n elements (`heapify`)?",
                        "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
                        "correct_index": 2,
                        "explanation": "Bottom-up heapify runs in O(n) linear time.",
                    }
                ],
            },
            {
                "slug": "ch-4-3",
                "title": "Graphs, Topological Sort & Shortest Paths",
                "summary": "Model dependency resolution, connectivity, and weighted shortest paths across graphs.",
                "duration": "60 min",
                "topics": ["Adjacency List vs Matrix", "BFS & DFS", "Kahn’s Topological Sort", "Dijkstra & Bellman-Ford", "Union-Find"],
                "order_index": 3,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Shortest Paths",
                        "difficulty": "Medium",
                        "prompt": "When does Dijkstra’s algorithm fail to guarantee the correct shortest path?",
                        "options": [
                            "When the graph is directed",
                            "When the graph contains negative edge weights",
                            "When the graph has cycles of positive weight",
                            "When the graph is disconnected",
                        ],
                        "correct_index": 1,
                        "explanation": "Dijkstra assumes non-negative edge weights.",
                    }
                ],
            },
        ],
    },
    {
        "slug": "phase-5",
        "phase_label": "MODULE 5 · Weeks 9–10+",
        "title": "Dynamic Programming, Greedy & Specialized Topics",
        "description": "Greedy exchange arguments, core DP families, bitmasks, and tries.",
        "order_index": 5,
        "weight": 3,
        "chapters": [
            {
                "slug": "ch-5-1",
                "title": "Greedy Algorithms & Intervals",
                "summary": "Prove when local greedy choices yield global optima and master interval sorting patterns.",
                "duration": "40 min",
                "topics": ["Greedy Choice Property", "Exchange Arguments", "Interval Scheduling", "Interval Merging"],
                "order_index": 1,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Intervals",
                        "difficulty": "Medium",
                        "prompt": "To select the maximum number of non-overlapping intervals, how should you sort the intervals first?",
                        "options": [
                            "By start time descending",
                            "By end time ascending",
                            "By interval length descending",
                            "No sorting is needed",
                        ],
                        "correct_index": 1,
                        "explanation": "Sorting by earliest end time leaves maximum room for subsequent intervals.",
                    }
                ],
            },
            {
                "slug": "ch-5-2",
                "title": "Dynamic Programming (DP)",
                "summary": "Identify overlapping subproblems, formulate recurrence relations, and optimize DP space.",
                "duration": "60 min",
                "topics": ["Memoization vs Tabulation", "1D & 2D DP", "0/1 & Unbounded Knapsack", "LCS & LIS"],
                "order_index": 2,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Knapsack DP",
                        "difficulty": "Medium",
                        "prompt": "In 1D space-optimized 0/1 Knapsack, why must the capacity loop iterate backwards from `capacity` down to `w`?",
                        "options": [
                            "To sort weights automatically",
                            "To ensure each item is used at most once instead of multiple times",
                            "To avoid negative array indices",
                            "To make the loop O(log W)",
                        ],
                        "correct_index": 1,
                        "explanation": "Iterating backwards reads `dp[c - w]` from the previous item’s row.",
                    }
                ],
            },
            {
                "slug": "ch-5-3",
                "title": "Bit Manipulation & Advanced Structures",
                "summary": "Apply bitwise/bitmask tricks and Tries for autocomplete and prefix matching.",
                "duration": "40 min",
                "topics": ["Bitwise Operators", "Bitmasks", "Tries (Prefix Trees)", "Segment & Fenwick Trees"],
                "order_index": 3,
                "is_intro": False,
                "questions": [
                    {
                        "topic_tag": "Tries",
                        "difficulty": "Easy",
                        "prompt": "What is the time complexity to insert or search a word of length L in a Trie?",
                        "options": ["O(1)", "O(log n)", "O(L)", "O(n · L)"],
                        "correct_index": 2,
                        "explanation": "Trie operations traverse one node per character, taking O(L) time.",
                    }
                ],
            },
        ],
    },
]


def seed() -> None:
    db = SessionLocal()
    try:
        # 1. Upsert modules, chapters, and question bank
        intro_chapter_id = None
        for mod_data in MODULES_DATA:
            mod = db.query(Module).filter(Module.slug == mod_data["slug"]).first()
            if mod is None:
                mod = Module(
                    slug=mod_data["slug"],
                    phase_label=mod_data["phase_label"],
                    title=mod_data["title"],
                    description=mod_data["description"],
                    order_index=mod_data["order_index"],
                    weight=mod_data["weight"],
                )
                db.add(mod)
                db.flush()

            for ch_data in mod_data["chapters"]:
                ch = db.query(Chapter).filter(Chapter.slug == ch_data["slug"]).first()
                if ch is None:
                    ch = Chapter(
                        slug=ch_data["slug"],
                        module_id=mod.id,
                        title=ch_data["title"],
                        summary=ch_data["summary"],
                        duration=ch_data["duration"],
                        topics_json=json.dumps(ch_data["topics"]),
                        content_markdown=f"# {ch_data['title']}\n\n{ch_data['summary']}",
                        tutor_context=ch_data["summary"],
                        order_index=ch_data["order_index"],
                        is_intro=ch_data["is_intro"],
                    )
                    db.add(ch)
                    db.flush()

                    for idx, q in enumerate(ch_data["questions"], start=1):
                        db.add(
                            QuestionBank(
                                chapter_id=ch.id,
                                topic_tag=q["topic_tag"],
                                difficulty=q["difficulty"],
                                question_text=q["prompt"],
                                options_json=json.dumps(q["options"]),
                                correct_index=q["correct_index"],
                                explanation=q["explanation"],
                                order_index=idx,
                            )
                        )

                if ch.is_intro and intro_chapter_id is None:
                    intro_chapter_id = ch.id

        # 2. Upsert initial admin user (admin / admin)
        admin = db.query(User).filter(User.username == "admin").first()
        if admin is None:
            admin = User(
                username="admin",
                email="admin@tutorai.local",
                password_hash=hash_password("admin"),
                full_name="Admin User",
                role="admin",
                overall_skill_pct=0.0,
            )
            db.add(admin)
            db.flush()

        if intro_chapter_id is not None:
            prog = (
                db.query(UserProgress)
                .filter(UserProgress.user_id == admin.id, UserProgress.chapter_id == intro_chapter_id)
                .first()
            )
            if prog is None:
                db.add(
                    UserProgress(
                        user_id=admin.id,
                        chapter_id=intro_chapter_id,
                        is_unlocked=True,
                        chapter_read=False,
                        test_completed=False,
                        best_score_pct=0.0,
                    )
                )

        db.commit()
        print("Database seeded successfully (admin/admin + 5 modules + 14 chapters).")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
