/**
 * Data Interpretation (30 across 6 subtopics) & Technical Aptitude (66 across 11 subtopics) = 96 Questions
 */

const mk = (code, category, topic, subtopic, difficulty, question, options, correctOption, explanation, steps = [], tag = 'General Placement') => ({
  questionCode: code,
  category,
  topic,
  subtopic,
  difficulty,
  question,
  options,
  correctOption,
  explanation,
  steps: steps.length ? steps : [explanation],
  recommendedTimeSeconds: difficulty === 'easy' ? 50 : difficulty === 'medium' ? 75 : 95,
  marks: 1,
  negativeMarks: 0.25,
  companyTag: tag,
  sourceLabel: 'Original Practice Content',
  status: 'active'
});

const D = (code, topic, diff, q, opts, ans, exp, tag = 'Deloitte') =>
  mk(code, 'data_interpretation', topic, topic, diff, q, opts, ans, exp, [exp], tag);

const T = (code, topic, diff, q, opts, ans, exp, tag = 'TCS') =>
  mk(code, 'technical', topic, topic, diff, q, opts, ans, exp, [exp], tag);

const PLACEMENT_TABLE =
  'Campus Placement Table (Students Placed by Branch & Year):\n' +
  'Branch | 2023 | 2024 | 2025\n' +
  'CSE    | 120  | 150  | 180\n' +
  'IT     |  80  | 100  | 120\n' +
  'ECE    |  60  |  75  |  90\n' +
  'MECH   |  40  |  45  |  50';

const BAR_REVENUE =
  'Quarterly Cloud Revenue (₹ Crores):\n' +
  'Q1: 40 | Q2: 50 | Q3: 65 | Q4: 85';

const PIE_BUDGET =
  'IT Department Annual Budget ₹200 Lakhs Breakdown:\n' +
  'Engineering Salaries: 45% | Cloud Infra: 25% | Security & QA: 15% | Training: 10% | Misc: 5%';

const LINE_USERS =
  'Monthly Active Users (in thousands):\n' +
  'Jan: 20 -> Feb: 25 -> Mar: 35 -> Apr: 30 -> May: 45 -> Jun: 60';

const CASELET_TEXT =
  'Caselet: An EdTech cohort has 400 students. 60% chose Full-Stack, 25% chose Data Science, and the rest chose Cloud DevOps. Among Full-Stack students, 75% completed their capstone; among Data Science, 80% completed; among Cloud DevOps, 50% completed.';

const MIXED_DATA =
  'Sales & Profit Margin Table:\n' +
  'Year | Revenue (₹ Cr) | Profit Margin (% of Revenue)\n' +
  '2022 | 200            | 15%\n' +
  '2023 | 250            | 20%\n' +
  '2024 | 300            | 25%';

export const APTITUDE_DI_BANK = [
  // 1. Tables (5)
  D('APT-DI-001', 'Tables', 'easy', `${PLACEMENT_TABLE}\n\nWhat is the total number of placements across all branches in 2024?`, ['370', '350', '390', '360'], 0, '150 + 100 + 75 + 45 = 370.'),
  D('APT-DI-002', 'Tables', 'easy', `${PLACEMENT_TABLE}\n\nWhat is the percentage growth in CSE placements from 2023 to 2025?`, ['50%', '40%', '33.3%', '60%'], 0, '(180 - 120)/120 * 100 = 50%.'),
  D('APT-DI-003', 'Tables', 'medium', `${PLACEMENT_TABLE}\n\nWhat is the average annual placement for IT across 2023–2025?`, ['100', '95', '105', '110'], 0, '(80 + 100 + 120)/3 = 100.'),
  D('APT-DI-004', 'Tables', 'medium', `${PLACEMENT_TABLE}\n\nWhat is the ratio of total ECE placements (2023-2025) to total MECH placements (2023-2025)?`, ['5:3', '3:2', '9:5', '4:3'], 0, 'ECE = 225, MECH = 135 => 225/135 = 5:3.'),
  D('APT-DI-005', 'Tables', 'hard', `${PLACEMENT_TABLE}\n\nWhat approximate percentage of all 2025 placements came from CSE + IT combined?`, ['68.2%', '62.5%', '71.4%', '65.0%'], 0, '(180+120)/(180+120+90+50) = 300/440 = 68.18%.'),

  // 2. Bar Graphs (5)
  D('APT-DI-006', 'Bar Graphs', 'easy', `${BAR_REVENUE}\n\nWhat is the total annual cloud revenue across all 4 quarters?`, ['₹240 Cr', '₹230 Cr', '₹250 Cr', '₹220 Cr'], 0, '40 + 50 + 65 + 85 = 240 Cr.'),
  D('APT-DI-007', 'Bar Graphs', 'easy', `${BAR_REVENUE}\n\nBy what percentage did Q2 revenue increase over Q1?`, ['25%', '20%', '10%', '30%'], 0, '(50 - 40)/40 * 100 = 25%.'),
  D('APT-DI-008', 'Bar Graphs', 'medium', `${BAR_REVENUE}\n\nWhat is the difference between H2 (Q3+Q4) revenue and H1 (Q1+Q2) revenue?`, ['₹60 Cr', '₹50 Cr', '₹70 Cr', '₹45 Cr'], 0, '(65+85) - (40+50) = 150 - 90 = 60 Cr.'),
  D('APT-DI-009', 'Bar Graphs', 'medium', `${BAR_REVENUE}\n\nWhat is the average quarterly revenue (₹ Cr)?`, ['60', '55', '65', '62.5'], 0, '240 / 4 = 60 Cr.'),
  D('APT-DI-010', 'Bar Graphs', 'hard', `${BAR_REVENUE}\n\nIf Q5 grows by the same percentage over Q4 as Q3 grew over Q2 (30%), what will Q5 revenue be (₹ Cr)?`, ['110.5', '105.0', '115.5', '102.0'], 0, '85 * 1.30 = 110.5 Cr.'),

  // 3. Pie Charts (5)
  D('APT-DI-011', 'Pie Charts', 'easy', `${PIE_BUDGET}\n\nHow much is spent on Cloud Infra (₹ Lakhs)?`, ['50', '45', '40', '55'], 0, '25% of 200 = 50 Lakhs.'),
  D('APT-DI-012', 'Pie Charts', 'easy', `${PIE_BUDGET}\n\nWhat is the central angle (degrees) for Security & QA (15%)?`, ['54°', '45°', '60°', '36°'], 0, '0.15 * 360 = 54 degrees.'),
  D('APT-DI-013', 'Pie Charts', 'medium', `${PIE_BUDGET}\n\nHow much more is allocated to Engineering Salaries than Cloud Infra (₹ Lakhs)?`, ['40', '35', '50', '30'], 0, '(45% - 25%) of 200 = 20% of 200 = 40 Lakhs.'),
  D('APT-DI-014', 'Pie Charts', 'medium', `${PIE_BUDGET}\n\nWhat is the ratio of Training + Misc spending to Security & QA spending?`, ['1:1', '2:3', '4:3', '3:2'], 0, '(10% + 5%) : 15% = 15:15 = 1:1.'),
  D('APT-DI-015', 'Pie Charts', 'hard', `${PIE_BUDGET}\n\nIf Total Budget rises 20% next year and Cloud Infra share drops to 20% of the new budget, what is the new Cloud Infra spend (₹ Lakhs)?`, ['48', '50', '44', '52'], 0, 'New budget = 240; 20% of 240 = 48 Lakhs.'),

  // 4. Line Graphs (5)
  D('APT-DI-016', 'Line Graphs', 'easy', `${LINE_USERS}\n\nIn which month did Monthly Active Users decline compared to the previous month?`, ['April', 'March', 'May', 'February'], 0, 'Dropped from 35k in Mar to 30k in Apr.'),
  D('APT-DI-017', 'Line Graphs', 'easy', `${LINE_USERS}\n\nWhat was the overall percentage growth from Jan to Jun?`, ['200%', '150%', '300%', '100%'], 0, '(60 - 20)/20 * 100 = 200%.'),
  D('APT-DI-018', 'Line Graphs', 'medium', `${LINE_USERS}\n\nWhich month-to-month transition had the highest percentage increase?`, ['Apr to May', 'Feb to Mar', 'May to Jun', 'Jan to Feb'], 0, 'Apr->May: +15/30 = 50% (Feb->Mar is +10/25=40%, May->Jun is +15/45=33.3%).'),
  D('APT-DI-019', 'Line Graphs', 'medium', `${LINE_USERS}\n\nWhat is the average MAU across the 6 months (in thousands)?`, ['35.83', '34.50', '37.00', '36.25'], 0, '(20+25+35+30+45+60)/6 = 215/6 = 35.83k.'),
  D('APT-DI-020', 'Line Graphs', 'hard', `${LINE_USERS}\n\nWhat is the ratio of total MAU in Q1 (Jan-Mar) to Q2 (Apr-Jun)?`, ['16:27', '8:15', '17:27', '4:7'], 0, 'Q1 = 80, Q2 = 135 => 80:135 = 16:27.'),

  // 5. Caselets (5)
  D('APT-DI-021', 'Caselets', 'easy', `${CASELET_TEXT}\n\nHow many students chose Cloud DevOps?`, ['60', '50', '80', '100'], 0, '100% - (60% + 25%) = 15% of 400 = 60.'),
  D('APT-DI-022', 'Caselets', 'easy', `${CASELET_TEXT}\n\nHow many Full-Stack students completed their capstone?`, ['180', '160', '200', '150'], 0, '60% of 400 = 240; 75% of 240 = 180.'),
  D('APT-DI-023', 'Caselets', 'medium', `${CASELET_TEXT}\n\nWhat is the total number of students across all tracks who completed their capstone?`, ['290', '280', '300', '270'], 0, 'FS=180, DS=0.8*100=80, Cloud=0.5*60=30 => 180+80+30 = 290.'),
  D('APT-DI-024', 'Caselets', 'medium', `${CASELET_TEXT}\n\nWhat percentage of the entire cohort completed their capstone?`, ['72.5%', '75.0%', '70.0%', '68.5%'], 0, '290 / 400 * 100 = 72.5%.'),
  D('APT-DI-025', 'Caselets', 'hard', `${CASELET_TEXT}\n\nWhat is the ratio of non-completers in Full-Stack to non-completers in Cloud DevOps?`, ['2:1', '3:1', '3:2', '4:3'], 0, 'FS non-completers = 240-180=60; Cloud non-completers = 60-30=30 => 60:30 = 2:1.'),

  // 6. Mixed Graphs (5)
  D('APT-DI-026', 'Mixed Graphs', 'easy', `${MIXED_DATA}\n\nWhat was the total profit (₹ Cr) in 2022?`, ['30', '25', '35', '40'], 0, '15% of 200 = 30 Cr.'),
  D('APT-DI-027', 'Mixed Graphs', 'easy', `${MIXED_DATA}\n\nWhat was the profit (₹ Cr) in 2024?`, ['75', '60', '80', '70'], 0, '25% of 300 = 75 Cr.'),
  D('APT-DI-028', 'Mixed Graphs', 'medium', `${MIXED_DATA}\n\nBy what percentage did Profit increase from 2022 to 2024?`, ['150%', '100%', '125%', '75%'], 0, 'Profit went from 30 Cr to 75 Cr => (45/30)*100 = 150%.'),
  D('APT-DI-029', 'Mixed Graphs', 'medium', `${MIXED_DATA}\n\nWhat was the total operating cost (Revenue - Profit) in 2023 (₹ Cr)?`, ['200', '190', '210', '180'], 0, 'Profit = 20% of 250 = 50 Cr; Cost = 250 - 50 = 200 Cr.'),
  D('APT-DI-030', 'Mixed Graphs', 'hard', `${MIXED_DATA}\n\nWhat is the overall combined profit margin across all three years (Total Profit / Total Revenue)?`, ['20.67%', '20.00%', '21.50%', '19.33%'], 0, 'Total Profit = 30+50+75 = 155; Total Rev = 200+250+300 = 750; 155/750 = 20.67%.')
];

export const APTITUDE_TECH_BANK = [
  // 1. C Programming (6)
  T('APT-T-001', 'C Programming', 'easy', 'In C, what does `sizeof(char)` always evaluate to according to the C standard?', ['1 byte', '2 bytes', '4 bytes', 'Platform dependent (1 or 2)'], 0, 'sizeof(char) is defined as 1 byte by the C standard.'),
  T('APT-T-002', 'C Programming', 'easy', 'Which storage class in C retains a local variable’s value across multiple function calls?', ['auto', 'register', 'static', 'extern'], 2, '`static` local variables preserve value across invocations.'),
  T('APT-T-003', 'C Programming', 'medium', 'In C, if `int arr[5] = {10, 20, 30, 40, 50};`, what is `*(arr + 3)`?', ['30', '40', 'Address of arr[3]', 'Undefined'], 1, 'Pointer arithmetic advances by 3 * sizeof(int) -> arr[3] = 40.'),
  T('APT-T-004', 'C Programming', 'medium', 'What is a dangling pointer in C?', ['A pointer initialized to NULL', 'A pointer referencing freed/deallocated memory', 'A pointer to a constant integer', 'A void pointer'], 1, 'Freeing memory without nullifying the pointer leaves a dangling pointer.'),
  T('APT-T-005', 'C Programming', 'hard', 'What is the output of: `int x = 5; printf("%d", x++ + ++x);` in standard C?', ['11', '12', '13', 'Undefined Behavior'], 3, 'Modifying `x` twice between sequence points causes Undefined Behavior in C.'),
  T('APT-T-006', 'C Programming', 'hard', 'Difference between `struct` and `union` in C:', ['Union members share the same memory location; struct allocates separate space for each', 'Struct cannot hold pointers', 'Union supports inheritance', 'Struct size equals largest member'], 0, 'Union size is at least its largest member and shares storage.'),

  // 2. C++ (6)
  T('APT-T-007', 'C++', 'easy', 'Which C++ feature ensures a resource acquired in a constructor is automatically released in the destructor?', ['RAII', 'RTTI', 'SFINAE', 'ADL'], 0, 'Resource Acquisition Is Initialization (RAII).'),
  T('APT-T-008', 'C++', 'easy', 'What is the default access specifier for members of a `class` vs. a `struct` in C++?', ['class: private, struct: public', 'Both public', 'Both private', 'class: protected, struct: public'], 0, 'Class defaults to private; struct defaults to public.'),
  T('APT-T-009', 'C++', 'medium', 'Why should a polymorphic base class declare its destructor as `virtual`?', ['To allow multiple constructors', 'To ensure derived destructors execute when deleting via base pointer', 'To disable copy semantics', 'To inline virtual calls'], 1, 'Without virtual destructor, deleting a derived object via Base* causes undefined/partial destruction.'),
  T('APT-T-010', 'C++', 'medium', 'Which smart pointer allows shared ownership without incrementing the reference count (preventing cycles)?', ['unique_ptr', 'shared_ptr', 'weak_ptr', 'auto_ptr'], 2, 'weak_ptr observes shared_ptr without owning/extending lifetime.'),
  T('APT-T-011', 'C++', 'hard', 'What is the time complexity of `std::unordered_map::find` on average vs. `std::map::find`?', ['O(1) vs O(log N)', 'O(log N) vs O(1)', 'Both O(1)', 'Both O(log N)'], 0, 'unordered_map uses hash table; map uses Red-Black Tree.'),
  T('APT-T-012', 'C++', 'hard', 'What does `std::move(obj)` actually do at runtime?', ['Moves bytes immediately', 'Casts obj to an rvalue reference enabling move constructor/assignment', 'Deletes obj from heap', 'Deep-copies obj'], 1, 'std::move is purely an unconditional cast to T&&.'),

  // 3. Java (6)
  T('APT-T-013', 'Java', 'easy', 'In Java, which keyword prevents a class from being subclassed?', ['static', 'final', 'abstract', 'sealed'], 1, 'A `final` class cannot be extended.'),
  T('APT-T-014', 'Java', 'easy', 'Why does `new String("abc") == new String("abc")` evaluate to `false` in Java?', ['== compares object references rather than string contents', 'Strings are mutable', 'String pool deletes duplicates', 'Compilation error'], 0, 'Use `.equals()` for value equality.'),
  T('APT-T-015', 'Java', 'medium', 'Which Java collection maintains insertion order and allows O(1) average lookup?', ['HashSet', 'LinkedHashMap', 'TreeMap', 'PriorityQueue'], 1, 'LinkedHashMap pairs hash buckets with a doubly-linked list.'),
  T('APT-T-016', 'Java', 'medium', 'In Java, if `equals()` is overridden, why must `hashCode()` also be overridden?', ['JVM crashes otherwise', 'Equal objects must produce equal hashCodes for HashMap/HashSet correctness', 'Required by Serializable', 'Required for garbage collection'], 1, 'Breaks hash bucket lookups if violated.'),
  T('APT-T-017', 'Java', 'hard', 'In Java 8+, when a single bucket in `HashMap` exceeds TREEIFY_THRESHOLD (8) with capacity >= 64, what does the bucket convert into?', ['AVL Tree', 'Red-Black Tree', 'B-Tree', 'Skip List'], 1, 'Converts linked list into balanced Red-Black Tree for O(log N) worst-case bucket lookup.'),
  T('APT-T-018', 'Java', 'hard', 'Which statement about `ConcurrentHashMap` in Java 8+ is accurate?', ['It locks the entire map on every read', 'Reads are generally lock-free (volatile) and writes lock only the target bin/CAS', 'It allows null keys and null values', 'It guarantees sorted key iteration'], 1, 'Uses CAS + bin-level synchronized locking and forbids nulls.'),

  // 4. Python (6)
  T('APT-T-019', 'Python', 'easy', 'Which Python built-in type is immutable?', ['list', 'dict', 'set', 'tuple'], 3, 'Tuples are immutable.'),
  T('APT-T-020', 'Python', 'easy', 'What does `[x*x for x in range(4) if x % 2 == 1]` evaluate to?', ['[1, 9]', '[0, 4]', '[1, 4, 9]', '[1, 3]'], 0, 'Odd values in 0..3 are 1 and 3 -> squares 1 and 9.'),
  T('APT-T-021', 'Python', 'medium', 'What is a pitfall of `def add_item(x, lst=[]): lst.append(x); return lst`?', ['Syntax error', 'Default mutable list is shared across calls', 'Returns None', 'Infinite recursion'], 1, 'Default argument objects are evaluated once at function definition time.'),
  T('APT-T-022', 'Python', 'medium', 'Difference between `is` and `==` in Python:', ['`is` checks object identity (`id`), `==` checks value equality', '`is` is faster for all big integers', 'They are identical', '`==` checks memory address'], 0, '`is` checks `id(a) == id(b)`.'),
  T('APT-T-023', 'Python', 'hard', 'Why does CPython’s GIL limit multi-threaded CPU-bound Python code?', ['Threads cannot share memory', 'Only one thread executes Python bytecode at a time per process', 'Python lacks OS threads', 'GIL blocks async/await I/O'], 1, 'Use multiprocessing for CPU-bound parallelism in CPython.'),
  T('APT-T-024', 'Python', 'hard', 'What does `yield` inside a Python function create?', ['A coroutine locked on disk', 'A lazy generator object returning values on demand with O(1) memory', 'A deep copy of a list', 'A static variable'], 1, 'Generators pause execution and yield values lazily.'),

  // 5. OOP (6)
  T('APT-T-025', 'OOP', 'easy', 'Binding data and the methods operating on that data into a single unit with controlled access is:', ['Polymorphism', 'Encapsulation', 'Inheritance', 'Overloading'], 1, 'Definition of Encapsulation.'),
  T('APT-T-026', 'OOP', 'easy', 'Which relationship best represents Inheritance ("is-a") vs. Composition ("has-a")?', ['Car IS-A Engine', 'Car HAS-A Engine; Sedan IS-A Car', 'Sedan HAS-A Car', 'Engine IS-A Car'], 1, 'Composition = HAS-A, Inheritance = IS-A.'),
  T('APT-T-027', 'OOP', 'medium', 'Method overloading vs. method overriding:', ['Overloading is compile-time same name/different params; overriding is runtime subclass redefinition', 'Both resolve at compile time', 'Overriding changes only return type', 'Overloading requires inheritance'], 0, 'Static vs dynamic polymorphism.'),
  T('APT-T-028', 'OOP', 'medium', 'Which SOLID principle states "subtypes must be substitutable for their base types without altering correctness"?', ['Single Responsibility', 'Open-Closed', 'Liskov Substitution Principle', 'Interface Segregation'], 2, 'Liskov Substitution Principle (L in SOLID).'),
  T('APT-T-029', 'OOP', 'hard', 'What is the "Diamond Problem" in multiple inheritance?', ['Circular imports', 'Ambiguity when a class inherits from two classes sharing a common base class', 'Memory leak in destructors', 'Too many interfaces'], 1, 'Solved via virtual inheritance in C++ or C3 MRO in Python.'),
  T('APT-T-030', 'OOP', 'hard', 'Why is Composition often preferred over deep Inheritance hierarchies?', ['Avoids fragile base-class coupling and allows runtime behavior swapping', 'Composition forbids interfaces', 'Inheritance cannot reuse code', 'Composition is always faster CPU-wise'], 0, 'Favor composition over inheritance for flexibility.'),

  // 6. DBMS (6)
  T('APT-T-031', 'DBMS', 'easy', 'Which normal form eliminates partial dependency of non-prime attributes on a composite primary key?', ['1NF', '2NF', '3NF', 'BCNF'], 1, '2NF removes partial dependencies on part of a candidate key.'),
  T('APT-T-032', 'DBMS', 'easy', 'Which ACID property guarantees that a committed transaction persists even after a sudden power failure?', ['Atomicity', 'Consistency', 'Isolation', 'Durability'], 3, 'Durability ensures committed changes survive crashes.'),
  T('APT-T-033', 'DBMS', 'medium', 'What anomaly is prevented by 3NF?', ['Non-atomic cells', 'Transitive dependency between non-prime attributes', 'Multi-valued dependencies', 'Duplicate rows'], 1, '3NF removes A -> B -> C transitive dependencies.'),
  T('APT-T-034', 'DBMS', 'medium', 'Which data structure do most relational databases use for standard table indexes?', ['Hash Trie', 'B+ Tree', 'Circular Queue', 'Max-Heap'], 1, 'B+ Trees support both point lookups and sorted range scans efficiently.'),
  T('APT-T-035', 'DBMS', 'hard', 'Which isolation level in SQL prevents Dirty Reads and Non-Repeatable Reads, yet may still allow Phantom Reads (in standard SQL spec)?', ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'], 2, 'Repeatable Read locks existing rows; Serializable prevents phantoms.'),
  T('APT-T-036', 'DBMS', 'hard', 'If a relation has determinant X -> Y where X is NOT a superkey, which normal form does it violate?', ['1NF', '2NF', 'BCNF', '4NF'], 2, 'BCNF requires every non-trivial determinant to be a superkey.'),

  // 7. SQL (6)
  T('APT-T-037', 'SQL', 'easy', 'Which SQL clause filters groups AFTER `GROUP BY` aggregation?', ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], 1, 'WHERE filters rows before grouping; HAVING filters groups after.'),
  T('APT-T-038', 'SQL', 'easy', 'What does `LEFT JOIN` return when a row in the left table has no match in the right table?', ['Drops the left row', 'Includes the left row with NULLs for right columns', 'Throws an error', 'Duplicates the left row'], 1, 'Left table rows are preserved with NULL padding.'),
  T('APT-T-039', 'SQL', 'medium', 'What is the difference between `DELETE FROM t` and `TRUNCATE TABLE t`?', ['DELETE is DML logged per row and can have WHERE/rollback; TRUNCATE is fast DDL page deallocation', 'TRUNCATE supports WHERE clause', 'DELETE removes table schema', 'They are identical'], 0, 'DML vs DDL semantics.'),
  T('APT-T-040', 'SQL', 'medium', 'Given scores [100, 90, 90, 80], what ranks does `DENSE_RANK() OVER (ORDER BY score DESC)` assign?', ['1, 2, 2, 3', '1, 2, 2, 4', '1, 2, 3, 4', '1, 1, 2, 3'], 0, 'DENSE_RANK does not leave gaps after ties (1, 2, 2, 3).'),
  T('APT-T-041', 'SQL', 'hard', 'Which SQL condition correctly finds rows where `managerId` is missing?', ['managerId = NULL', 'managerId IS NULL', 'managerId == NULL', 'NOT managerId'], 1, 'In SQL three-valued logic, comparisons with = NULL yield UNKNOWN; use IS NULL.'),
  T('APT-T-042', 'SQL', 'hard', 'For query `WHERE dept = "IT" AND salary > 50000 ORDER BY joined_at DESC`, what composite index order follows the ESR (Equality-Sort-Range) rule?', ['(salary, dept, joined_at)', '(dept, joined_at, salary)', '(joined_at, salary, dept)', '(dept, salary, joined_at)'], 1, 'Equality (dept) -> Sort (joined_at) -> Range (salary).'),

  // 8. Operating Systems (6)
  T('APT-T-043', 'Operating Systems', 'easy', 'Which OS scheduling algorithm suffers from the Convoy Effect when a long CPU-bound process arrives first?', ['Round Robin', 'FCFS', 'SJF', 'MLFQ'], 1, 'Short jobs wait behind one long CPU burst in FCFS.'),
  T('APT-T-044', 'Operating Systems', 'easy', 'Threads belonging to the same process share:', ['Stack and Registers', 'Heap, Code, and Open Files', 'Program Counter only', 'Nothing'], 1, 'Threads share address space/heap/files and have private stacks/registers.'),
  T('APT-T-045', 'Operating Systems', 'medium', 'Which page replacement algorithm can exhibit Belady’s Anomaly (more frames causing more page faults)?', ['LRU', 'Optimal', 'FIFO', 'LFU'], 2, 'FIFO lacks the stack property and can suffer Belady’s Anomaly.'),
  T('APT-T-046', 'Operating Systems', 'medium', 'What is Thrashing in virtual memory?', ['Disk fragmentation', 'System spends more time paging/swapping than executing instructions', 'CPU overheating', 'Deadlock on mutex'], 1, 'Occurs when combined working sets exceed available RAM frames.'),
  T('APT-T-047', 'Operating Systems', 'hard', 'TLB hit ratio is 90%, TLB lookup = 10 ns, RAM access = 100 ns. With single-level paging, what is Effective Memory Access Time (ns)?', ['110 ns', '120 ns', '100 ns', '130 ns'], 1, '0.9*(10+100) + 0.1*(10+100+100) = 99 + 21 = 120 ns.'),
  T('APT-T-048', 'Operating Systems', 'hard', 'Which mechanism resolves Priority Inversion in real-time scheduling?', ['Round-robin slicing', 'Priority Inheritance Protocol', 'FIFO queuing', 'Disabling interrupts forever'], 1, 'Temporarily elevates low-priority lock holder to highest waiter priority.'),

  // 9. Computer Networks (6)
  T('APT-T-049', 'Computer Networks', 'easy', 'Which protocol translates human-readable domain names into IP addresses?', ['ARP', 'DNS', 'DHCP', 'ICMP'], 1, 'Domain Name System (DNS).'),
  T('APT-T-050', 'Computer Networks', 'easy', 'Which OSI layer handles logical IP addressing and packet routing?', ['Data Link (Layer 2)', 'Network (Layer 3)', 'Transport (Layer 4)', 'Session (Layer 5)'], 1, 'Layer 3 (Network) handles IP & routing.'),
  T('APT-T-051', 'Computer Networks', 'medium', 'How many usable host IPv4 addresses exist in a `/26` subnet?', ['62', '64', '30', '126'], 0, 'Host bits = 32 - 26 = 6 => 2^6 - 2 = 62 usable hosts.'),
  T('APT-T-052', 'Computer Networks', 'medium', 'Which HTTP status code specifically indicates authenticated identity lacks permission (authorization failure)?', ['400', '401', '403', '404'], 2, '401 = Unauthenticated; 403 = Forbidden (unauthorized).'),
  T('APT-T-053', 'Computer Networks', 'hard', 'Why does TCP enter the `TIME_WAIT` state for 2*MSL after sending the final ACK?', ['To flush RAM cache', 'To ensure delayed duplicate packets expire and remote receives final ACK', 'To renew DHCP lease', 'To encrypt TLS keys'], 1, 'Prevents old packets from corrupting a new connection on the same 4-tuple.'),
  T('APT-T-054', 'Computer Networks', 'hard', 'How does HTTP/3 (QUIC) eliminate TCP Head-of-Line blocking?', ['Runs independent multiplexed streams over UDP', 'Uses larger MTU frames', 'Disables congestion control', 'Uses 4-way handshake'], 0, 'Packet loss on one QUIC stream does not stall other independent streams.'),

  // 10. Output Prediction (6)
  T('APT-T-055', 'Output Prediction', 'easy', 'JavaScript output:\n`console.log(typeof null, Array.isArray([]));`', ['null true', 'object true', 'object false', 'undefined true'], 1, 'In JS, `typeof null === "object"` (historical quirk) and `Array.isArray([]) === true`.'),
  T('APT-T-056', 'Output Prediction', 'easy', 'Python output:\n`a = [1, 2, 3]; b = a; b.append(4); print(len(a))`', ['3', '4', 'Error', 'None'], 1, '`b` aliases the same list object as `a`, so `len(a)` becomes 4.'),
  T('APT-T-057', 'Output Prediction', 'medium', 'JavaScript event loop output:\n`console.log(1); setTimeout(()=>console.log(2),0); Promise.resolve().then(()=>console.log(3)); console.log(4);`', ['1 2 3 4', '1 4 2 3', '1 4 3 2', '1 3 4 2'], 2, 'Sync (1, 4) -> Microtask Promise (3) -> Macrotask setTimeout (2).'),
  T('APT-T-058', 'Output Prediction', 'medium', 'C output:\n`int a = 10, b = 20; int *p = &a; *p = 30; printf("%d %d", a, b);`', ['10 20', '30 20', '30 30', '10 30'], 1, '`*p = 30` modifies `a` via pointer; `b` remains 20.'),
  T('APT-T-059', 'Output Prediction', 'hard', 'JavaScript closure loop output:\n`for (var i = 0; i < 3; i++) { setTimeout(() => process.stdout.write(String(i)), 0); }`', ['012', '333', '000', '123'], 1, '`var` is function-scoped, so all 3 callbacks share `i === 3` after loop ends.'),
  T('APT-T-060', 'Output Prediction', 'hard', 'Python output:\n`x = [[0]*2]*3; x[0][0] = 5; print(x[2][0])`', ['0', '5', 'Error', '2'], 1, '`[[0]*2]*3` creates 3 references to the SAME inner list, so mutating `x[0][0]` updates `x[2][0]` to 5.'),

  // 11. Code Tracing (6)
  T('APT-T-061', 'Code Tracing', 'easy', 'Trace:\n`int s = 0; for (int i = 1; i <= 5; i++) s += i * 2;` What is `s`?', ['15', '30', '20', '25'], 1, '2 + 4 + 6 + 8 + 10 = 30.'),
  T('APT-T-062', 'Code Tracing', 'easy', 'Trace:\n`function f(n){ return n<=1 ? 1 : n * f(n-1); } f(5)` returns:', ['24', '120', '60', '720'], 1, '5! = 120.'),
  T('APT-T-063', 'Code Tracing', 'medium', 'Trace mystery function:\n`int f(int a, int b) { return b == 0 ? a : f(b, a % b); }` What does `f(48, 18)` return?', ['3', '6', '9', '12'], 1, 'Euclidean GCD(48, 18) = 6.'),
  T('APT-T-064', 'Code Tracing', 'medium', 'Trace:\n`int cnt = 0; for (int i = 1; i < 64; i *= 2) cnt++;` What is `cnt`?', ['5', '6', '7', '63'], 1, 'i takes values 1, 2, 4, 8, 16, 32 -> 6 iterations.'),
  T('APT-T-065', 'Code Tracing', 'hard', 'Trace bitwise loop:\n`int c = 0, n = 29; while (n) { n &= (n - 1); c++; }` What is `c`?', ['3', '4', '5', '2'], 1, '29 in binary is 11101 -> 4 set bits -> c = 4.'),
  T('APT-T-066', 'Code Tracing', 'hard', 'Trace DP loop:\n`dp = [0,1]; for i in 2..6: dp[i] = dp[i-1] + dp[i-2]` What is `dp[6]`?', ['5', '8', '13', '21'], 1, '0, 1, 1, 2, 3, 5, 8 => dp[6] = 8.')
];
