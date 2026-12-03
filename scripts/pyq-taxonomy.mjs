import { readFileSync } from 'node:fs';

const practiceTopicCorrections = JSON.parse(
  readFileSync(new URL('../references/pyq-practice-topic-corrections.json', import.meta.url), 'utf8')
);

export const PYQ_BANK_VERSION = 'gate-and-cs-exams-1990-2026-v38-checked-practice';
export const PYQ_BANK_QUESTION_COUNT = 4334;

export const PYQ_TAXONOMY = [
  {
    slug: 'general-aptitude',
    label: 'General Aptitude',
    topics: [{ slug: 'general-aptitude', label: 'General Aptitude' }]
  },
  {
    slug: 'discrete-mathematics',
    label: 'Discrete Mathematics',
    topics: [
      { slug: 'propositional-logic', label: 'Propositional and Predicate Logic' },
      { slug: 'set-theory', label: 'Set Theory' },
      { slug: 'relation', label: 'Relation' },
      { slug: 'functions', label: 'Functions' },
      { slug: 'lattice', label: 'Lattice' },
      { slug: 'group-theory', label: 'Group Theory' },
      { slug: 'modular-arithmetic', label: 'Modular Arithmetic' },
      { slug: 'graph-theory', label: 'Graph Theory' },
      { slug: 'planar-graph', label: 'Planar Graph' },
      { slug: 'combination', label: 'Combination' },
      { slug: 'recurrence', label: 'Recurrence' }
    ]
  },
  {
    slug: 'engineering-mathematics',
    label: 'Engineering Mathematics',
    topics: [
      { slug: 'linear-algebra', label: 'Linear Algebra' },
      { slug: 'calculus', label: 'Calculus' },
      { slug: 'probability-statistics', label: 'Probability & Statistics' }
    ]
  },
  {
    slug: 'digital-logic',
    label: 'Digital Logic',
    topics: [
      { slug: 'number-system', label: 'Number System' },
      { slug: 'boolean-algebra', label: 'Boolean Algebra' },
      { slug: 'combinational-circuit', label: 'Combinational Circuit' },
      { slug: 'sequential-circuit', label: 'Sequential Circuit' }
    ]
  },
  {
    slug: 'coa',
    label: 'Computer Organization',
    topics: [
      { slug: 'machine-instruction', label: 'Machine Instruction' },
      { slug: 'addressing-modes', label: 'Addressing Modes' },
      { slug: 'alu-data-path-and-control-unit', label: 'ALU Data Path and Control Unit' },
      { slug: 'io-interface', label: 'IO Interface' },
      { slug: 'interrupt', label: 'Interrupt' },
      { slug: 'pipeline-processor', label: 'Pipeline Processor' },
      { slug: 'cache-memory', label: 'Cache Memory' },
      { slug: 'secondary-storage', label: 'Secondary Storage' },
      { slug: 'memory-chip-design', label: 'Memory Chip Design' }
    ]
  },
  {
    slug: 'c-programming',
    label: 'C Programming',
    topics: [
      { slug: 'arithmetic-operation', label: 'Arithmetic Operation' },
      { slug: 'conditional-statement', label: 'Conditional Statement' },
      { slug: 'loops', label: 'Loops' },
      { slug: 'array-and-pointer', label: 'Array and Pointer' },
      { slug: 'function', label: 'Function' }
    ]
  },
  {
    slug: 'data-structure',
    label: 'Data Structure',
    topics: [
      { slug: 'array', label: 'Array' },
      { slug: 'linked-list', label: 'Linked List' },
      { slug: 'stack', label: 'Stack' },
      { slug: 'queue', label: 'Queue' },
      { slug: 'binary-tree', label: 'Binary Tree' },
      { slug: 'binary-search-tree', label: 'Binary Search Tree' },
      { slug: 'avl-tree', label: 'AVL Tree' },
      { slug: 'b-tree', label: 'B Tree' },
      { slug: 'b-plus-tree', label: 'B+ Tree' },
      { slug: 'heap-tree', label: 'Heap Tree' },
      { slug: 'n-ary-tree', label: 'n-ary Tree' },
      { slug: 'hashing', label: 'Hashing' }
    ]
  },
  {
    slug: 'algorithms',
    label: 'Algorithms',
    topics: [
      { slug: 'asymptotic-notation', label: 'Asymptotic Notation' },
      { slug: 'recurrence-relation', label: 'Recurrence Relation' },
      { slug: 'algorithm-design', label: 'Algorithm Design Paradigms' },
      { slug: 'complexity-theory', label: 'Complexity Classes and Reductions' },
      { slug: 'divide-and-conquer', label: 'Divide and Conquer' },
      { slug: 'searching', label: 'Searching' },
      { slug: 'sorting', label: 'Sorting' },
      { slug: 'greedy-technique', label: 'Greedy Technique' },
      { slug: 'minimum-spanning-tree', label: 'Minimum Spanning Tree' },
      { slug: 'shortest-path', label: 'Shortest Path' },
      { slug: 'graph-traversal', label: 'Graph Traversal' },
      { slug: 'dynamic-programming', label: 'Dynamic Programming' }
    ]
  },
  {
    slug: 'theory-of-computation',
    label: 'Theory of Computation',
    topics: [
      { slug: 'regular-expression', label: 'Regular Expression' },
      { slug: 'regular-grammar', label: 'Regular Grammar' },
      { slug: 'regular-language', label: 'Regular Language' },
      { slug: 'finite-automata', label: 'Finite Automata' },
      { slug: 'context-free-grammar', label: 'Context Free Grammar' },
      { slug: 'context-free-language', label: 'Context Free Language' },
      { slug: 'push-down-automata', label: 'Push-down Automata' },
      { slug: 'recursive-language', label: 'Recursive Language' },
      { slug: 'turing-machine', label: 'Turing Machine' },
      { slug: 'undecidability', label: 'Undecidability' }
    ]
  },
  {
    slug: 'compiler-design',
    label: 'Compiler Design',
    topics: [
      { slug: 'lexical-analysis', label: 'Lexical Analysis' },
      { slug: 'parsing', label: 'Parsing' },
      { slug: 'syntax-directed-translation', label: 'Syntax-directed Translation' },
      { slug: 'intermediate-code-generation', label: 'Intermediate Code Generation' },
      { slug: 'runtime-environment', label: 'Runtime Environment' },
      { slug: 'compiler-phases', label: 'Compiler Phases and Symbol Tables' },
      { slug: 'code-optimization', label: 'Code Optimization and Data Flow' },
      { slug: 'matching', label: 'Matching' }
    ]
  },
  {
    slug: 'operating-systems',
    label: 'Operating Systems',
    topics: [
      { slug: 'process', label: 'Process' },
      { slug: 'cpu-scheduling', label: 'CPU Scheduling' },
      { slug: 'process-synchronization', label: 'Process Synchronization' },
      { slug: 'deadlock', label: 'Deadlock' },
      { slug: 'memory-management', label: 'Memory Management' },
      { slug: 'file-systems', label: 'File Systems' },
      { slug: 'disk-scheduling', label: 'Disk I/O and Scheduling' },
      { slug: 'system-call', label: 'System Call' },
      { slug: 'thread', label: 'Thread' }
    ]
  },
  {
    slug: 'databases',
    label: 'Database Management System',
    topics: [
      { slug: 'er-model', label: 'ER Model' },
      { slug: 'relational-schema', label: 'Relational Schema' },
      { slug: 'relational-algebra', label: 'Relational Algebra' },
      { slug: 'normal-form', label: 'Normal Form' },
      { slug: 'transactions', label: 'Transactions' },
      { slug: 'integrity-constraints', label: 'Integrity Constraints' },
      { slug: 'sql', label: 'SQL' },
      { slug: 'tuple-calculus', label: 'Tuple Calculus' },
      { slug: 'file-system', label: 'File Organization and Indexing' }
    ]
  },
  {
    slug: 'computer-networks',
    label: 'Computer Network',
    topics: [
      { slug: 'osi-layer', label: 'OSI Layer' },
      { slug: 'physical-layer', label: 'Physical Layer' },
      { slug: 'data-link-layer', label: 'Data Link Layer' },
      { slug: 'network-layer-protocol', label: 'Network Layer Protocol' },
      { slug: 'transport-layer-protocol', label: 'Transport Layer Protocol' },
      { slug: 'application-layer-protocols', label: 'Application Layer Protocols' },
      { slug: 'network-security', label: 'Network Security' }
    ]
  },
  {
    slug: 'other-optional',
    label: 'Other / Optional',
    topics: [{ slug: 'software-engineering', label: 'Software Engineering' }]
  }
];

const subjectBySlug = new Map(PYQ_TAXONOMY.map((subject) => [subject.slug, subject]));

// GateQA's tags are useful provenance, but later tags frequently describe a
// related question rather than the question itself. These rows were reviewed
// against the complete question text during the topic-by-topic bank audit.
// Keep the decisions explicit so regenerating the immutable bank cannot bring
// the noisy cross-link classifications back.
export const PYQ_MANUAL_CLASSIFICATIONS = Object.freeze({
  // Discrete Mathematics and graph boundaries.
  'go:422818': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'graph-theory',
    reason: 'Counts spanning trees; a trailing planarity tag is unrelated.'
  },
  'go:1931': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'graph-theory',
    reason: 'Counts edges in a grid graph; it does not test planarity.'
  },
  'go:1537': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'graph-theory',
    reason: 'Tests line-graph properties, with planarity only one substatement.'
  },
  'go:8281': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'lattice',
    reason: 'Tests distributivity in a given lattice; probability is only the counting wrapper.'
  },
  'go:118300': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'graph-theory',
    reason: 'Uses the degree-sum property of an unrooted tree.'
  },
  'go:204117': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'graph-theory',
    reason: 'Asks for graph degree and connected-component counts, not a traversal.'
  },
  'go:1075': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'graph-theory',
    reason: 'Tests structural properties of graph union and intersection.'
  },
  'go:1246': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'propositional-logic',
    reason: 'Tests truth assignments for CNF formulae, not digital circuitry.'
  },
  'go:460041': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'group-theory',
    reason: 'Asks whether pointwise addition of functions forms a group or monoid.'
  },
  'go:460803': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'lattice',
    reason: 'Tests the partial-order and lattice structure induced on a set of functions.'
  },
  'go:118185': {
    subjectSlug: 'digital-logic',
    topicSlug: 'number-system',
    reason: 'Solves arithmetic in an unknown positional base.'
  },
  'go:8058': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'combination',
    reason: 'Counts the possible divisors from prime-factor exponent choices.'
  },
  'go:2015': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'combination',
    reason: 'Counts the possible positive factors from prime-factor exponent choices.'
  },
  'go:1957': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'functions',
    reason: 'Tests the sign behavior of a polynomial function from its roots.'
  },

  // Digital Logic, memory hardware, and sequential-circuit boundaries.
  'go:523097': {
    subjectSlug: 'digital-logic',
    topicSlug: 'combinational-circuit',
    reason: 'The circuit is a decoder feeding a multiplexer; IEEE tags are cross-links.'
  },
  'go:460813': {
    subjectSlug: 'digital-logic',
    topicSlug: 'number-system',
    reason: 'Tests signed two-complement multiplication using Booth encoding.'
  },
  'go:2042': {
    subjectSlug: 'digital-logic',
    topicSlug: 'combinational-circuit',
    reason: 'Asks which combinational block implements a multiplexer function.'
  },
  'go:1414': {
    subjectSlug: 'digital-logic',
    topicSlug: 'combinational-circuit',
    reason: 'The truth table implements a priority encoder.'
  },
  'go:51': {
    subjectSlug: 'digital-logic',
    topicSlug: 'combinational-circuit',
    reason: 'Uses a ROM as a combinational multiplier implementation.'
  },
  'go:1053': {
    subjectSlug: 'digital-logic',
    topicSlug: 'combinational-circuit',
    reason: 'Explicitly asks for a combinational digit-comparison circuit.'
  },
  'go:29098': {
    subjectSlug: 'digital-logic',
    topicSlug: 'combinational-circuit',
    reason: 'Tests propagation-delay glitches in an XOR combinational circuit.'
  },
  'go:1814': {
    subjectSlug: 'digital-logic',
    topicSlug: 'combinational-circuit',
    reason: 'Tests a static hazard under a single input transition.'
  },
  'go:399301': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Feedback around a multiplexer creates a latch.'
  },
  'go:2079': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Asks for states of a JK flip-flop circuit.'
  },
  'go:2157': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Asks for the next state of a D flip-flop counter.'
  },
  'go:43318': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Counts states generated by a D flip-flop counter.'
  },
  'go:2206': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Asks for the state sequence of a sequential circuit.'
  },
  'go:1234': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Tests control inputs of a binary counter.'
  },
  'go:887': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Uses clocked D flip-flops to delay a waveform.'
  },
  'go:1295': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Tracks clocked data through D flip-flops.'
  },
  'go:1387': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Asks for a D flip-flop state-transition sequence.'
  },
  'go:1056': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Completes a counter built from T flip-flops.'
  },
  'go:264': {
    subjectSlug: 'digital-logic',
    topicSlug: 'sequential-circuit',
    reason: 'Evaluates a clocked D flip-flop timing diagram.'
  },
  'go:2178': {
    subjectSlug: 'coa',
    topicSlug: 'memory-chip-design',
    reason: 'Computes DRAM refresh time from chip organization.'
  },
  'go:1299': {
    subjectSlug: 'coa',
    topicSlug: 'memory-chip-design',
    reason: 'Computes the RAM-chip count for a memory capacity.'
  },
  'go:1555': {
    subjectSlug: 'coa',
    topicSlug: 'memory-chip-design',
    reason: 'Builds a larger RAM from chips and address decoders.'
  },

  // Computer Organization boundaries.
  'go:449': {
    subjectSlug: 'coa',
    topicSlug: 'pipeline-processor',
    reason: 'Asks when the data TLB can be accessed in an instruction pipeline.'
  },
  'go:318': {
    subjectSlug: 'operating-systems',
    topicSlug: 'memory-management',
    reason: 'Computes effective access time for paging, TLB misses, and page faults.'
  },

  // C Programming and programming-language boundaries.
  'go:460056': {
    subjectSlug: 'c-programming',
    topicSlug: 'array-and-pointer',
    reason: 'Tests pointer initialization and dereference; heap tags are unrelated.'
  },
  'go:961': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests method dispatch and dynamic binding.'
  },
  'go:523063': {
    subjectSlug: 'compiler-design',
    topicSlug: 'parsing',
    reason: 'Distinguishes lexical, syntactic, and semantic errors.'
  },
  'go:399286': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests repeated calls to a function with a static local.'
  },
  'go:118171': {
    subjectSlug: 'c-programming',
    topicSlug: 'array-and-pointer',
    reason: 'Matches pointer-array and allocated-memory declarations.'
  },
  'go:39638': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests a typed function call against its declaration.'
  },
  'go:8563': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Evaluates calls with global, local, and static variables.'
  },
  'go:8185': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Contrasts value and pointer parameters in two functions.'
  },
  'go:8283': {
    subjectSlug: 'c-programming',
    topicSlug: 'array-and-pointer',
    reason: 'Tests two-dimensional array pointer arithmetic.'
  },
  'go:2176': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests static and local scope across function calls.'
  },
  'go:43314': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests storage classes across function calls.'
  },
  'go:416': {
    subjectSlug: 'c-programming',
    topicSlug: 'conditional-statement',
    reason: 'Evaluates nested conditional operators.'
  },
  'go:1368': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests the effect of removing a function prototype.'
  },
  'go:822': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests activation records and recursive function calls.'
  },
  'go:838': {
    subjectSlug: 'c-programming',
    topicSlug: 'array-and-pointer',
    reason: 'Computes a two-dimensional array element address.'
  },
  'go:1031': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Places methods in an object-oriented class hierarchy.'
  },
  'go:422833': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Traces a recursive input/output function.'
  },
  'go:8086': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Traces a recursive character-processing function.'
  },
  'go:2008': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Tests recursive behavior of a function with static state.'
  },
  'go:484': {
    subjectSlug: 'c-programming',
    topicSlug: 'function',
    reason: 'Completes a recursive string-reversal function.'
  },
  'go:118388': {
    subjectSlug: 'c-programming',
    topicSlug: 'loops',
    reason: 'Traces nested loops implementing a bidirectional bubble pass.'
  },
  'go:302795': {
    subjectSlug: 'c-programming',
    topicSlug: 'array-and-pointer',
    reason: 'The output depends on array-pointer arithmetic inside the loop.'
  },
  'go:1030': {
    subjectSlug: 'c-programming',
    topicSlug: 'array-and-pointer',
    reason: 'The output depends on string-array indexing and termination.'
  },
  'go:848': {
    subjectSlug: 'compiler-design',
    topicSlug: 'parsing',
    reason: 'Asks which formal-language class describes C syntax.'
  },

  // Data Structure and Algorithms boundaries.
  'go:39731': {
    subjectSlug: 'algorithms',
    topicSlug: 'shortest-path',
    reason: 'Asks when an edge can occur on a shortest path in a weighted graph.'
  },
  'go:1754': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'graph-theory',
    reason: 'Tests the structural invariance of strongly connected components under edge reversal.'
  },
  'go:1003': {
    subjectSlug: 'data-structure',
    topicSlug: 'n-ary-tree',
    reason: 'Identifies level-order traversal of a general rooted tree.'
  },
  'go:357524': {
    subjectSlug: 'data-structure',
    topicSlug: 'binary-tree',
    reason: 'Compares traversal prefixes of a complete binary tree.'
  },
  'go:523145': {
    subjectSlug: 'data-structure',
    topicSlug: 'binary-tree',
    reason: 'Matches inorder, preorder, and postorder traversals of a binary tree.'
  },
  'go:357410': {
    subjectSlug: 'algorithms',
    topicSlug: 'graph-traversal',
    reason: 'Tests articulation points using properties of a DFS tree.'
  },
  'go:2046': {
    subjectSlug: 'data-structure',
    topicSlug: 'binary-tree',
    reason: 'Asks for the inorder traversal of a rooted binary tree.'
  },
  'go:460816': {
    subjectSlug: 'algorithms',
    topicSlug: 'graph-traversal',
    reason: 'Compares DFS and BFS tree properties; shortest path appears in one statement.'
  },
  'go:460808': {
    subjectSlug: 'algorithms',
    topicSlug: 'minimum-spanning-tree',
    reason: 'Tests how a uniform edge-weight shift affects MSTs and shortest paths.'
  },
  'go:39673': {
    subjectSlug: 'algorithms',
    topicSlug: 'minimum-spanning-tree',
    reason: 'Primarily tests MST invariance when every edge weight is shifted equally.'
  },
  'go:460047': {
    subjectSlug: 'algorithms',
    topicSlug: 'graph-traversal',
    reason: 'Relates BFS-tree height to graph diameter.'
  },
  'go:118707': {
    subjectSlug: 'algorithms',
    topicSlug: 'divide-and-conquer',
    reason: 'Matches algorithms to design paradigms; the source tag is algorithm-design-techniques.'
  },
  'go:8161': {
    subjectSlug: 'algorithms',
    topicSlug: 'divide-and-conquer',
    reason: 'Matches algorithms to design paradigms rather than testing shortest-path execution.'
  },
  'go:8088': {
    subjectSlug: 'algorithms',
    topicSlug: 'divide-and-conquer',
    reason: 'Matches algorithms to design paradigms rather than testing shortest-path execution.'
  },
  'go:118306': {
    subjectSlug: 'algorithms',
    topicSlug: 'minimum-spanning-tree',
    reason: 'The primary claim is MST uniqueness under distinct weights.'
  },
  'go:1404': {
    subjectSlug: 'algorithms',
    topicSlug: 'minimum-spanning-tree',
    reason: 'Applies the cut property of minimum spanning trees.'
  },
  'go:82129': {
    subjectSlug: 'algorithms',
    topicSlug: 'minimum-spanning-tree',
    reason: 'Uses the MST path property to minimize bottleneck congestion.'
  },
  'go:357411': {
    subjectSlug: 'algorithms',
    topicSlug: 'dynamic-programming',
    reason: 'Tests optimal substructure in the rod-cutting problem.'
  },
  'go:302823': {
    subjectSlug: 'algorithms',
    topicSlug: 'divide-and-conquer',
    reason: 'Asks for maximum subarray sum using divide and conquer.'
  },
  'go:357482': {
    subjectSlug: 'algorithms',
    topicSlug: 'dynamic-programming',
    reason: 'Computes best path-product scores over a DAG.'
  },
  'go:8048': {
    subjectSlug: 'algorithms',
    topicSlug: 'asymptotic-notation',
    reason: 'Tests polynomial reductions and NP-hardness, not divide and conquer.'
  },
  'go:1027': {
    subjectSlug: 'algorithms',
    topicSlug: 'asymptotic-notation',
    reason: 'Classifies 2-SAT and 3-SAT complexity; recurrence is a cross-link.'
  },
  'go:523132': {
    subjectSlug: 'algorithms',
    topicSlug: 'asymptotic-notation',
    reason: 'Orders functions by asymptotic growth; no recurrence is present.'
  },
  'go:460070': {
    subjectSlug: 'algorithms',
    topicSlug: 'recurrence-relation',
    reason: 'Solves an explicitly stated recurrence relation.'
  },
  'go:39581': {
    subjectSlug: 'algorithms',
    topicSlug: 'recurrence-relation',
    reason: 'Derives the running-time recurrence of a recursive flowchart.'
  },
  'go:8060': {
    subjectSlug: 'algorithms',
    topicSlug: 'recurrence-relation',
    reason: 'Evaluates a recursively defined function through its recurrence.'
  },
  'go:925': {
    subjectSlug: 'algorithms',
    topicSlug: 'recurrence-relation',
    reason: 'Evaluates a sequence given by an explicit recurrence relation.'
  },
  'go:39570': {
    subjectSlug: 'algorithms',
    topicSlug: 'dynamic-programming',
    reason: 'Asks for the design paradigm underlying Floyd-Warshall.'
  },

  // Theory of Computation language-family boundaries.
  'go:357528': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Asks which set operations produce context-free languages.'
  },
  'go:333221': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Classifies a language as deterministic context-free.'
  },
  'go:333199': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Compares whether two languages are regular or context-free.'
  },
  'go:118615': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Classifies several languages by context-freeness.'
  },
  'go:1543': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Tests closure and complements of context-free languages.'
  },
  'go:2128': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Compares regular, context-free, and non-context-free languages.'
  },
  'go:1228': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Asks whether a language is deterministic context-free.'
  },
  'go:1378': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Tests union and intersection of two context-free languages.'
  },
  'go:1081': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'Classifies a three-block counting language in the Chomsky hierarchy.'
  },
  'go:1326': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'context-free-language',
    reason: 'The constructed intersection is context-free; RE appears only as an option.'
  },
  'go:993': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'regular-language',
    reason: 'Tests regularity of a language defined by modular constraints.'
  },
  'go:1377': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'push-down-automata',
    reason: 'Compares deterministic and nondeterministic pushdown automata.'
  },
  'go:811': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'push-down-automata',
    reason: 'Asks about a PDA whose stack is bounded.'
  },
  'go:2110': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'push-down-automata',
    reason: 'The differing expressive-power pair is DPDA versus NPDA.'
  },
  'go:1994': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'undecidability',
    reason: 'Classifies a semantic property of encoded Turing machines.'
  },
  'go:356': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'undecidability',
    reason: 'Tests preservation of decidability under a computable bijection.'
  },
  'go:355': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'undecidability',
    reason: 'Combines the halting and non-halting languages.'
  },
  'go:1972': {
    subjectSlug: 'theory-of-computation',
    topicSlug: 'undecidability',
    reason: 'Tests implications of many-one reductions.'
  },
  'go:2050': {
    subjectSlug: 'discrete-mathematics',
    topicSlug: 'set-theory',
    reason: 'Compares the cardinality of a set of strings with its power set.'
  },

  // Compiler phase boundaries.
  'go:523048': {
    subjectSlug: 'compiler-design',
    topicSlug: 'matching',
    reason: 'Finds redundant common subexpressions using a control-flow graph.'
  },
  'go:39675': {
    subjectSlug: 'compiler-design',
    topicSlug: 'intermediate-code-generation',
    reason: 'Converts a code sequence to static single-assignment form.'
  },
  'go:2186': {
    subjectSlug: 'compiler-design',
    topicSlug: 'matching',
    reason: 'Asks for the symbol-table data structure, not lexical recognition.'
  },
  'go:1999': {
    subjectSlug: 'compiler-design',
    topicSlug: 'syntax-directed-translation',
    reason: 'Evaluates an expression tree.'
  },
  'go:1837': {
    subjectSlug: 'compiler-design',
    topicSlug: 'syntax-directed-translation',
    reason: 'Traces semantic print actions in a translation scheme.'
  },
  'go:946': {
    subjectSlug: 'compiler-design',
    topicSlug: 'syntax-directed-translation',
    reason: 'Traces a syntax-directed postfix translation scheme.'
  },
  'go:849': {
    subjectSlug: 'compiler-design',
    topicSlug: 'syntax-directed-translation',
    reason: 'Asks about stack requirements for expression evaluation.'
  },
  'go:1006': {
    subjectSlug: 'compiler-design',
    topicSlug: 'runtime-environment',
    reason: 'Tests when an external module reference is linked.'
  },
  'go:357537': {
    subjectSlug: 'compiler-design',
    topicSlug: 'syntax-directed-translation',
    reason: 'Tests the semantic-analysis phase and type-name validation.'
  },
  'go:8084': {
    subjectSlug: 'compiler-design',
    topicSlug: 'intermediate-code-generation',
    reason: 'Compares program order represented by an AST and a control-flow graph.'
  },
  'go:914': {
    subjectSlug: 'compiler-design',
    topicSlug: 'syntax-directed-translation',
    reason: 'Tests static and dynamic type-system semantics.'
  },

  // Operating Systems, secondary storage, and interrupt boundaries.
  'go:204128': {
    subjectSlug: 'operating-systems',
    topicSlug: 'disk-scheduling',
    reason: 'Services a disk request queue using SSTF.'
  },
  'go:2149': {
    subjectSlug: 'operating-systems',
    topicSlug: 'file-systems',
    reason: 'Computes maximum file size from direct and indirect block pointers.'
  },
  'go:1045': {
    subjectSlug: 'operating-systems',
    topicSlug: 'file-systems',
    reason: 'Computes maximum file size from Unix inode pointers.'
  },
  'go:915': {
    subjectSlug: 'operating-systems',
    topicSlug: 'file-systems',
    reason: 'Tests block-size tradeoffs in a fixed-block file system.'
  },
  'go:1357': {
    subjectSlug: 'operating-systems',
    topicSlug: 'memory-management',
    reason: 'Asks what process data swap space stores.'
  },
  'go:487': {
    subjectSlug: 'operating-systems',
    topicSlug: 'system-call',
    reason: 'Compares synchronous and asynchronous I/O behavior.'
  },
  'go:1356': {
    subjectSlug: 'operating-systems',
    topicSlug: 'system-call',
    reason: 'Tests privileged I/O and memory-mapped I/O protection.'
  },
  'go:850': {
    subjectSlug: 'operating-systems',
    topicSlug: 'system-call',
    reason: 'Tests a dynamic-linking security concern at load time.'
  },
  'go:204083': {
    subjectSlug: 'coa',
    topicSlug: 'interrupt',
    reason: 'Orders processor actions taken while servicing an interrupt.'
  },
  'go:2113': {
    subjectSlug: 'coa',
    topicSlug: 'interrupt',
    reason: 'Ranks hardware interrupt sources by service priority.'
  },
  'go:1355': {
    subjectSlug: 'coa',
    topicSlug: 'interrupt',
    reason: 'Tests vectored interrupts and multiple interrupting devices.'
  },
  'go:8251': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Computes sector access time from disk hardware parameters.'
  },
  'go:8354': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Computes file read time from seek and rotational latency.'
  },
  'go:1540': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Computes a physical disk location from disk geometry.'
  },
  'go:2146': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Computes random disk-access time from seek and rotation.'
  },
  'go:1337': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Converts a disk geometry address to a sector number.'
  },
  'go:43477': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Converts a sector number to a disk geometry address.'
  },
  'go:443': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Tests the mechanical cause of non-linear seek latency.'
  },
  'go:1209': {
    subjectSlug: 'coa',
    topicSlug: 'secondary-storage',
    reason: 'Computes disk-pack capacity and sector-address width.'
  },

  // Computer Network layer boundaries.
  'go:399305': {
    subjectSlug: 'computer-networks',
    topicSlug: 'data-link-layer',
    reason: 'Tests utilization of Stop-and-Wait reliable transfer.'
  },
  'go:118328': {
    subjectSlug: 'computer-networks',
    topicSlug: 'data-link-layer',
    reason: 'Computes Stop-and-Wait ARQ efficiency.'
  },
  'go:39696': {
    subjectSlug: 'computer-networks',
    topicSlug: 'data-link-layer',
    reason: 'Computes Stop-and-Wait ARQ throughput.'
  },
  'go:8363': {
    subjectSlug: 'computer-networks',
    topicSlug: 'data-link-layer',
    reason: 'Chooses a frame size for Stop-and-Wait utilization.'
  },
  'go:357444': {
    subjectSlug: 'computer-networks',
    topicSlug: 'network-layer-protocol',
    reason: 'Tests ARP request and reply destination addresses.'
  },
  'go:302819': {
    subjectSlug: 'computer-networks',
    topicSlug: 'network-layer-protocol',
    reason: 'Uses ARP to resolve an IP address to a MAC address.'
  },
  'go:1360': {
    subjectSlug: 'computer-networks',
    topicSlug: 'network-layer-protocol',
    reason: 'Asks which address mapping ARP performs.'
  },
  'go:399269': {
    subjectSlug: 'computer-networks',
    topicSlug: 'application-layer-protocols',
    reason: 'Computes DNS and HTTP lookup round trips for a URL.'
  },
  'go:371911': {
    subjectSlug: 'computer-networks',
    topicSlug: 'application-layer-protocols',
    reason: 'Counts iterative DNS query-response pairs.'
  },
  'go:8214': {
    subjectSlug: 'computer-networks',
    topicSlug: 'application-layer-protocols',
    reason: 'Compares TCP-connection use by HTTP, FTP, SMTP, and TELNET.'
  },
  'go:460034': {
    subjectSlug: 'computer-networks',
    topicSlug: 'physical-layer',
    reason: 'Computes independent bit errors on a noisy communication channel.'
  },
  'go:371887': {
    subjectSlug: 'computer-networks',
    topicSlug: 'physical-layer',
    reason: 'Combines transmission and propagation delay on a satellite link.'
  },
  'go:118537': {
    subjectSlug: 'computer-networks',
    topicSlug: 'physical-layer',
    reason: 'Computes transmission and propagation delay on a direct link.'
  },

  // Source rows whose trailing cross-links previously escaped Software Engineering.
  'go:8423': {
    subjectSlug: 'other-optional',
    topicSlug: 'software-engineering',
    reason: 'Computes a software-project function-point metric.'
  },
  'go:2053': {
    subjectSlug: 'other-optional',
    topicSlug: 'software-engineering',
    reason: 'Tests cohesion and coupling in modular software design.'
  },
  'go:1311': {
    subjectSlug: 'other-optional',
    topicSlug: 'software-engineering',
    reason: 'Orders forms of software-module coupling.'
  },
  'go:1420': {
    subjectSlug: 'other-optional',
    topicSlug: 'software-engineering',
    reason: 'Matches software architecture domains to integration technologies.'
  },
  'go:1976': {
    subjectSlug: 'other-optional',
    topicSlug: 'software-engineering',
    reason: 'Tests requirements validation and prototyping.'
  },
  'go:1785': {
    subjectSlug: 'other-optional',
    topicSlug: 'software-engineering',
    reason: 'Matches software-development lifecycle models to properties.'
  },
  'go:8402': {
    subjectSlug: 'computer-networks',
    topicSlug: 'application-layer-protocols',
    reason: 'Tests local edits versus web-server versions of HTTP resources.'
  },
  'go:1792': {
    subjectSlug: 'computer-networks',
    topicSlug: 'application-layer-protocols',
    reason: 'Orders DNS, TCP, HTTP request, and HTTP response actions.'
  },
  ...practiceTopicCorrections
});

function result(subjectSlug, topicSlug, basis) {
  const subject = subjectBySlug.get(subjectSlug);
  const topic = subject?.topics.find((item) => item.slug === topicSlug);
  if (!subject || !topic) throw new Error(`Unknown PYQ classification ${subjectSlug}/${topicSlug}`);
  return {
    subject: subject.label,
    subjectSlug,
    topic: topic.label,
    topicSlug,
    classificationBasis: basis
  };
}

function contextFor(question) {
  const orderedTags = (question.subtopics ?? []).map((tag) => String(tag).toLowerCase());
  const tags = new Set(orderedTags);
  const html = String(question.html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
  const has = (...values) => values.some((value) => tags.has(value));
  const hasPart = (...values) =>
    values.some((value) => [...tags].some((tag) => tag.includes(value)));
  const text = (pattern) => pattern.test(html);
  return { orderedTags, tags, html, has, hasPart, text };
}

const SUBJECT_BY_TAG = new Map(
  Object.entries({
    'quantitative-aptitude': 'general-aptitude',
    'verbal-aptitude': 'general-aptitude',
    'analytical-aptitude': 'general-aptitude',
    'spatial-aptitude': 'general-aptitude',
    'set-theory&algebra': 'discrete-mathematics',
    'set-theory': 'discrete-mathematics',
    'mathematical-logic': 'discrete-mathematics',
    'first-order-logic': 'discrete-mathematics',
    'propositional-logic': 'discrete-mathematics',
    'graph-theory': 'discrete-mathematics',
    'group-theory': 'discrete-mathematics',
    relations: 'discrete-mathematics',
    functions: 'discrete-mathematics',
    combinatory: 'discrete-mathematics',
    counting: 'discrete-mathematics',
    probability: 'engineering-mathematics',
    'conditional-probability': 'engineering-mathematics',
    'random-variable': 'engineering-mathematics',
    expectation: 'engineering-mathematics',
    statistics: 'engineering-mathematics',
    'probability-distribution': 'engineering-mathematics',
    'uniform-distribution': 'engineering-mathematics',
    'normal-distribution': 'engineering-mathematics',
    'binomial-distribution': 'engineering-mathematics',
    'poisson-distribution': 'engineering-mathematics',
    'modular-arithmetic': 'discrete-mathematics',
    'linear-algebra': 'engineering-mathematics',
    calculus: 'engineering-mathematics',
    'numerical-methods': 'engineering-mathematics',
    'digital-logic': 'digital-logic',
    'number-representation': 'digital-logic',
    'boolean-algebra': 'digital-logic',
    'combinational-circuit': 'digital-logic',
    'sequential-circuit': 'digital-logic',
    'co-and-architecture': 'coa',
    'machine-instruction': 'coa',
    'machine-instructions': 'coa',
    'addressing-modes': 'coa',
    pipelining: 'coa',
    'cache-memory': 'coa',
    'programming-in-c': 'c-programming',
    programming: 'c-programming',
    pointers: 'c-programming',
    'data-structures': 'data-structure',
    'abstract-data-type': 'data-structure',
    array: 'data-structure',
    'linked-list': 'data-structure',
    stack: 'data-structure',
    queue: 'data-structure',
    'binary-tree': 'data-structure',
    'binary-search-tree': 'data-structure',
    'avl-tree': 'data-structure',
    'b-tree': 'data-structure',
    heap: 'data-structure',
    'binary-heap': 'data-structure',
    hashing: 'data-structure',
    algorithms: 'algorithms',
    'graph-algorithms': 'algorithms',
    'graph-search': 'algorithms',
    sorting: 'algorithms',
    'recurrence-relation': 'algorithms',
    'dynamic-programming': 'algorithms',
    'theory-of-computation': 'theory-of-computation',
    'finite-automata': 'theory-of-computation',
    'regular-language': 'theory-of-computation',
    'regular-expression': 'theory-of-computation',
    'context-free-language': 'theory-of-computation',
    'context-free-grammar': 'theory-of-computation',
    'turing-machine': 'theory-of-computation',
    'compiler-design': 'compiler-design',
    parsing: 'compiler-design',
    'syntax-directed-translation': 'compiler-design',
    'intermediate-code': 'compiler-design',
    'runtime-environment': 'compiler-design',
    'operating-system': 'operating-systems',
    'process-scheduling': 'operating-systems',
    'process-synchronization': 'operating-systems',
    'virtual-memory': 'operating-systems',
    'page-replacement': 'operating-systems',
    databases: 'databases',
    'database-normalization': 'databases',
    sql: 'databases',
    'transaction-and-concurrency': 'databases',
    'relational-algebra': 'databases',
    'computer-networks': 'computer-networks',
    tcp: 'computer-networks',
    'ip-addressing': 'computer-networks',
    routing: 'computer-networks',
    'application-layer-protocols': 'computer-networks',
    'network-security': 'computer-networks',
    'is&software-engineering': 'other-optional'
  })
);

function inferredSubjectSlug(question, ctx) {
  if (ctx.text(/young tableau/)) return 'data-structure';
  for (const tag of ctx.orderedTags) {
    const subjectSlug = SUBJECT_BY_TAG.get(tag);
    if (subjectSlug) return subjectSlug;
  }
  return question.subjectSlug;
}

function firstMappedTag(ctx, entries) {
  const map = new Map(entries);
  for (const tag of ctx.orderedTags) {
    const topicSlug = map.get(tag);
    if (topicSlug) return topicSlug;
  }
  return null;
}

function classifyDiscrete(ctx) {
  if (
    ctx.hasPart('probability', 'random-variable', 'distribution', 'expectation', 'statistics') ||
    ctx.text(/\bprobability\b|bayes|random variable|expected value|standard deviation/)
  )
    return result('engineering-mathematics', 'probability-statistics', 'topic-rule');
  if (ctx.has('graph-planarity') || ctx.text(/\bplanar(?:ity)?\b|kuratowski/))
    return result('discrete-mathematics', 'planar-graph', 'topic-rule');
  if (ctx.has('recurrence-relation') || ctx.text(/\brecurrence relation\b/))
    return result('discrete-mathematics', 'recurrence', 'topic-rule');
  const firstTopic = firstMappedTag(ctx, [
    ['propositional-logic', 'propositional-logic'],
    ['mathematical-logic', 'propositional-logic'],
    ['first-order-logic', 'propositional-logic'],
    ['set-theory', 'set-theory'],
    ['modular-arithmetic', 'set-theory'],
    ['countable-uncountable-set', 'set-theory'],
    ['relations', 'relation'],
    ['equivalence-class', 'relation'],
    ['functions', 'functions'],
    ['identify-function', 'functions'],
    ['partial-order', 'lattice'],
    ['lattice', 'lattice'],
    ['group-theory', 'group-theory'],
    ['binary-operation', 'group-theory'],
    ['graph-planarity', 'planar-graph'],
    ['graph-theory', 'graph-theory'],
    ['graph-connectivity', 'graph-theory'],
    ['graph-coloring', 'graph-theory'],
    ['degree-of-graph', 'graph-theory'],
    ['graph-isomorphism', 'graph-theory'],
    ['graph-matching', 'graph-theory'],
    ['combinatory', 'combination'],
    ['counting', 'combination'],
    ['generating-functions', 'combination'],
    ['balls-in-bins', 'combination'],
    ['pigeonhole-principle', 'combination'],
    ['recurrence-relation', 'recurrence']
  ]);
  if (firstTopic) return result('discrete-mathematics', firstTopic, 'ordered-topic-tag');
  if (ctx.has('set-theory&algebra'))
    return result('discrete-mathematics', 'set-theory', 'broad-topic-tag');
  if (
    ctx.has(
      'combinatory',
      'counting',
      'generating-functions',
      'balls-in-bins',
      'pigeonhole-principle'
    )
  )
    return result('discrete-mathematics', 'combination', 'topic-rule');
  if (ctx.has('group-theory', 'binary-operation') || ctx.text(/\bgroup(?:s)?\b|subgroup/))
    return result('discrete-mathematics', 'group-theory', 'topic-rule');
  if (ctx.has('partial-order', 'lattice') || ctx.text(/\blattice\b|partial(?:ly)? order|poset/))
    return result('discrete-mathematics', 'lattice', 'topic-rule');
  if (ctx.has('functions', 'identify-function') || ctx.text(/\bonto\b|\bone[- ]to[- ]one\b/))
    return result('discrete-mathematics', 'functions', 'topic-rule');
  if (ctx.has('relations', 'equivalence-class') || ctx.text(/equivalence relation/))
    return result('discrete-mathematics', 'relation', 'topic-rule');
  if (ctx.hasPart('set-theory', 'countable-uncountable-set') || ctx.text(/\bpower set\b/))
    return result('discrete-mathematics', 'set-theory', 'topic-rule');
  if (
    ctx.hasPart('logic', 'first-order-logic') ||
    ctx.text(/proposition|predicate logic|quantifier|tautolog/)
  )
    return result('discrete-mathematics', 'propositional-logic', 'topic-rule');
  if (ctx.hasPart('graph') || ctx.text(/\bgraph\b|vertex|vertices|\bedges?\b/))
    return result('discrete-mathematics', 'graph-theory', 'topic-rule');
  return result('discrete-mathematics', 'set-theory', 'subject-fallback');
}

function classifyEngineering(ctx) {
  if (
    ctx.hasPart('probability', 'random-variable', 'distribution', 'expectation', 'statistics') ||
    ctx.text(/\bprobability\b|bayes|random variable|expected value|standard deviation/)
  )
    return result('engineering-mathematics', 'probability-statistics', 'topic-rule');
  const firstTopic = firstMappedTag(ctx, [
    ['linear-algebra', 'linear-algebra'],
    ['matrix', 'linear-algebra'],
    ['eigen-value', 'linear-algebra'],
    ['system-of-equations', 'linear-algebra'],
    ['vector-space', 'linear-algebra'],
    ['rank-of-matrix', 'linear-algebra'],
    ['calculus', 'calculus'],
    ['differentiation', 'calculus'],
    ['integration', 'calculus'],
    ['limits', 'calculus'],
    ['continuity', 'calculus'],
    ['maxima-minima', 'calculus'],
    ['numerical-methods', 'calculus'],
    ['trapezoidal-rule', 'calculus'],
    ['simpsons-rule', 'calculus'],
    ['bisection-method', 'calculus'],
    ['secant-method', 'calculus'],
    ['newton-raphson', 'calculus']
  ]);
  if (firstTopic) return result('engineering-mathematics', firstTopic, 'ordered-topic-tag');
  if (
    ctx.hasPart(
      'set-theory',
      'graph-theory',
      'graph-connectivity',
      'group-theory',
      'mathematical-logic',
      'partial-order'
    )
  )
    return classifyDiscrete(ctx);
  if (
    ctx.hasPart('numerical-method', 'trapezoidal', 'simpsons-rule', 'bisection', 'secant') ||
    ctx.text(/newton[- ]raphson|trapezoidal rule|simpson(?:'s)? rule|bisection method/)
  )
    return result('engineering-mathematics', 'calculus', 'topic-rule');
  if (
    ctx.hasPart(
      'calculus',
      'differentiation',
      'integration',
      'limits',
      'continuity',
      'maxima-minima'
    )
  )
    return result('engineering-mathematics', 'calculus', 'topic-rule');
  return result('engineering-mathematics', 'linear-algebra', 'topic-rule');
}

function classifyDigitalLogic(ctx) {
  const firstTopic = firstMappedTag(ctx, [
    ['number-representation', 'number-system'],
    ['number-system', 'number-system'],
    ['ieee-representation', 'number-system'],
    ['floating-point-representation', 'number-system'],
    ['fixed-point-representation', 'number-system'],
    ['binary-codes', 'number-system'],
    ['boolean-algebra', 'boolean-algebra'],
    ['min-sum-of-products-form', 'boolean-algebra'],
    ['min-product-of-sums', 'boolean-algebra'],
    ['k-map', 'boolean-algebra'],
    ['canonical-normal-form', 'boolean-algebra'],
    ['combinational-circuit', 'combinational-circuit'],
    ['multiplexer', 'combinational-circuit'],
    ['decoder', 'combinational-circuit'],
    ['encoder', 'combinational-circuit'],
    ['adder', 'combinational-circuit'],
    ['circuit-output', 'combinational-circuit'],
    ['sequential-circuit', 'sequential-circuit'],
    ['flip-flop', 'sequential-circuit'],
    ['digital-counter', 'sequential-circuit'],
    ['ripple-counter-operation', 'sequential-circuit'],
    ['synchronous-asynchronous-circuits', 'sequential-circuit'],
    ['static-hazard', 'sequential-circuit']
  ]);
  if (firstTopic) return result('digital-logic', firstTopic, 'ordered-topic-tag');
  if (
    ctx.hasPart(
      'number-representation',
      'number-system',
      'ieee-representation',
      'floating-point',
      'fixed-point',
      'binary-codes'
    )
  )
    return result('digital-logic', 'number-system', 'topic-rule');
  if (
    ctx.hasPart(
      'sequential',
      'flip-flop',
      'counter',
      'finite-state-machines',
      'ripple-counter',
      'hazard'
    )
  )
    return result('digital-logic', 'sequential-circuit', 'topic-rule');
  if (
    ctx.hasPart(
      'combinational',
      'multiplexer',
      'decoder',
      'encoder',
      'adder',
      'circuit-output',
      'carry-generator',
      'array-multiplier'
    )
  )
    return result('digital-logic', 'combinational-circuit', 'topic-rule');
  return result('digital-logic', 'boolean-algebra', 'topic-rule');
}

function classifyDataStructure(ctx) {
  if (ctx.text(/strongly connected components?|depth[- ]first search|breadth[- ]first search/))
    return result('algorithms', 'graph-traversal', 'content-rule');
  if (ctx.has('avl-tree') || ctx.text(/\bavl\b/))
    return result('data-structure', 'avl-tree', 'topic-rule');
  if (ctx.text(/b\s*\+\s*tree|b<sup>\+<\/sup>\s*tree/i))
    return result('data-structure', 'b-plus-tree', 'topic-rule');
  const firstTopic = firstMappedTag(ctx, [
    ['array', 'array'],
    ['linked-list', 'linked-list'],
    ['linked-allocation', 'linked-list'],
    ['stack', 'stack'],
    ['infix-prefix', 'stack'],
    ['queue', 'queue'],
    ['binary-search-tree', 'binary-search-tree'],
    ['avl-tree', 'avl-tree'],
    ['b-tree', 'b-tree'],
    ['binary-tree', 'binary-tree'],
    ['binary-heap', 'heap-tree'],
    ['heap', 'heap-tree'],
    ['priority-queue', 'heap-tree'],
    ['tree', 'n-ary-tree'],
    ['tree-traversal', 'n-ary-tree'],
    ['hashing', 'hashing'],
    ['linear-probing', 'hashing']
  ]);
  if (firstTopic) return result('data-structure', firstTopic, 'ordered-topic-tag');
  if (ctx.has('b-tree') || ctx.text(/\bb[- ]tree\b/))
    return result('data-structure', 'b-tree', 'topic-rule');
  if (ctx.hasPart('binary-search-tree'))
    return result('data-structure', 'binary-search-tree', 'topic-rule');
  if (ctx.hasPart('binary-tree')) return result('data-structure', 'binary-tree', 'topic-rule');
  if (ctx.hasPart('binary-heap', 'heap', 'priority-queue'))
    return result('data-structure', 'heap-tree', 'topic-rule');
  if (ctx.hasPart('linked-list', 'linked-allocation'))
    return result('data-structure', 'linked-list', 'topic-rule');
  if (ctx.hasPart('stack', 'infix-prefix')) return result('data-structure', 'stack', 'topic-rule');
  if (ctx.hasPart('queue')) return result('data-structure', 'queue', 'topic-rule');
  if (ctx.hasPart('hash', 'linear-probing'))
    return result('data-structure', 'hashing', 'topic-rule');
  if (ctx.has('tree', 'tree-traversal') || ctx.text(/n[- ]ary tree|general tree/))
    return result('data-structure', 'n-ary-tree', 'topic-rule');
  return result('data-structure', 'array', 'topic-rule');
}

function classifyProgramming(ctx) {
  const dataStructureTags = [
    'data-structures',
    'abstract-data-type',
    'linked-list',
    'stack',
    'queue',
    'binary-tree',
    'binary-search-tree',
    'avl-tree',
    'b-tree',
    'heap',
    'binary-heap',
    'hashing',
    'priority-queue',
    'tree',
    'tree-traversal'
  ];
  if (ctx.has(...dataStructureTags)) return classifyDataStructure(ctx);
  const firstTopic = firstMappedTag(ctx, [
    ['pointers', 'array-and-pointer'],
    ['array', 'array-and-pointer'],
    ['strings', 'array-and-pointer'],
    ['structure', 'array-and-pointer'],
    ['recursion', 'function'],
    ['functions', 'function'],
    ['parameter-passing', 'function'],
    ['loop-invariants', 'loops']
  ]);
  if (firstTopic) return result('c-programming', firstTopic, 'ordered-topic-tag');
  if (ctx.hasPart('pointer', 'array', 'string', 'structure'))
    return result('c-programming', 'array-and-pointer', 'topic-rule');
  if (ctx.hasPart('recursion', 'function', 'parameter-passing'))
    return result('c-programming', 'function', 'topic-rule');
  if (ctx.hasPart('loop', 'invariant') || ctx.text(/\bfor\s*\(|\bwhile\s*\(/))
    return result('c-programming', 'loops', 'topic-rule');
  if (ctx.text(/\bif\s*\(|\bswitch\s*\(|conditional operator/))
    return result('c-programming', 'conditional-statement', 'topic-rule');
  return result('c-programming', 'arithmetic-operation', 'topic-rule');
}

function classifyAlgorithms(ctx) {
  if (ctx.text(/hash table|hash function|linear probing|double hashing|collision.+chaining/))
    return result('data-structure', 'hashing', 'content-rule');
  if (ctx.text(/\bavl[- ]?tree\b/)) return result('data-structure', 'avl-tree', 'content-rule');
  if (ctx.text(/binary search tree|\bbst\b/))
    return result('data-structure', 'binary-search-tree', 'content-rule');
  if (ctx.text(/shortest path|dijkstra|bellman[- ]ford|floyd[- ]warshall/))
    return result('algorithms', 'shortest-path', 'content-rule');
  if (ctx.text(/minimum spanning tree|kruskal|prim(?:'s)? algorithm/))
    return result('algorithms', 'minimum-spanning-tree', 'content-rule');
  if (ctx.text(/strongly connected components?|depth[- ]first search|breadth[- ]first search/))
    return result('algorithms', 'graph-traversal', 'content-rule');
  const firstTopic = firstMappedTag(ctx, [
    ['array', 'data-structure:array'],
    ['linked-list', 'data-structure:linked-list'],
    ['stack', 'data-structure:stack'],
    ['queue', 'data-structure:queue'],
    ['binary-tree', 'data-structure:binary-tree'],
    ['binary-search-tree', 'data-structure:binary-search-tree'],
    ['avl-tree', 'data-structure:avl-tree'],
    ['b-tree', 'data-structure:b-tree'],
    ['binary-heap', 'data-structure:heap-tree'],
    ['heap', 'data-structure:heap-tree'],
    ['priority-queue', 'data-structure:heap-tree'],
    ['hashing', 'data-structure:hashing'],
    ['linear-probing', 'data-structure:hashing'],
    ['double-hashing', 'data-structure:hashing'],
    ['uniform-hashing', 'data-structure:hashing'],
    ['recurrence-relation', 'recurrence-relation'],
    ['recursion', 'recurrence-relation'],
    ['divide-and-conquer', 'divide-and-conquer'],
    ['algorithm-design-techniques', 'divide-and-conquer'],
    ['sorting', 'sorting'],
    ['quick-sort', 'sorting'],
    ['merge-sort', 'sorting'],
    ['heap-sort', 'sorting'],
    ['insertion-sort', 'sorting'],
    ['greedy-algorithm', 'greedy-technique'],
    ['huffman-code', 'greedy-technique'],
    ['minimum-spanning-tree', 'minimum-spanning-tree'],
    ['spanning-tree', 'minimum-spanning-tree'],
    ['shortest-path', 'shortest-path'],
    ['graph-search', 'graph-traversal'],
    ['breadth-first-search', 'graph-traversal'],
    ['depth-first-search', 'graph-traversal'],
    ['topological-sort', 'graph-traversal'],
    ['dynamic-programming', 'dynamic-programming'],
    ['time-complexity', 'asymptotic-notation'],
    ['space-complexity', 'asymptotic-notation'],
    ['identify-function', 'asymptotic-notation'],
    ['maximum-minimum', 'asymptotic-notation']
  ]);
  if (firstTopic?.startsWith('data-structure:')) {
    return result(
      'data-structure',
      firstTopic.slice('data-structure:'.length),
      'ordered-topic-tag'
    );
  }
  if (firstTopic) return result('algorithms', firstTopic, 'ordered-topic-tag');
  if (ctx.hasPart('graph-algorithms'))
    return result('algorithms', 'graph-traversal', 'broad-topic-tag');
  if (ctx.hasPart('minimum-spanning-tree', 'spanning-tree'))
    return result('algorithms', 'minimum-spanning-tree', 'topic-rule');
  if (ctx.hasPart('shortest-path')) return result('algorithms', 'shortest-path', 'topic-rule');
  if (ctx.hasPart('dynamic-programming'))
    return result('algorithms', 'dynamic-programming', 'topic-rule');
  if (
    ctx.hasPart('sorting', 'quick-sort', 'merge-sort', 'heap-sort', 'insertion-sort', 'inversion')
  )
    return result('algorithms', 'sorting', 'topic-rule');
  if (ctx.hasPart('greedy', 'huffman'))
    return result('algorithms', 'greedy-technique', 'topic-rule');
  if (ctx.hasPart('recurrence-relation', 'recursion'))
    return result('algorithms', 'recurrence-relation', 'topic-rule');
  if (ctx.hasPart('divide-and-conquer', 'algorithm-design-techniques'))
    return result('algorithms', 'divide-and-conquer', 'topic-rule');
  if (
    ctx.hasPart(
      'graph-search',
      'breadth-first-search',
      'depth-first-search',
      'topological-sort',
      'directed-acyclic-graph',
      'graph-algorithms'
    )
  )
    return result('algorithms', 'graph-traversal', 'topic-rule');
  if (
    ctx.hasPart(
      'binary-search-tree',
      'binary-tree',
      'binary-heap',
      'hashing',
      'linear-probing',
      'double-hashing',
      'uniform-hashing',
      'linked-list',
      'queue'
    )
  )
    return classifyDataStructure(ctx);
  return result('algorithms', 'asymptotic-notation', 'topic-rule');
}

function classifyToc(ctx) {
  if (ctx.text(/recursively enumerable/))
    return result('theory-of-computation', 'recursive-language', 'content-rule');
  const firstTopic = firstMappedTag(ctx, [
    ['regular-expression', 'regular-expression'],
    ['regular-grammar', 'regular-grammar'],
    ['regular-language', 'regular-language'],
    ['closure-property', 'regular-language'],
    ['finite-automata', 'finite-automata'],
    ['minimal-state-automata', 'finite-automata'],
    ['number-of-states', 'finite-automata'],
    ['context-free-grammar', 'context-free-grammar'],
    ['grammar', 'context-free-grammar'],
    ['context-free-language', 'context-free-language'],
    ['pushdown-automata', 'push-down-automata'],
    ['dpda', 'push-down-automata'],
    ['recursive-and-recursively-enumerable-languages', 'recursive-language'],
    ['turing-machine', 'turing-machine'],
    ['decidability', 'undecidability'],
    ['reduction', 'undecidability'],
    ['p-np-npc-nph', 'undecidability']
  ]);
  if (firstTopic) return result('theory-of-computation', firstTopic, 'ordered-topic-tag');
  if (ctx.has('regular-expression'))
    return result('theory-of-computation', 'regular-expression', 'topic-rule');
  if (ctx.has('regular-grammar'))
    return result('theory-of-computation', 'regular-grammar', 'topic-rule');
  if (ctx.has('pushdown-automata', 'dpda'))
    return result('theory-of-computation', 'push-down-automata', 'topic-rule');
  if (ctx.has('context-free-grammar', 'grammar'))
    return result('theory-of-computation', 'context-free-grammar', 'topic-rule');
  if (ctx.has('context-free-language'))
    return result('theory-of-computation', 'context-free-language', 'topic-rule');
  if (
    ctx.hasPart('recursive-and-recursively-enumerable', 'countable-uncountable') ||
    ctx.text(/recursively enumerable/)
  )
    return result('theory-of-computation', 'recursive-language', 'topic-rule');
  if (ctx.has('turing-machine'))
    return result('theory-of-computation', 'turing-machine', 'topic-rule');
  if (ctx.hasPart('decidability', 'reduction', 'p-np-npc-nph', 'rice'))
    return result('theory-of-computation', 'undecidability', 'topic-rule');
  if (
    ctx.hasPart(
      'finite-automata',
      'minimal-state-automata',
      'number-of-states',
      'finite-state-machines'
    )
  )
    return result('theory-of-computation', 'finite-automata', 'topic-rule');
  return result('theory-of-computation', 'regular-language', 'topic-rule');
}

function classifyCompiler(ctx) {
  const firstTopic = firstMappedTag(ctx, [
    ['compiler-tokenization', 'lexical-analysis'],
    ['lexical-analysis', 'lexical-analysis'],
    ['parsing', 'parsing'],
    ['ll-parser', 'parsing'],
    ['lr-parser', 'parsing'],
    ['first-and-follow', 'parsing'],
    ['grammar', 'parsing'],
    ['syntax-directed-translation', 'syntax-directed-translation'],
    ['intermediate-code', 'intermediate-code-generation'],
    ['three-address-code', 'intermediate-code-generation'],
    ['backpatching', 'intermediate-code-generation'],
    ['runtime-environment', 'runtime-environment'],
    ['parameter-passing', 'runtime-environment'],
    ['code-optimization', 'matching'],
    ['target-code-generation', 'matching'],
    ['register-allocation', 'matching'],
    ['live-variable', 'matching'],
    ['basic-blocks', 'matching']
  ]);
  if (firstTopic) return result('compiler-design', firstTopic, 'ordered-topic-tag');
  if (ctx.hasPart('compiler-tokenization', 'lexical-analysis'))
    return result('compiler-design', 'lexical-analysis', 'topic-rule');
  if (ctx.hasPart('syntax-directed-translation'))
    return result('compiler-design', 'syntax-directed-translation', 'topic-rule');
  if (ctx.hasPart('intermediate-code', 'three-address-code', 'backpatching'))
    return result('compiler-design', 'intermediate-code-generation', 'topic-rule');
  if (ctx.hasPart('runtime-environment', 'parameter-passing', 'activation-record'))
    return result('compiler-design', 'runtime-environment', 'topic-rule');
  if (
    ctx.hasPart(
      'code-optimization',
      'target-code-generation',
      'register-allocation',
      'live-variable',
      'static-single-assignment',
      'basic-blocks',
      'code-transformation',
      'directed-acyclic-graph'
    )
  )
    return result('compiler-design', 'matching', 'topic-rule');
  return result('compiler-design', 'parsing', 'topic-rule');
}

function classifyOs(ctx) {
  if (ctx.text(/process state transition|ready.{0,12}state|\bi\/o queue\b/))
    return result('operating-systems', 'process', 'content-rule');
  const firstTopic = firstMappedTag(ctx, [
    ['process-scheduling', 'cpu-scheduling'],
    ['round-robin-scheduling', 'cpu-scheduling'],
    ['srtf', 'cpu-scheduling'],
    ['process-synchronization', 'process-synchronization'],
    ['semaphore', 'process-synchronization'],
    ['deadlock-prevention-avoidance-detection', 'deadlock'],
    ['resource-allocation', 'deadlock'],
    ['bankers-algorithm', 'deadlock'],
    ['memory-management', 'memory-management'],
    ['virtual-memory', 'memory-management'],
    ['page-replacement', 'memory-management'],
    ['paging', 'memory-management'],
    ['file-system', 'file-systems'],
    ['linked-allocation', 'file-systems'],
    ['disk-scheduling', 'disk-scheduling'],
    ['fork-system-call', 'system-call'],
    ['system-call', 'system-call'],
    ['threads', 'thread'],
    ['process-and-threads', 'thread'],
    ['process', 'process']
  ]);
  if (firstTopic) return result('operating-systems', firstTopic, 'ordered-topic-tag');
  if (ctx.hasPart('thread')) return result('operating-systems', 'thread', 'topic-rule');
  if (ctx.hasPart('fork-system-call', 'system-call'))
    return result('operating-systems', 'system-call', 'topic-rule');
  if (ctx.hasPart('process-scheduling', 'round-robin', 'average-turnaround', 'srtf'))
    return result('operating-systems', 'cpu-scheduling', 'topic-rule');
  if (ctx.hasPart('process-synchronization', 'semaphore'))
    return result('operating-systems', 'process-synchronization', 'topic-rule');
  if (ctx.hasPart('deadlock', 'resource-allocation', 'bankers-algorithm'))
    return result('operating-systems', 'deadlock', 'topic-rule');
  if (ctx.hasPart('disk-scheduling'))
    return result('operating-systems', 'disk-scheduling', 'topic-rule');
  if (ctx.hasPart('file-system', 'linked-allocation'))
    return result('operating-systems', 'file-systems', 'topic-rule');
  if (
    ctx.hasPart(
      'memory-management',
      'virtual-memory',
      'page-replacement',
      'paging',
      'fragmentation',
      'translation-lookaside',
      'page-fault',
      'least-recently-used'
    )
  )
    return result('operating-systems', 'memory-management', 'topic-rule');
  return result('operating-systems', 'process', 'topic-rule');
}

function classifyDatabases(ctx) {
  const firstTopic = firstMappedTag(ctx, [
    ['er-diagram', 'er-model'],
    ['database-schema', 'relational-schema'],
    ['relational-model', 'relational-schema'],
    ['relational-algebra', 'relational-algebra'],
    ['natural-join', 'relational-algebra'],
    ['database-normalization', 'normal-form'],
    ['functional-dependency', 'normal-form'],
    ['transaction-and-concurrency', 'transactions'],
    ['conflict-serializable', 'transactions'],
    ['two-phase-locking-protocol', 'transactions'],
    ['timestamp-ordering', 'transactions'],
    ['referential-integrity', 'integrity-constraints'],
    ['super-key', 'integrity-constraints'],
    ['candidate-key', 'integrity-constraints'],
    ['sql', 'sql'],
    ['tuple-relational-calculus', 'tuple-calculus'],
    ['relational-calculus', 'tuple-calculus'],
    ['indexing', 'file-system'],
    ['file-system', 'file-system'],
    ['b-tree', 'b-tree']
  ]);
  if (firstTopic === 'b-tree') return classifyDataStructure(ctx);
  if (firstTopic) return result('databases', firstTopic, 'ordered-topic-tag');
  if (ctx.hasPart('er-diagram')) return result('databases', 'er-model', 'topic-rule');
  if (ctx.hasPart('relational-algebra', 'natural-join', 'joins'))
    return result('databases', 'relational-algebra', 'topic-rule');
  if (ctx.hasPart('tuple-relational-calculus', 'relational-calculus', 'safe-query'))
    return result('databases', 'tuple-calculus', 'topic-rule');
  if (ctx.has('sql')) return result('databases', 'sql', 'topic-rule');
  if (ctx.hasPart('database-normalization', 'normal-form'))
    return result('databases', 'normal-form', 'topic-rule');
  if (
    ctx.hasPart(
      'transaction-and-concurrency',
      'conflict-serializable',
      'two-phase-locking',
      'timestamp-ordering',
      'deadlock'
    )
  )
    return result('databases', 'transactions', 'topic-rule');
  if (ctx.hasPart('integrity', 'functional-dependency', 'armstrong', 'super-key', 'candidate-key'))
    return result('databases', 'integrity-constraints', 'topic-rule');
  if (ctx.hasPart('indexing', 'file-system'))
    return result('databases', 'file-system', 'topic-rule');
  return result('databases', 'relational-schema', 'topic-rule');
}

function classifyNetworks(ctx) {
  const firstTopic = firstMappedTag(ctx, [
    ['network-layering', 'osi-layer'],
    ['osi-model', 'osi-layer'],
    ['data-communication', 'physical-layer'],
    ['serial-communication', 'physical-layer'],
    ['manchester-encoding', 'physical-layer'],
    ['data-link-layer', 'data-link-layer'],
    ['ethernet', 'data-link-layer'],
    ['sliding-window', 'data-link-layer'],
    ['error-detection', 'data-link-layer'],
    ['crc-polynomial', 'data-link-layer'],
    ['mac-protocol', 'data-link-layer'],
    ['ip-addressing', 'network-layer-protocol'],
    ['ip-packet', 'network-layer-protocol'],
    ['routing', 'network-layer-protocol'],
    ['subnetting', 'network-layer-protocol'],
    ['network-layer', 'network-layer-protocol'],
    ['tcp', 'transport-layer-protocol'],
    ['udp', 'transport-layer-protocol'],
    ['congestion-control', 'transport-layer-protocol'],
    ['application-layer-protocols', 'application-layer-protocols'],
    ['http', 'application-layer-protocols'],
    ['sockets', 'application-layer-protocols'],
    ['network-security', 'network-security'],
    ['cryptography', 'network-security'],
    ['rsa-security-networks', 'network-security'],
    ['firewall', 'network-security']
  ]);
  if (firstTopic) return result('computer-networks', firstTopic, 'ordered-topic-tag');
  if (ctx.hasPart('network-security', 'cryptography', 'rsa-security', 'firewall'))
    return result('computer-networks', 'network-security', 'topic-rule');
  if (ctx.hasPart('application-layer', 'http', 'bootp', 'web-technologies', 'html', 'sockets'))
    return result('computer-networks', 'application-layer-protocols', 'topic-rule');
  if (ctx.hasPart('tcp', 'udp', 'congestion-control', 'token-bucket'))
    return result('computer-networks', 'transport-layer-protocol', 'topic-rule');
  if (
    ctx.hasPart(
      'ip-address',
      'ip-packet',
      'routing',
      'subnetting',
      'fragmentation',
      'arp',
      'icmp',
      'network-layer'
    )
  )
    return result('computer-networks', 'network-layer-protocol', 'topic-rule');
  if (
    ctx.hasPart(
      'data-link-layer',
      'ethernet',
      'sliding-window',
      'error-detection',
      'crc-polynomial',
      'mac-protocol',
      'csma',
      'lan-technologies',
      'bridges',
      'wifi',
      'token-ring',
      'aloha',
      'hamming-code'
    )
  )
    return result('computer-networks', 'data-link-layer', 'topic-rule');
  if (ctx.hasPart('physical', 'data-communication', 'manchester', 'serial-communication'))
    return result('computer-networks', 'physical-layer', 'topic-rule');
  return result('computer-networks', 'osi-layer', 'topic-rule');
}

function classifyCoa(ctx) {
  if (ctx.text(/free blocks? in a file system|free disk block/))
    return result('operating-systems', 'file-systems', 'content-rule');
  if (ctx.hasPart('ieee-representation', 'floating-point-representation', 'number-representation'))
    return classifyDigitalLogic(ctx);
  const firstTopic = firstMappedTag(ctx, [
    ['machine-instruction', 'machine-instruction'],
    ['machine-instructions', 'machine-instruction'],
    ['instruction-format', 'machine-instruction'],
    ['instruction-execution', 'machine-instruction'],
    ['addressing-modes', 'addressing-modes'],
    ['data-path', 'alu-data-path-and-control-unit'],
    ['microprogramming', 'alu-data-path-and-control-unit'],
    ['dma', 'io-interface'],
    ['memory-interfacing', 'io-interface'],
    ['input-output', 'io-interface'],
    ['interrupts', 'interrupt'],
    ['pipelining', 'pipeline-processor'],
    ['speedup', 'pipeline-processor'],
    ['hazards', 'pipeline-processor'],
    ['data-hazards', 'pipeline-processor'],
    ['cache-memory', 'cache-memory'],
    ['direct-mapping', 'cache-memory'],
    ['multilevel-cache', 'cache-memory'],
    ['disk', 'secondary-storage'],
    ['dram', 'memory-chip-design']
  ]);
  if (firstTopic) return result('coa', firstTopic, 'ordered-topic-tag');
  if (
    ctx.hasPart(
      'cache-memory',
      'direct-mapping',
      'hit-ratio',
      'multilevel-cache',
      'conflict-misses'
    )
  )
    return result('coa', 'cache-memory', 'topic-rule');
  if (ctx.hasPart('pipelining', 'hazards', 'data-hazards', 'stall', 'data-dependency', 'speedup'))
    return result('coa', 'pipeline-processor', 'topic-rule');
  if (ctx.hasPart('interrupt')) return result('coa', 'interrupt', 'topic-rule');
  if (ctx.hasPart('dma', 'input-output', 'io-handling', 'memory-interfacing'))
    return result('coa', 'io-interface', 'topic-rule');
  if (ctx.hasPart('disk', 'secondary-storage'))
    return result('coa', 'secondary-storage', 'topic-rule');
  if (ctx.hasPart('dram', 'memory-chip')) return result('coa', 'memory-chip-design', 'topic-rule');
  if (ctx.hasPart('addressing-modes')) return result('coa', 'addressing-modes', 'topic-rule');
  if (ctx.hasPart('data-path', 'microprogramming', 'control-unit', 'alu'))
    return result('coa', 'alu-data-path-and-control-unit', 'topic-rule');
  return result('coa', 'machine-instruction', 'topic-rule');
}

function classifyOptional(ctx) {
  if (ctx.hasPart('network-security', 'cryptography', 'rsa-security', 'firewall'))
    return classifyNetworks(ctx);
  if (ctx.hasPart('numerical-method', 'newton-raphson', 'simpsons-rule', 'trapezoidal-rule'))
    return classifyEngineering(ctx);
  if (ctx.hasPart('web-technologies', 'html', 'network', 'ethernet', 'routing', 'tcp'))
    return classifyNetworks(ctx);
  if (ctx.hasPart('p-np-npc-nph', 'dynamic-programming', 'recurrence-relation', 'algorithms'))
    return classifyAlgorithms(ctx);
  if (
    ctx.hasPart(
      'compiler-design',
      'target-code-generation',
      'intermediate-code',
      'code-optimization'
    )
  )
    return classifyCompiler(ctx);
  if (ctx.hasPart('operating-system', 'memory-management', 'virtual-memory', 'disk'))
    return classifyOs(ctx);
  if (ctx.hasPart('databases', 'sql', 'database-normalization')) return classifyDatabases(ctx);
  if (ctx.hasPart('theory-of-computation', 'regular-language', 'regular-expression'))
    return classifyToc(ctx);
  if (ctx.hasPart('programming-in-c', 'programming', 'parameter-passing'))
    return classifyProgramming(ctx);
  return result('other-optional', 'software-engineering', 'topic-rule');
}

export function classifyPyqQuestion(question) {
  const manual = PYQ_MANUAL_CLASSIFICATIONS[question.id];
  if (manual) {
    return result(manual.subjectSlug, manual.topicSlug, 'manual-content-audit');
  }
  if (question.classificationHint) {
    return result(
      question.classificationHint.subjectSlug,
      question.classificationHint.topicSlug,
      'audited-source-scope'
    );
  }
  const ctx = contextFor(question);
  const subjectSlug = inferredSubjectSlug(question, ctx);
  switch (subjectSlug) {
    case 'general-aptitude':
      return result('general-aptitude', 'general-aptitude', 'subject-rule');
    case 'discrete-mathematics':
      return classifyDiscrete(ctx);
    case 'engineering-mathematics':
      return classifyEngineering(ctx);
    case 'digital-logic':
      return classifyDigitalLogic(ctx);
    case 'coa':
      return classifyCoa(ctx);
    case 'programming-and-ds':
    case 'c-programming':
    case 'data-structure':
      return subjectSlug === 'data-structure'
        ? classifyDataStructure(ctx)
        : classifyProgramming(ctx);
    case 'algorithms':
      return classifyAlgorithms(ctx);
    case 'theory-of-computation':
      return classifyToc(ctx);
    case 'compiler-design':
      return classifyCompiler(ctx);
    case 'operating-systems':
      return classifyOs(ctx);
    case 'databases':
      return classifyDatabases(ctx);
    case 'computer-networks':
      return classifyNetworks(ctx);
    case 'other-optional':
      return classifyOptional(ctx);
    default:
      throw new Error(`No classifier for PYQ subject ${subjectSlug}`);
  }
}

export function taxonomySubject(slug) {
  return subjectBySlug.get(slug) ?? null;
}
