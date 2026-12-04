# PYQ practice reliability audit

Audited 29 November–4 December 2026. The checked bank is version `gate-and-cs-exams-1990-2026-v60-checked-practice`.

The bank has 4,334 distinct records across 11 books and 299 paper groups. Of these, 4,018 have passed practice verification. All 47 expected GATE CSE year/set labels from 1990 through 2026 are present. Presence is separate from a complete original-paper transcription or a trustworthy answer key.

## Checked practice collection

Fresh practice now uses 1,690 source-reviewed questions from 26 GATE CSE papers in 2011–2026. There are 1,680 ordinary questions and ten official marks-to-all questions. Each of the 26 full papers has 65 questions and 100 marks. The ten CSE bonus questions are available in full papers. The checked catalog also includes 89 CSE-overlap questions from GATE DA 2024–2026, including 88 graded questions and one official marks-to-all entry. Select **Question source** under **More settings** in Custom practice to study the DA questions. The same selector offers the 21 checked UGC NET CS questions from June 2012 Paper II. Each carries two marks and a wrong answer earns zero. Custom practice also offers 122 CMI Part A questions, 40 ISRO technical questions, 630 cross-branch GATE questions and 65 TIFR GS Computer Science questions. It also offers 64 questions from the 2010 CSE booklet, 57 from the 2009 CSE booklet, 73 from the 2008 CSE booklet, 76 from the 2007 CSE booklet, 71 from the 2006 CSE paper, 85 from the 2005 CSE paper, 86 from the 2004 CSE paper, 81 from the 2003 CSE paper, 46 from the 2002 CSE paper, 44 from the 2001 CSE paper, 42 from the 2000 CSE paper, 48 from the 1999 CSE paper, 40 from the 1998 CSE paper, 48 from the 1997 CSE paper, 49 from the 1996 CSE paper, 44 from the 1995 CSE paper, 26 from the 1994 CSE paper, 25 from the 1993 CSE paper, 13 from the 1992 CSE paper, eight from the 1991 CSE paper, six from the 1990 CSE reprints, 60 from the separate 2008 Information Technology booklet, 58 from the 2007 Information Technology paper, 63 from the 2006 Information Technology paper, 74 from the 2005 Information Technology paper, 68 from the 2004 Information Technology paper and six IIIT Hyderabad PGEE sample questions with independently worked answers.

Each checked prompt displays a lossless crop from its source PDF, preserving formulae, diagrams, tables, options and page continuations. The review records the source PDF digest, page rectangles, image digest and exact question, key and mark fields. Crop boundaries were visually inspected and checked for cut text and omitted source lines. OCR helped locate labels on the scanned 2019 and 2021 papers. The TIFR crops use the typography adjustments described below.

The primary topic pass checked the 1,430 technical questions against their prompts and the 260 aptitude entries against their paper section. It corrected 115 CSE subject or topic assignments, 12 in the DA overlap collection and three in the UGC NET collection. Examples include IPv4 fragmentation under Network Layer, B+ trees under database indexing, and liveness analysis under compiler optimization. Similar-question selection uses the checked primary topic. Each current label is locked in the admission records.

The local API filters subject lists, search, counts and recommendations to these approved records. Changed content, choices, keys, marks or missing/corrupt images fail admission. Direct submissions and recovery answers are also checked. Older paused sets with unchecked questions are withheld from the resume list; saved attempts and session membership are retained. Recovery loads the current checked prompt before accepting another response.

The 1,405 questions pending at the 2,854-question checkpoint have all been reviewed. Rebuild gained 1,164 verified questions and 241 were withheld after review. Across the full bank, 281 reviewed questions were withheld for grading, source, or duplication issues. Five were explicitly excluded by ISRO. The 30 bundled test-series entries and the local private test series were outside audit scope.

## What was checked

- All records: unique IDs, manifest counts, nonempty question text, valid recorded marks, local image availability, mathematical rendering, and selectable keyed options.
- All 706 referenced images are present locally. Every question passes the math-rendering and option-accessibility audit. These tests cannot prove that an equation or diagram was transcribed faithfully.
- The 34 CSE papers from 2003–2026 match expected question counts, question slots and total marks. The 13 older papers remain unverified for completeness.
- All 1,690 question types, keys and marks from the 26 CSE papers in 2011–2026 were reconciled with official keys. The evidence fixture records PDF URLs, SHA-256 hashes, key pages, printed numbers, normalized slots and bank content hashes. The scanned 2019 and 2021 key tables were checked visually.
- All 4,043 GATE-derived records have recorded marks. For older papers the supporting evidence ranges from the original booklet to archive metadata and historical numbering rules.

## Corrections in the checked collection

The before-and-after comparison from the start of the audit found changes to grading, existing marks, primary topics or paper attribution on 1,106 distinct records. Of the 1,405 questions pending at the checkpoint, 265 have such corrections. That includes 130 grading changes, 23 mark corrections, 137 topic corrections and two corrected paper attributions. A question can appear in more than one of those four counts. Wording and diagram repairs are recorded in the per-paper notes.

The 1990 CSE review checked 36 records and admitted six using the GATE Overflow topic reprints. In those editions, Q3(i) keys B for the wired-AND connection. Q3(vi) accepts A and D, Q3(vii) asks about undecidability and accepts B and C, and Q3(viii) accepts both union and complement closure. The full original booklet and marking instructions were unavailable. CSE practice uses the archived positive marks and zero deductions. The 30 withheld records include symbolic and multipart tasks, publisher-added answer choices, and unconfirmed attributions. The base-16 expression filed under 1990 also appears as Q1(iii) in the numbered 1991 paper. [GATE Overflow volume 1](https://github.com/GATEOverflow/GO-PDFs/releases/download/gatecse-2027/filter1_volume1.pdf), [volume 2](https://github.com/GATEOverflow/GO-PDFs/releases/download/gatecse-2027/filter1_volume2.pdf), [volume 3](https://github.com/GATEOverflow/GO-PDFs/releases/download/gatecse-2027/filter1_volume3.pdf), [1990 archive comparison](https://pdf.questions.examgoal.com/past-years/year-wise/gate/gate-cse/gate-cse-1990), [1991 paper, Q1(iii)](https://www.gateexam.info/docs/papers/CS/CS-1991.pdf#page=1).

All three 1990 Electronics and Communication questions were independently solved using a topic reprint. It assigns one mark each for the count of Boolean functions, the BCD divisibility circuit and the ripple counter’s 5 MHz limit. The practice subset uses the reprint numbering and zero deductions. [EC topic reprint](https://www.madeeasy.in/uploads/files/1429purl_ec-gate_pyq_1987-1994.pdf#page=56).

The 1991 CSE review checked 21 records and admitted eight. The scan confirms the weighted tree path length of 144 and the original D option for the finite-language question. Q3(vi) includes all five printed choices and specifies the graph and sorting assumptions used for grading. Q5(c) includes the terminal carry in the timing calculation, giving 25 MHz. The thirteen withheld records include excerpts from grouped questions, written answers, and an ambiguous virtual-address question. Both 1991 Electronics and Communication records require symbolic or drawn answers. The 1991 CSE subset uses zero deductions because the available copies do not establish a historical penalty. [CSE scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005204230/GATE1991.pdf), [numbered CSE reprint](https://www.gateexam.info/docs/papers/CS/CS-1991.pdf), [EC reprint](https://www.gateexam.info/docs/papers/EC/EC-1991.pdf).

The 1992 CSE review checked 24 records and admitted 13. Q2(xiv) accepts B, C and D under the usual construction of the SLR and LALR tables. The smallest nonplanar graph question Q2(viii) carries two marks in the topic collection. Other admitted CSE marks use the archived per-item allocations where the two numbered reprints omit them. Eleven records were withheld because they require proof, written or symbolic answers, or contain conflicting notation. [CSE companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005204205/GATE1992.pdf), [numbered CSE reprint](https://www.gateexam.info/docs/papers/CS/CS-1992.pdf), [topic collection, marks](https://edredo.com/sites/default/files/public/share/DAA%20GATE%20Questions.pdf#page=13).

Two of four 1992 Electronics and Communication records were admitted. The topic reprint supplies the XOR alternatives missing from the multiplexer reprint and shows the two separate shift-register feedback taps. The numbered paper establishes two marks per Part A item and zero deductions. The other two questions require circuits and tables. [Numbered EC paper](https://gateforum.com/wp-content/uploads/2013/01/EC-1992.pdf#page=1), [topic reprint, diagrams](https://www.madeeasy.in/uploads/files/1429purl_ec-gate_pyq_1987-1994.pdf#page=57).

The 1993 CSE review checked all 36 records and admitted 25. The checked prompts retain all five printed alternatives where applicable and use the paper’s all-or-nothing scoring for multiple selections. Q1.2 is nonlinear, and Q1.3 accepts the three degrees for which Simpson’s rule is exact. Q2.6 states the integration order implied by the bounds and accepts 0.5. The radius in Q2.2 is entered to six decimal places. Eleven records were withheld for missing diagrams, ambiguous assumptions, or written and multipart answers. [CSE companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005204139/GATE1993.pdf), [numbered CSE reprint](https://www.gateexam.info/docs/papers/CS/CS-1993.pdf).

The 1993 Electronics and Communication review checked six entries and admitted four. All three printed alternatives in Q4.8 are equivalent. Q6.13 accepts C because the single bar in B spans both variables. A topic reprint restores the hexadecimal word FFFF in Q6.12, giving magnitude one. Questions 6.12, 6.13 and 6.15 each carry two marks under the numbered paper’s instructions. Two written designs were withheld. The 1993 practice questions use zero deductions because the available reprints do not establish a historical penalty. [Numbered EC reprint](https://gateforum.com/wp-content/uploads/2013/01/EC-1993.pdf), [EC scan](https://www.gateexam.info/docs/papers/EC/EC-1993.pdf), [topic reprint](https://www.madeeasy.in/uploads/files/1429purl_ec-gate_pyq_1987-1994.pdf#page=56).

The 1994 CSE review checked all 36 bundled records and admitted 26. The companion scan restores the NAND bubble in Q1.8, which keys A, and confirms the no-deduction instruction. Q1.20 keys D in the printed choice order. Both A and B are accepted individually for Q1.23. CSE marks follow the historical numbering schedule. The ten withheld entries require written proofs, drawings or matching that the grader cannot score. [Numbered CSE reprint](https://www.gateexam.info/docs/papers/CS/CS-1994.pdf), [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005204113/GATE1994.pdf).

The 1994 cross-branch review checked seven records. EE Q1.12 has rank one and EE Q1.13 has eigenvalues zero and a+1. Both carry one mark. The five withheld records have missing source pages, written or symbolic responses, or unconfirmed marks. The EE subset uses zero deductions because the available reprint does not establish a historical penalty. [EE reprint](https://www.gateexam.info/docs/papers/EE/EE-1994.pdf), [EC excerpt](https://www.gateexam.info/docs/papers/EC/EC-1994.pdf).

The 1995 CSE review checked all 51 bundled records and admitted 44. The companion scan restores the missing “not” in the linker question Q1.14 and the full code for the distance question Q1.12. Q2.5 accepts either A or D, and Q2.9 now keys C for the printed input string. Q2.15 keys D because the scan leaves the correct Newton update out of A through C. Seven questions were withheld for written responses, unconfirmed subpart marks, or unsupported assumptions in the original choices. [CSE reprint](https://www.gateexam.info/docs/papers/CS/CS-1995.pdf), [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005204046/GATE1995.pdf).

Seven of ten 1995 cross-branch records are available in practice. In EC Q1.28 the identical first-stage outputs drive an XNOR, giving B. EE Q2.20 accepts zero because the printed feedback takes both inputs from Q and gives a steady output. The EE matrix-rank archive row duplicates CSE Q1.24, and two EC design problems require written grading. The historical deductions could not be confirmed, so this subset uses zero deductions. [EC scan](https://www.gateexam.info/docs/papers/EC/EC-1995.pdf#page=2), [EE reprint](https://www.gateexam.info/docs/papers/EE/EE-1995.pdf#page=7), [ME reprint](https://www.gateexam.info/docs/papers/ME/ME-1995.pdf#page=6), [ME mark index](https://www.cmb-space.com/gate-me/1995).

The 1996 CSE review checked 56 bundled entries and admitted 49. Q1.11 now keys B because a square root of a logarithm grows faster than a double logarithm. Q2.13 keys D under the uniform successful-search model. The source gives the DMA fraction as exactly 0.015 from its transfer rate and CPU overhead. The quicksort and control-word questions were withheld because the paper leaves out the implementation assumptions required by their archive keys. Five additional written records need manual grading. The checked 1996 practice questions use zero deductions because the available papers do not establish a historical penalty. [CSE numbered reprint](https://www.gateexam.info/docs/papers/CS/CS-1996.pdf), [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203937/GATE1996.pdf).

Two 1996 Mechanical Engineering questions were admitted from the seven checked cross-branch records. The eigenvalue question, ME Q2.1, carries two marks. The Electrical Engineering circuit has conflicting diagram and choices, and the four Electronics and Communication questions are ungraded written designs or multi-part answers. [ME reprint](https://www.gateexam.info/docs/papers/ME/ME-1996.pdf), [EE circuit reprint](https://static.zollege.in/public/image/a01aea9494926fefb5ba79773b373480.pdf#page=5), [EC companion transcript](https://www.onestopgate.com/sample-papers/gate-ec-1996-electronics-quest-41).

The 1997 CSE review checked all 57 bundled entries and admitted 48. The companion scan restores the grammar in Q1.6 and the leading star in the regular expression in Q6.4. Q6.10 now keys D in the printed choice order. The source asks for incorrect outputs in the separately scored Q71b, so the two-mark grade accepts exactly seven. The Euler question has no exact printed choice. Eight written records were also withheld. [CSE numbered reprint](https://www.gateexam.info/docs/papers/CS/CS-1997.pdf), [companion scan, Q71b](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203902/GATE1997.pdf#page=10).

The 1997 cross-branch review checked ten CE, EC, EE and ME records and admitted five. The first equation in ME Q1.3 has a zero coefficient of z, so A is correct. EC Q2.6 carries the one mark specified in its group and EC Q4.4 is listed as one mark in the companion mark table. CE Q1.6 and EC Q2.9 omit the calculated answer, EC Q4.8 leaves the starting sample ambiguous, and two written circuit problems need manual grading. The 1997 practice questions award the sourced marks and use zero deductions because the historical deduction rules could not be confirmed. [CE scan](https://static.zollege.in/public/image/70ef07ff0f252a6ce38da6ed7994ad7e.pdf#page=1), [EC scan](https://drive.google.com/file/d/18KCglEwFvYMwrZTKbKuWQ6umKaEHlI_j/view), [EC mark table](https://gnindia.dronacharya.info/Downloads/Higher_Studies_Preparation_Material/ECE-Gate-Papers-Topic-Wise-1996-2013.pdf#page=119), [EE scan](https://www.gateexam.info/docs/papers/EE/EE-1997.pdf#page=6), [ME reprint](https://www.gateexam.info/docs/papers/ME/ME-1997.pdf#page=1).

The 1998 CSE review checked all 57 bundled entries. Forty are available in custom practice and 17 were withheld. The interrupt question in Q1.20 keys C, and Q1.5 now uses the converse in A. The companion scan restores four printed choices in Q1.11, where nondeterministic pushdown automata are strictly more expressive than deterministic ones. Two valid choices are accepted individually for Q1.12 and Q1.24. The withheld entries include duplicates, written problems, a device-priority question with no hardware assumptions, and a query transformation with conflicting reprints.

The 1998 cross-branch review checked 18 CE, EC, EE and ME entries and admitted 13. The EC mark instructions give one mark to each question in its second group. EE Q2.15 has two marks. CE Q2.2 was withheld because the printed options omit the symmetric matrix the quadratic form requires. Four matching or written circuit questions were also withheld. The 1998 collection uses zero deductions in custom practice because the historical deduction rule could not be confirmed.

The 1999 CSE review checked all 51 bundled entries and admitted 48. A companion scan restores the Gray-code labels in Q1.8 and the lattice options in Q2.3. Q2.8 now accepts the three valid steady-state assignments. Q2.17 keys sign-magnitude and one’s-complement in the printed order. The five-mark pipeline question accepts the exact total of 15 cycles. Two written problems and a question with unspecified addressing and implementation assumptions were withheld. Custom practice uses zero deductions for this legacy subset because the reprints establish the award per question and the historical deduction rule could not be confirmed.

The 1999 cross-branch review checked 15 entries in CE, EC, EE and ME. Ten are available in custom practice. CE Q2.2 carries the printed two marks. In ME Q2.6 both B and C are valid, including the zero-covariance case. Three written designs, a duplicate half-subtractor, and an adjugate question without an established paper slot were withheld. These entries use the same zero-deduction practice rule as the CSE subset.

The 2000 CSE review checked all 44 bundled entries and admitted 42. The scan confirms that the interval overlap in Q2.1 can only be zero or one, so D keys correctly. A companion scan restores the three clock cycles in Q2.12. Q2.6 was withheld because the keyed power-set identity fails for arbitrary sets. The five-mark array question was withheld because it calls for both a swap count and a particular ordering. This is an archive subset of the printed paper.

The 2000 cross-branch review checked all 12 entries in CE, EC, EE, IN and ME. Eight are available in custom practice. EC Q1.19 restores a single correct choice, D. EC Q2.1 now carries two marks, supported by the original section total. The review withheld two design or waveform questions and two circuits whose printed diagrams fail to support an unambiguous listed answer.

The 2001 CSE review checked all 54 bundled entries. Forty-four are available in custom practice with printed subpart numbers and zero deductions for wrong answers. Q1.17 keys relocation, C. Q2.13 needs five execution cycles, D. Q1.3 and Q2.24 each accept either of two valid choices. Four duplicate archive entries, four written problems and a scheduling question with an unspecified throughput horizon were withheld. The remaining entry was refiled as Civil Engineering Q1.2.

The 2001 cross-branch review checked the 12 bundled CE, EC, EE and IN entries and the integral refiled from CSE. Ten are available in custom practice. Three CE questions carry the printed two marks. Companion reprints supply the trigger symbols in EC Q2.12 and the fourth MUX input in EE Q1.21. Two written circuit questions and a question that asks for a five-bit signed encoding of −17 were withheld.

The 2002 CSE review checked all 48 bundled entries. Forty-six are available in custom practice with the printed section numbers. The recurrence in Q1.3 keys to the exact formula in B, and the randomized search in Q2.10 takes an expected n comparisons, A. Q1.14 accepts either binary expansion of 0.25, and Q2.14 accepts either true statement about complements of recursive languages. The review withheld the written Floyd–Warshall question and a question whose grading assumes that a 3NF decomposition cannot also be in BCNF. The archive is missing three multiple-choice slots and most of the written section.

The 2002 cross-branch review checked all 11 bundled questions in CE, EC, EE and ME. Eight source-matched multiple-choice questions are available in custom practice. EC Q2.9 keys B using the transport-delay interpretation stated with the practice prompt. Three five-mark written circuit questions were withheld. The branch reprints establish the objective marks. Custom practice uses the quarter- and half-mark deductions printed on the contemporaneous CSE cover.

The 2003 CSE review checked all 90 bundled questions. Eighty-one are available in custom practice. Q62 restores the printed single-choice format and keys linear insertion-sort time when there are at most n inversions. Q68 keys the minimum spanning-tree weight of 31. Nine questions were withheld, including the Karnaugh-map question with no listed minimum literal count and the sliding-window question whose correct rate is about 88.89 Mb/s for the printed packet size.

The 2003 cross-branch review checked 12 bundled CE, EC and EE questions. Eleven are available in custom practice. A companion EC reprint clarifies the borrow chain and the Gray-code converter. The two possible readings of a joined complement bar in EE Q66 give different grades, so the question was withheld.

The 2004 CSE review checked all 90 bundled questions. Eighty-six are available in custom practice. A second scan supplies the implication in Q23, the exponent grouping in Q26, the C code in Q33 and the detached choice D in Q72. The corrections include the matrix covering bound in Q76 and the recurrence answers to Q83 and Q84. Four questions were withheld. Q14 lacks a foreign-key assumption, Q47 omits the result of a two-level page-table walk, Q62 leaves the carry-propagate circuit unspecified and Q89 depends on whether the enumeration may repeat words.

The 2004 cross-branch review checked all 19 bundled questions in the CE, EC, EE and ME papers. Seventeen are available in custom practice. CE Q31 and ME Q36 carry two marks, and ME Q36 restores the printed multiple-choice format. EC Q52 repeats a product term in its keyed choice, and EE Q68 omits the starting flip-flop state. Both were withheld.

The 2005 CSE review checked all 90 bundled slots against the 150-mark paper reprint. Eighty-five are now available in custom practice. The probability density question keys the integral over the interval. The heap merge takes O(n log log n), and the unmodified recursive function in Q81a uses linear stack space. Q14 accepts either A or B because the grammar is both ambiguous and left-recursive. The source crop for Q48 confirms the positive coefficient in the first equation and supports the unique-solution answer. Five questions were withheld with specific reasons, including a DFA whose choices omit a necessary condition and a pipeline whose timing assumptions are unspecified. The five linked pairs retain their printed suffixes and conditional scoring.

The standalone 2004 Information Technology review checked all 71 bundled questions. Sixty-eight are now available in custom practice, completing source review for the standalone IT collection. The harmonic sum in Q34 accepts either single choice B or D. Q40 restores the printed multiple-choice options for the pushdown automaton. The Prim sequence in Q56 now follows the diagram’s edge weights and keys to D. Three questions were withheld over conflicting display timings, the unspecified disk track model and the absent exact IPv4 fragmentation overhead. The marks and penalties follow the 150-mark paper instructions.

The standalone 2005 Information Technology review checked all 80 bundled records against two paper reprints. Seventy-four are now available in custom practice. The paper prints the subset chain as Q32 and the repeated coin toss as Q33. Five keys were corrected, including Q26 on traceroute, Q51 on recurrence growth, Q52 on minimum spanning trees and Q68 on SQL bag semantics. The five linked pairs preserve their printed part labels and their conditional scoring from the cover sheet. Six questions were withheld, including an integral with no matching choice, a conflicting predicate-logic question and a TCP question whose two plausible meanings give different listed window sizes.

The 2005 cross-branch review checked all 29 bundled questions. Twenty-two are now available in custom practice. Four mark allocations and three option keys were corrected against the paper reprints. The least-squares prompt is Instrumentation Q31 and carries two marks. The seven held records include a Civil Engineering duplicate of CSE Q48, a multiplexer with an unlabeled data input, and a ripple counter whose reprints disagree on the initial state.

The separate 2006 Information Technology review checked all 70 bundled records against the 85-question source reprint. Sixty-three independently worked answers are available in custom practice. Q27 accepts either B or D because the printed codes match. The address trace in Q40 writes to location 1001, correcting its key to C. Q69 keys the ordinary closed-port behavior, in which the UDP destination sends an ICMP port-unreachable reply and the TCP destination sends a reset. Seven questions were withheld, including a PDA whose options omit a restriction on positive exponents and a Huffman question that supplies no tie-breaking or branch-label convention.

The separate 2007 Information Technology review checked all 66 bundled records against the 85-question source reprint. Fifty-eight independently worked answers are available in custom practice. Q3 now accepts an edge weight equal to the difference between the shortest-path lengths, so the answer is D. The grammars in Q49 both generate regular languages, correcting its key to C. Eight questions were withheld. For example, the Poisson question uses a 45-minute interval, giving a mean of 15, while every option uses an exponential term for a mean of 20. The two admitted linked-answer successors have zero deduction under the contemporaneous grading scheme.

The 2006 GATE CSE review checked all 85 records against two published reprints and independently worked the answers. Seventy-one are available in custom practice. Q11 now uses the edge weight 2|i−j| and keys B. Q68 uses ordinary SQL duplicate-row semantics and keys B. Fourteen questions were withheld with individual reasons, including a recurrence whose reprints disagree on rounding, a queue question with a strict bound that fails at equality, and a functional-dependency question with two false choices in the scan. The sources show 20 one-mark and 65 two-mark questions. Custom practice uses the contemporaneous quarter- and half-mark deductions, with zero deduction on the two admitted linked successors.

The 2006 cross-branch review matched all 15 bundled questions to the Civil, Electronics and Communication, Electrical, Instrumentation, and Mechanical Engineering papers. The Electronics and Communication eigenvector question is printed as Q26 and carries two marks. Instrumentation Q84 and Q85 share a matrix. The four pivots establish a unique solution, and the second question carries zero wrong-answer deduction.

The 2007 cross-branch review matched all 24 bundled questions to their original booklets across six engineering disciplines and corrected six mark allocations. Electrical Q78 accepts either single choice A or C because the printed equations are equivalent. Its linked successor Q79 carries zero wrong-answer deduction. The Instrumentation Q22 crop restores the printed option 1 for the rank. The rank question archived under Electrical Engineering is Q26 of the Production and Industrial Engineering booklet.

The 2008 cross-branch review matched all 22 bundled questions to the Civil, Electronics and Communication, Electrical, Instrumentation, and Mechanical Engineering booklets. Seven mark allocations were corrected. The source also established that the two-sided exponential density question is Q29 of Electronics and Communication, although the bundle listed it under Instrumentation. The original quarter- and half-mark deductions and circuit diagrams are preserved. All 22 answers were independently worked.

The 2009 cross-branch review matched all 18 bundled questions to the Civil, Electronics and Communication, Electrical, Instrumentation, and Mechanical Engineering booklets. Five archived one-mark questions carry two marks in print. The Civil Engineering skew-symmetry prompt and the partial-pivoting question both key to A. The source scan restores the word “skew” that is missing from the bundled prompt. All 18 answers were independently worked.

The 2010 cross-branch review matched all 17 bundled questions to the Civil, Electronics and Communication, Electrical, Instrumentation, and Mechanical Engineering booklets. The original sections show six archived one-mark questions are worth two marks. The Electrical Engineering Karnaugh-map answer maps to B in the printed option order, and its linked circuit question carries zero deduction. All 17 answers were independently worked.

The 2007 GATE CSE review matched all 85 bundled questions and mark allocations to the original 150-mark booklet. Seventy-six questions have independently worked answers in practice. Q41 now keys breadth-first search for unweighted shortest paths, and Q44 uses the printed multiple-choice format for Euclid’s algorithm. Five subject or primary-topic assignments were corrected. The browser shows the shared figures and data with each relevant question, including all five linked pairs. Nine rows were withheld because the choices or assumptions do not yield a unique grade. The audit records each issue, including the missing modern subnet count in Q67 and the unspecified protocol variant in Q69.

The separate 2008 GATE Information Technology review compared all 73 bundled rows with its 85-question printed booklet. Sixty independently worked answers are now available in custom practice. All 73 bundled allocations match the printed 1- or 2-mark allocation. Q44 now uses the exact recurrence solution, option A. Six subject or primary-topic assignments were corrected. The booklet specifies quarter- and half-mark deductions and zero deductions for linked successors. The thirteen withheld rows have question-specific reasons, including a missing determinant choice, identical asymptotic bounds, and omissions or errors in printed code. The C swap question includes a reading aid for a faint identifier.

The 2008 GATE CSE pass compared all 85 stored records with the original 150-mark booklet and enabled 73 independently worked answers. Four grading records needed correction, including one archived numerical answer that the booklet prints as a multiple-choice question. Four primary-topic labels were reviewed and corrected. The app stores the original quarter- and half-mark deductions exactly and applies zero deduction to graded linked successors. Twelve items remain outside scored practice because of disputed assumptions, invalid code or missing correct choices. The evidence fixture records the question-specific reason for each.

The 2009 GATE CSE pass checked the original 60-question, 100-mark booklet and verified 57 answers. It corrected the keys for selection-sort swaps (Q11), the printed recurrence (Q35), and quicksort with a quartile pivot (Q39). Four primary-topic labels were corrected. The three withheld rows are a B+ tree question whose result depends on the separator convention, an under-specified TCP timing question, and a SQL question whose query returns suppliers that have never supplied a blue part. The linked successors Q58 and Q60 have zero wrong-answer deduction.

The 2010 GATE CSE pass checked the questions, choices and all 100 available marks against the original IIT Kanpur archive scan. Sixty-four worked answers were independently verified for practice. Q50's constrained spanning tree has weight 10 (D), correcting an archived B. The practice images recover the original code in Q35 and the resource condition in Q46. Five primary-topic labels were corrected across the new batch. The two linked successors have zero wrong-answer deduction. Q63 remains outside practice and the 2010 paper stays out of full-paper mode because worked sources disagree about the best summary of the passage.

The remaining 2011 Instrumentation rows were matched to Q1 (one mark) and Q28 (two marks). Both archive listings say 11. The original booklet has −6 in row 2, column 3 of the matrix in Q1. A direct matrix calculation gives B and the probability calculation for Q28 gives D. These grades use independently worked solutions. The coaching key gives a different letter for Q1.

Six questions from the 2018 IIIT Hyderabad PGEE sample now use independently worked answers. The sample specifies exact-set matching for multiple-correct questions and supplies no point values. Practice awards one mark for a correct selection, zero for a wrong or blank selection, and shows that marking choice on the receipt. The two code prompts show the original notation with a clarification for the missing quotation marks around the print format.

The 2022–2026 GATE cross-branch review admitted 109 rows from the Civil, Electrical, Electronics and Communication, and Mechanical Engineering papers. Two archived allocations differed from the original two-mark values. Matching used prompts and choice content because an archive number can be a listing position. Two questions in the supplemental pool came from the original General Aptitude sections.

The 2014, 2020 and 2021 cross-branch review added all 92 bundled rows from those years, including 31 Digital Logic and 61 Engineering Mathematics questions. It checked the original prompts and diagrams, corrected 21 mark allocations, reconciled 38 numerical ranges, and moved a two-multiplexer question to Combinational Circuit. For papers with separate aptitude and technical numbering, the records retain the printed number and section as well as the sequential slot.

The 2015–2018 cross-branch review added 150 questions from archived examiner papers and keys. It reconciled 56 records, including 12 mark allocations, 46 numerical ranges and two archived session labels. The final 2016 EC Set 1 key awards marks to all for Q42. The annotated 2015 masters supply prompts before the answer markers and are matched by content. The 2016 and 2017 papers use section-relative and technical-first numbering, respectively. The new review corrected five subject or primary-topic labels.

The 2012–2013 cross-branch review added 43 questions from Civil, Electrical, Electronics and Communication, Instrumentation, and Mechanical Engineering. It matched the printed booklet to the correct key column, corrected nine marks and two Civil Engineering numerical keys, and fixed one question misdated 2013 in the archive. The 2013 Instrumentation key awards marks to all for Q27 in booklet A.

The 2011 cross-branch review added 14 questions from the Civil, Electrical, Electronics and Communication, and Mechanical Engineering papers. The original scans were matched to the appropriate key column and checked visually. Four archived mark allocations and one grading key differed from the originals.

The CMI review covered all 122 bundled Part A questions from 2013–2025. The source assigns three marks per question. The 2025 paper requires exact-set answers and specifies zero deduction for an incorrect response. The earlier practice sets also use zero deductions. Their source booklets establish the positive mark allocation. The published 2013 solution accepts either of two single responses for Q5.

The ISRO review covered all 45 bundled Part A questions from the 2023 recruitment test held on 7 January 2024. Forty have usable keys in series A. Each correct answer earns one mark, with a one-third deduction for a wrong answer. The revised key removes Q4, Q12, Q23, Q28 and Q46 from evaluation, so they remain outside practice. Q47 accepts either single option given in the revised key.

The TIFR review covered all 65 bundled GS Computer Science questions from 2022–2026. The published solutions correct the archive key for 2026 Q9 from A to B. The practice crops retain the original questions, figures and five choices, with answer marks removed and answer-choice typography normalized. Eight questions received new primary-topic labels. Practice uses the published Computer Science scheme of four marks for a correct answer, a one-mark deduction for a wrong answer and zero for an omission. The GS2024 instructions and surrounding TIFR documents give this scheme. Where a cycle-specific instruction sheet was unavailable, the review used that published scheme.

The UGC NET review filled 21 previously missing mark allocations, reconciled one archive key against the post-grievance key, and corrected three primary-topic labels. After submission, the app explains how the published answer to the checksum question differs from the Internet checksum procedure in RFC 1071.

The DA review covered the 89 bundled CSE-overlap records. All 89 mark allocations matched the original papers. It corrected 14 numerical tolerance fields and one MCQ that the official key lists as MSQ. Its 12 topic corrections include binary search, graph traversal and tuple relational calculus.

The 2011–2013 review added 195 questions from booklet A for each year. It reconciled 14 grading records and corrected 15 primary topics. All 195 mark allocations matched the original booklets. The eight new marks-to-all entries use the key column for the booklet shown in Rebuild.

Each of the three papers has two linked-answer pairs. In full-paper mode, a wrong or blank first answer leaves an attempted second answer unevaluated with zero marks. The second answer carries no penalty when graded. Mixed practice grades each question independently and preserves the second question's zero-penalty rule. The full-paper score denominator includes all 100 available marks.

The 2014–2017 review added 650 questions from ten complete papers and reconciled 224 grading records. It changed 11 question types and 219 numerical tolerance fields. All 650 archived marks matched their official allocations. The 2015 annotated masters order questions differently from the archived listings, so each question was matched by content. The practice crops end before the key markers. The Set 2 partition question includes a clarification about the zero-based pivot index used by the code. Full-paper mode preserves the technical-first ordering in the two 2017 booklets.

The 2020–2026 pass changed 211 records, including exact numerical representation and tolerance normalization. The 2019 pass changed 25 more records. It restored one alternate MCQ to single choice, reconciled the 24 numerical fields, and retained the official marks for all 65 questions.

The 2018 pass changed 24 records. It corrected one question to numerical answer, corrected two MCQ keys and reconciled 22 numerical fields. The paper uses 30 one-mark and 35 two-mark questions, consistent with all 65 stored marks.

- Corrected 24 question types: 17 MCQ → MSQ, two MSQ → MCQ, two MCQ → NAT, one NAT → MCQ, and two questions → marks-to-all. This fixes input controls and negative-mark rules.
- Corrected four additional MCQ option keys after checking the keyed question and option order.
- Reconciled 183 numerical tolerance fields (180 differ in accepted range or type-dependent interpretation). Included exact values, inclusive decimal endpoints and disjoint accepted intervals.
- Supported an MCQ that accepts either of two options, while still requiring one selected option; supported an MSQ with two separately accepted sets.
- Kept alternative keys and numerical intervals in immutable attempt snapshots and their displayed receipts/history. Frontend and backend grading use the same rules.
- Fixed a damaged TIFR GS CS 2023 question 15 transcription from official PDF page 11: missing complement/superscript notation and invalid math markup. Its answer was retained.

The builder consumes the official overrides, so rebuilding from the archive will not silently restore these known errors. The reconciliation command checks content identity before applying a key.

## Remaining gaps

| Area | Status |
| --- | --- |
| CSE 1990–2002 | All bundled questions in these 13 paper groups have been reviewed. Complete original papers and written-answer rubrics remain unavailable for parts of the archive. |
| CSE 2003–2010 | Structural checks pass. Sixty-four of 65 questions in 2010 are checked against its booklet with independently worked answers. The original linked-answer rules are recorded. Fifty-seven of 60 questions in 2009 are independently verified for practice. Seventy-three of 85 questions in 2008 and 76 of 85 in 2007 are independently verified for practice. The 2006 review admitted 71 questions and withheld 14. The 2005 review admitted 85 questions and withheld five. The 2004 review admitted 86 questions and withheld four. The 2003 review admitted 81 questions and withheld nine. IIT Guwahati reported in a February 2020 reply that its 2010 paper and answer key were unavailable. |
| Question text and diagrams | Official paper crops checked for CSE 2011–2026 and the reviewed DA, cross-branch GATE, UGC NET, CMI, ISRO and TIFR subsets. The remaining archive is withheld from new practice. |
| GATE IT 2004–2008 | All 73 bundled 2008 records were reviewed. Sixty are checked for practice and 13 were withheld with reasons. The 66 bundled 2007 questions were reviewed, with 58 admitted and eight withheld. The 70 bundled 2006 questions were reviewed, with 63 admitted and seven withheld. The 80 bundled 2005 questions were reviewed, with 74 admitted and six withheld. The 71 bundled 2004 questions were reviewed, with 68 admitted and three withheld. All bundled standalone IT questions have been reviewed. Mirrors are available and the archive index has no linked examiner keys. |
| GATE cross-branch | All 57 bundled 2008–2010 questions have been checked. All 24 bundled 2007 questions have also been checked. The 15 bundled 2006 questions were reviewed. The 29 bundled 2005 questions were reviewed, with 22 admitted and seven withheld. The 19 bundled 2004 questions were reviewed, with 17 admitted and two withheld. The 12 bundled 2003 questions were reviewed, with 11 admitted and one withheld. The 11 bundled 2002 questions were reviewed, with eight admitted and three withheld. The 12 cross-branch entries from 2001 were reviewed alongside one CSE entry refiled to CE. Ten are admitted and three were withheld. The 12 entries from 2000 were reviewed, with eight admitted and four withheld. The 15 entries from 1999 were reviewed, with ten admitted and five withheld. The 18 entries from 1998 were reviewed, with 13 admitted and five withheld. The ten entries from 1997 were reviewed, with five admitted and five withheld. Seven records from 1996 were reviewed, with two admitted and five withheld. Ten records from 1995 were reviewed, with seven admitted and three withheld. Two of seven records from 1994 were admitted. Four of six records from 1993 were admitted. Two of four records from 1992 were admitted. Both 1991 records were withheld. All three 1990 records were admitted. Every bundled cross-branch record has been reviewed. The two remaining 2011 Instrumentation questions were also independently checked. |
| IIIT-H PGEE | Two illustrative questions remain outside graded practice. Q3 admits several equivalent statements if interpreted over the integers. Q6 depends on the particular sorting implementations, and the archive adds an option absent from the printed sample. |
| Officially excluded ISRO items | Five entries retained for archive lookup, with official exclusion evidence. |
| Conflicting archive keys | Two conflicting archive copies remain excluded from grading. Each source-reviewed counterpart is available in practice. |
| Supplemental collections | Often filtered for CS/GATE overlap; do not treat them as complete original papers |
| Explanations | A stored key is not a worked solution; worked explanations for every question were not verified |

The 1998 interrupt-handling question and the 2001 relocation question both key to the printed option C. The duplicate archive rows that key A remain quarantined.

There are ten exact-content duplicate groups and 80 archive-number collision groups. Some numbering reflects section parts or archive listing positions. Existing content deduplication and quarantine rules remain in force.

## CSE paper inventory

“Structure” tracks the question count, printed slots and total marks. “Keys reviewed” includes official-key checks and independently worked answers for matched questions. Available objective keys exclude bonus, written, unsupported and quarantined questions.

| Paper | Questions | Recorded marks | Available objective keys | Structure | Keys reviewed |
| --- | ---: | ---: | ---: | --- | ---: |
| GATE CSE 1990 | 36 | 82 | 15 | Partial | 6 |
| GATE CSE 1991 | 21 | 43 | 9 | Partial | 8 |
| GATE CSE 1992 | 24 | 50 | 15 | Partial | 13 |
| GATE CSE 1993 | 36 | 69 | 29 | Partial | 25 |
| GATE CSE 1994 | 36 | 65 | 33 | Partial | 26 |
| GATE CSE 1995 | 51 | 95 | 49 | Partial | 44 |
| GATE CSE 1996 | 56 | 105 | 54 | Partial | 49 |
| GATE CSE 1997 | 57 | 114 | 52 | Partial | 48 |
| GATE CSE 1998 | 57 | 92 | 45 | Partial | 40 |
| GATE CSE 1999 | 51 | 86 | 49 | Partial | 48 |
| GATE CSE 2000 | 44 | 71 | 44 | Partial | 42 |
| GATE CSE 2001 | 53 | 94 | 48 | Partial | 44 |
| GATE CSE 2002 | 48 | 77 | 48 | Partial | 46 |
| GATE CSE 2003 | 90 | 150 | 89 | Pass | 81 |
| GATE CSE 2004 | 90 | 150 | 90 | Pass | 86 |
| GATE CSE 2005 | 90 | 150 | 89 | Pass | 85 |
| GATE CSE 2006 | 85 | 150 | 85 | Pass | 71 |
| GATE CSE 2007 | 85 | 150 | 85 | Pass | 76 |
| GATE CSE 2008 | 85 | 150 | 84 | Pass | 73 |
| GATE CSE 2009 | 60 | 100 | 60 | Pass | 57 |
| GATE CSE 2010 | 65 | 100 | 65 | Pass | 64 |
| GATE CSE 2011 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2012 | 65 | 100 | 59 | Pass | 65 |
| GATE CSE 2013 | 65 | 100 | 63 | Pass | 65 |
| GATE CSE 2014 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2014 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2014 Set 3 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2015 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2015 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2015 Set 3 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2016 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2016 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2017 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2017 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2018 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2019 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2020 | 65 | 100 | 64 | Pass | 65 |
| GATE CSE 2021 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2021 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2022 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2023 | 65 | 100 | 64 | Pass | 65 |
| GATE CSE 2024 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2024 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2025 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2025 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2026 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2026 Set 2 | 65 | 100 | 65 | Pass | 65 |

## Reproducible checks

- `npm run pyq:practice:audit`: checks all 4,018 admission records, source identities and image hashes. `scripts/audit-pyq-practice.py --pdf-dir <source-directory> --render-dir <scratch-directory>` reproduces the paper crops from recorded rectangles.
- `backends/python/tests/test_pyq_verification.py`: rejects missing evidence, changed content/keys/marks and missing/corrupt images; checks all 26 paper totals and archive retention.

- `npm run pyq:readiness`: complete per-paper inventory and local assets; `-- --write` refreshes `references/pyq-readiness-audit.json`.
- `npm run pyq:keys:audit`: compares the bank to the independent official-key fixture, fails on identity drift or differing keys/types/marks.
- `node scripts/audit-pyq-practice.mjs`: provenance mappings, duplicate keys and quarantine coverage.
- `npm run pyq:marks:audit` and `npm run pyq:audit`: mark-evidence and taxonomy checks.
- `src/__tests__/pyq-official-keys.test.ts` and `backends/python/tests/test_pyq_official_keys.py`: all 2,435 key rows, every MSQ selection, numerical boundaries and gaps, bonus marks and snapshot preservation.
- `src/__tests__/pyq-bank-render-audit.test.ts`: rendering and keyed-option access for all 4,334 records.
- `tests/local-skills/pyq-official-grading.spec.ts`: real browser → disposable SQLite API → saved receipt checks. Never submits an answer in the learner’s workspace.

## Evidence files

- [Per-paper inventory](../references/pyq-readiness-audit.json)
- [Official source-key fixture](../references/pyq-official-keys/reviewed.json)
- [Independently worked answer evidence](../references/pyq-independent-keys.json)
- [Source crop coordinates and hashes](../references/pyq-source-layouts.json)
- [Primary topic corrections and rationale](../references/pyq-practice-topic-corrections.json)
- [Before/after correction ledger](../references/pyq-official-key-corrections.json)
- [Provenance and duplicate audit](../references/pyq-practice-audit.json)
- [Historical mark-evidence ledger](../public/pyq/marks-audit.json)

## Official sources

- CMI Computer Science [papers and solutions](https://www.cmi.ac.in/admissions/syllabus.php).
- ISRO Scientist/Engineer CS [series A booklet](https://www.isro.gov.in/media_isro/pdf/recruitmentNotice/2025_May/CS_2023_merge.pdf), [revised final key](https://www.isro.gov.in/media_isro/pdf/recruitmentNotice/2024_March/ComputerScience.pdf) and [recruitment marking rules](https://www.isro.gov.in/media_isro/pdf/recruitmentNotice/2023_May/Advt_EMC_2023WebsiteBilingual_V1.pdf).
- GATE 2006 CSE [scanned reprint](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203119/GATE2006.pdf) and [companion reprint](https://www.gateexam.info/docs/papers/CS/CS-2006.pdf).
- GATE 2005 cross-branch paper reprints from [CE](https://gateforum.com/wp-content/uploads/2013/01/GATE-CE-2005.pdf), [EC](https://gateforum.com/wp-content/uploads/2013/01/EC-2005.pdf), [EE](https://gateforum.com/wp-content/uploads/2013/01/EE-2005.pdf), [IN](https://s3.amazonaws.com/media.careerlauncher.com/acads_download_section/gate/GATE%20IN%202005%20Actual%20Paper.pdf), and [ME](https://freeexampapers.com/exam-papers/GATE-Mechanical-Engineering/ME2005.pdf). [IIT Delhi-hosted CSE solutions for the Q48 duplicate](https://www.cse.iitd.ac.in/~mittal/gate/gate_math_2005.html).
- GATE 2006 cross-branch papers from the [CE scan](https://gateforum.com/wp-content/uploads/2013/01/CE-2006.pdf), [EC scan](https://www.gateexam.info/docs/papers/EC/EC-2006.pdf), [EE scan](https://gateforum.com/wp-content/uploads/2013/01/EE-2006.pdf), [IN reprint](https://s3.amazonaws.com/media.careerlauncher.com/acads_download_section/gate/GATE%20IN%202006%20Actual%20Paper.pdf), and [ME reprint](https://gateforum.com/wp-content/uploads/2013/01/ME-2006.pdf).
- GATE 2007 cross-branch booklets from the [CE mirror](https://iaeacademy.in/files/papers/gate-2007-ce-question-paper.pdf), [EC mirror](https://iaeacademy.in/files/papers/gate-2007-ec-question-paper.pdf), [EE mirror](https://iaeacademy.in/files/papers/gate-2007-ee-question-paper.pdf), [IN mirror](https://iaeacademy.in/files/papers/gate-2007-in-question-paper.pdf), [ME mirror](https://www.gateexam.info/docs/papers/ME/ME-2007.pdf), and [PI mirror](https://drive.google.com/file/d/1L_dAqEwUIxgYwszJlHF7lks45mkyHR37/view?usp=drivesdk).
- GATE 2008 cross-branch booklets from the [CE mirror](https://iaeacademy.in/files/papers/gate-2008-ce-question-paper.pdf), [EC mirror](https://iaeacademy.in/files/papers/gate-2008-ec-question-paper.pdf), [IIT Kharagpur archive, EE](https://web.archive.org/web/20230405041818id_/https://gate.iitkgp.ac.in/documents/gatepapers/2008/ee_2008.pdf), [IN mirror](https://iaeacademy.in/files/papers/gate-2008-in-question-paper.pdf), and [ME mirror](https://www.gateexam.info/docs/papers/ME/ME-2008.pdf).
- GATE 2009 cross-branch booklets from the [CE mirror](https://iaeacademy.in/files/papers/gate-2009-ce-question-paper.pdf), [EC mirror](https://iaeacademy.in/files/papers/gate-2009-ec-question-paper.pdf), [IIT Kharagpur archive, EE](https://web.archive.org/web/20230405035655id_/https://gate.iitkgp.ac.in/documents/gatepapers/2009/ee_2009.pdf), [IN mirror](https://iaeacademy.in/files/papers/gate-2009-in-question-paper.pdf), and [ME mirror](https://www.gateexam.info/docs/papers/ME/ME-2009.pdf).
- GATE 2010 cross-branch booklets from the [IIT Madras archive, CE](https://web.archive.org/web/20110124032628id_/http://gate.iitm.ac.in:80/gateqps/2010/ce.pdf), [IIT Madras archive, EC](https://web.archive.org/web/20110303194733id_/http://gate.iitm.ac.in:80/gateqps/2010/ec.pdf), [IIT Kharagpur archive, EE](https://web.archive.org/web/20230405035655id_/https://gate.iitkgp.ac.in/documents/gatepapers/2010/ee_2010.pdf), [IIT Kharagpur archive, ME](https://web.archive.org/web/20230405035655id_/https://gate.iitkgp.ac.in/documents/gatepapers/2010/me_2010.pdf), and [IN booklet mirror](https://iaeacademy.in/files/papers/gate-2010-in-question-paper.pdf).
- [GATE 2007 CSE original booklet](https://web.archive.org/web/20230405012902id_/https://gate.iitkgp.ac.in/documents/gatepapers/2007/cs_2007.pdf).
- [RFC 1878 subnet tables, including the historical subnet count](https://www.rfc-editor.org/rfc/rfc1878.html).
- GATE 1998 CSE [numbered question reprint](https://www.gateexam.info/docs/papers/CS/CS-1998.pdf), [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203837/GATE1998.pdf) and [query transformation reprint](https://static.zollege.in/public/image/f4b8e328ccb83e5b21389a81ccbce0f0.pdf#page=9).
- GATE 1998 cross-branch [CE](https://www.gateexam.info/docs/papers/CE/CE-1998.pdf), [EC](https://www.gateexam.info/docs/papers/EC/EC-1998.pdf), [EE](https://www.gateexam.info/docs/papers/EE/EE-1998.pdf) and [ME](https://www.gateexam.info/docs/papers/ME/ME-1998.pdf) reprints. The [companion EC reprint](https://gateforum.com/wp-content/uploads/2013/01/EC-1998.pdf) provides the logic expressions and Karnaugh map.
- GATE 1999 CSE [numbered question reprint](https://www.gateexam.info/docs/papers/CS/CS-1999.pdf) and [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203805/GATE1999.pdf).
- GATE 1999 cross-branch [CE](https://www.gateexam.info/docs/papers/CE/CE-1999.pdf), [EC](https://www.gateexam.info/docs/papers/EC/EC-1999.pdf), [EE](https://www.gateexam.info/docs/papers/EE/EE-1999.pdf) and [ME](https://www.gateexam.info/docs/papers/ME/ME-1999.pdf) reprints. Companion scans provide the [EC gates and counters](https://gateforum.com/wp-content/uploads/2013/01/EC-1999.pdf) and the [EE complement bars](https://s3.amazonaws.com/media.careerlauncher.com/acads_download_section/gate/GATE%20EE%201999%20Actual%20Paper.pdf#page=7).
- GATE 2000 CSE [question reprint](https://www.gateexam.info/docs/papers/CS/CS-2000.pdf), [cover instructions](https://gate0000.wordpress.com/wp-content/uploads/2012/03/cs2000.pdf) and [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203732/GATE2000_compressed-1.pdf).
- GATE 2000 cross-branch [CE](https://www.gateexam.info/docs/papers/CE/CE-2000.pdf), [EC](https://www.gateexam.info/docs/papers/EC/EC-2000.pdf), [EE](https://www.gateexam.info/docs/papers/EE/EE-2000.pdf), [IN](https://s3.amazonaws.com/media.careerlauncher.com/acads_download_section/gate/GATE%20IN%202000%20Actual%20Paper.pdf) and [ME](https://www.gateexam.info/docs/papers/ME/ME-2000.pdf) reprints. Companion circuit diagrams are in the [GateForum EC reprint](https://gateforum.com/wp-content/uploads/2013/01/EC-2000.pdf#page=6) and [Zollege copy](https://static.zollege.in/public/image/16ed1a260e71742ff6c402c9772ef925.pdf#page=7).
- GATE 2001 CSE [question reprint](https://www.gateexam.info/docs/papers/CS/CS-2001.pdf), [cover instructions](https://gate0000.wordpress.com/wp-content/uploads/2012/03/cs2001.pdf) and [timing diagram scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203551/GATE2001.pdf).
- GATE 2001 cross-branch [CE integral](https://www.gateexam.info/docs/papers/CE/CE-2001.pdf#page=1), [EC reprint](https://www.gateexam.info/docs/papers/EC/EC-2001.pdf), [EC trigger diagram](https://gateforum.com/wp-content/uploads/2013/01/EC-2001.pdf#page=9), [EE reprint](https://www.gateexam.info/docs/papers/EE/EE-2001.pdf), [EE MUX diagram](https://s3.amazonaws.com/media.careerlauncher.com/acads_download_section/gate/GATE%20EE%202001%20Actual%20Paper.pdf#page=5) and [IN reprint](https://s3.amazonaws.com/media.careerlauncher.com/acads_download_section/gate/GATE%20IN%202001%20Actual%20Paper.pdf).
- GATE 2002 CSE [question reprint](https://www.gateexam.info/docs/papers/CS/CS-2002.pdf), [cover instructions](https://gate0000.wordpress.com/wp-content/uploads/2012/03/cs2002.pdf) and [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203519/GATE2002.pdf).
- GATE 2002 cross-branch [CE](https://www.gateexam.info/docs/papers/CE/CE-2002.pdf), [EC](https://www.gateexam.info/docs/papers/EC/EC-2002.pdf), [EE](https://www.gateexam.info/docs/papers/EE/EE-2002.pdf) and [ME](https://www.gateexam.info/docs/papers/ME/ME-2002.pdf) reprints.
- GATE 2003 CSE [question reprint](https://www.gateexam.info/docs/papers/CS/CS-2003.pdf), [cover instructions](https://gate0000.wordpress.com/wp-content/uploads/2012/03/cs2003.pdf) and [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203452/GATE2003.pdf).
- GATE 2003 cross-branch [CE](https://www.gateexam.info/docs/papers/CE/CE-2003.pdf), [EC](https://www.gateexam.info/docs/papers/EC/EC-2003.pdf) and [EE](https://www.gateexam.info/docs/papers/EE/EE-2003.pdf) reprints, plus the [EC companion reprint](https://s3.amazonaws.com/media.careerlauncher.com/acads_download_section/gate/GATE%20ECE%202003%20Actual%20Paper.pdf).
- GATE 2004 CSE [GateForum reprint](https://gate0000.wordpress.com/wp-content/uploads/2012/03/cs2004.pdf) and [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203330/GATE2004.pdf).
- GATE 2004 cross-branch [CE](https://www.gateexam.info/docs/papers/CE/CE-2004.pdf), [EC](https://www.gateexam.info/docs/papers/EC/EC-2004.pdf), [EE](https://www.gateexam.info/docs/papers/EE/EE-2004.pdf) and [ME](https://www.gateexam.info/docs/papers/ME/ME-2004.pdf) reprints.
- GATE 2005 CSE [GateForum reprint and scoring instructions](https://gate0000.wordpress.com/wp-content/uploads/2012/03/cs2005.pdf).
- GATE 2004 IT [GateForum reprint and scoring instructions](https://gate0000.wordpress.com/wp-content/uploads/2012/03/it2004.pdf) and [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203421/GATE2004IT.pdf).
- GATE 2005 IT [GateForum reprint and scoring instructions](https://gate0000.wordpress.com/wp-content/uploads/2012/03/it2005.pdf) and [companion scan](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203257/GATE2005IT.pdf).
- [GATE 2006 IT scanned reprint](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203144/GATE2006IT.pdf).
- [GATE 2007 IT scanned reprint](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005203023/GATE2007IT.pdf).
- [GATE 2008 IT original booklet scan](https://gate0000.wordpress.com/wp-content/uploads/2013/06/it2008.pdf).
- [GATE 2008 CSE original booklet](https://web.archive.org/web/20230405041818id_/https://gate.iitkgp.ac.in/documents/gatepapers/2008/cs_2008.pdf).
- [GATE 2009 CSE original booklet](https://web.archive.org/web/20230405035655id_/https://gate.iitkgp.ac.in/documents/gatepapers/2009/cs_2009.pdf).
- [GATE 2010 CSE original booklet](https://gate.iitk.ac.in/GATE2023/doc/papers/2010/cs_2010.pdf).
- Cross-branch GATE [2011 EC examiner key](https://web.archive.org/web/20121119035411id_/http://gate.iitm.ac.in:80/gate2011/pdffiles/keyec.pdf).
- Cross-branch GATE [2012 EE booklet and key](https://gate.iitk.ac.in/GATE2023/doc/papers/2012/ee_2012.pdf) and [2013 ME key](https://web.archive.org/web/20180329031957id_/http://gate.iitk.ac.in:80/GATE2015/docs/KEYS2013/ME.pdf).
- Cross-branch GATE [2015 EC annotated master](https://web.archive.org/web/20150411235416id_/http://gate.iitk.ac.in:80/GATE2015/AnsKey2015/EC_S02.pdf), [2016–2017 examiner paper and key mirrors](https://www.wisdommaterials.com/Gate.html), and [2018 EC key](https://web.archive.org/web/20190915095621id_/http://gate.iitk.ac.in/OldQP/2018Key_EC.pdf).
- Cross-branch GATE [2014 papers and keys and the 2020 EC paper and key](https://gate2024.iisc.ac.in/download/), [2021–2024 archive](https://gate2026.iitg.ac.in/download.html), [2025 masters and final keys](https://gate2025.iitr.ac.in/question-papers.html) and [2026 masters and keys](https://gate2026.iitg.ac.in/QPs-answer-keys.html).
- TIFR [past question papers](https://www.tifr.res.in/academics/past_question_papers.php) and [GS2024 Computer Science instructions](https://www.tifr.res.in/academics/docs/CS_LIDS_syllabus_exam_instructions.pdf). See [GS2017 instructions](https://www.tifr.res.in/academics/docs/past_QP/GS2017_QP_CSS.pdf#page=1) and [GS2027 instructions](https://tifrweb.tifr.res.in/academics/docs/CS_LIDS_syllabus_2027.pdf) for the same scoring scheme.
- [IIIT Hyderabad 2018 illustrative PGEE sample](https://files.freshersnow.com/wp-content/uploads/2022/03/IIITH-PGEE-CSE-Sample-Question-Paper.pdf) and [IIT Guwahati response on GATE 2010 availability](https://www.iitg.ac.in/rti/updatingPages/ReplyFiles2019-20/RTIApplication2019-20%282%29/RTIApplication2019-20%283%29/RTIApplication2019-20%284%29/Amit50166/ReplyR50166.pdf).
- IT and cross-branch source discovery used the [IIT Madras bulk question-paper archive for 2007–2026](https://gate2027.iitm.ac.in/download). The 2011 IN citations include the [original booklet](https://web.archive.org/web/20111216040919id_/http://gate.iitm.ac.in:80/gateqps/2011/in.pdf) and the [ACE coaching key](https://web.archive.org/web/20110304151504id_/http://www.aceenggacademy.com:80/main/images/gate11/gate2011/key_in_pdf.pdf).
- Historical source inventories for [GATE CSE](https://gatecse.in/previous-year-gate-papers-and-official-keys/) and [standalone GATE IT](https://gatecse.in/previous-year-information-technology-gate-papers-with-solution/).

- UGC NET June 2012 CS Paper II [booklet](https://ugcnetonline.in/question_papers/June2012_paper-II/J-87-12%20%28Comp%20Sci%29.pdf), [post-grievance answer key](https://ugcnetonline.in/updated_keys/J2012_updatekeys/SC087_II.pdf) and [scoring notice](https://ugcnetonline.in/notifications/Notification_JUNE2012.pdf). [RFC 1071](https://www.rfc-editor.org/rfc/rfc1071).

- GATE DA 2024 [paper](https://gate2024.iisc.ac.in/wp-content/uploads/2024/DA24S1.pdf) and [final key](https://gate2024.iisc.ac.in/wp-content/uploads/2024/DAFinalAnswerKey.pdf).
- GATE DA 2025 [paper](https://gate2025.iitr.ac.in/doc/2025/2025_QP/DA.pdf) and [key](https://gate2025.iitr.ac.in/doc/2025/2025_Key/DA_Keys.pdf).
- GATE DA 2026 [paper](https://gate2026.iitg.ac.in/doc/download/2026/QPs/DA.pdf) and [key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/DA_Keys.pdf).
- [GATE CSE 2010 original booklet](https://web.archive.org/web/20220818072321id_/https://gate.iitk.ac.in/doc/papers/2010/cs_2010.pdf).

- GATE CSE 2011 [booklet A, IIT Kharagpur archive](https://web.archive.org/web/20220204093545id_/https%3A/gate.iitkgp.ac.in/documents/gatepapers/2011/cs_2011.pdf) and [official answer key, mirrored PDF](https://media.geeksforgeeks.org/wp-content/cdn-uploads/20211005210140/Key2011.pdf).
- GATE CSE 2012 [booklet A](https://web.archive.org/web/20220810084103id_/https://gate.iitk.ac.in/doc/papers/2012/cs_2012.pdf) and [official answer key](https://web.archive.org/web/20120417070549id_/http://gate.iitk.ac.in:80/gate2012/keys/keycs.pdf). For Q15, Rebuild scores against the published key and shows the SQL discrepancy after submission. [PostgreSQL SELECT documentation](https://www.postgresql.org/docs/15/sql-select.html).
- GATE CSE 2013 [booklet A](https://web.archive.org/web/20220818084551id_/https://gate.iitk.ac.in/doc/papers/2013/cs_2013.pdf) and [official answer key](https://web.archive.org/web/20141021113945id_/http://gate.iitk.ac.in:80/GATE2015/docs/KEYS2013/CS.pdf).

- [IISc GATE 2014 CSE papers and key tables](https://gate2024.iisc.ac.in/wp-content/uploads/2014/cs_2014.pdf).
- [IIT Kanpur GATE 2015 CSE annotated master, Set 2](https://web.archive.org/web/20150411235410id_/http://gate.iitk.ac.in:80/GATE2015/AnsKey2015/CS_S06.pdf).
- [IISc GATE 2016 CSE final key, Set 1](https://web.archive.org/web/20170809201103id_/http://www.gate.iisc.ac.in:80/GATE2016_ans_keys_final/CS-1_AnsKey.pdf).
- [IIT Guwahati GATE 2017 CSE paper, Set 1](https://web.archive.org/web/20170712112248id_/http://www.gate.iitg.ac.in:80/2017questions/CS1.pdf).

- GATE 2018 CS [question paper](https://web.archive.org/web/20190915101259id_/http://gate.iitk.ac.in/OldQP/2018QP_CS.pdf) and [answer key](https://web.archive.org/web/20190915103016id_/http://gate.iitk.ac.in/OldQP/2018Key_CS.pdf), captured from the IIT Kanpur GATE archive.
- [GATE 2019 CS paper and answer table, pages 17–19](https://gate2026.iitg.ac.in/doc/download/2019/cs_2019.pdf)
- [GATE 2020 CS key](https://gate2024.iisc.ac.in/wp-content/uploads/2020/cs_2020.pdf)
- [GATE 2021 CS1 key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2021/cs_merged_2021.pdf)
- [GATE 2021 CS2 key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2021/cs_merged_2021.pdf)
- [GATE 2022 CS key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2022/cs_2022.pdf)
- [GATE 2023 CS key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2023/CS_ANS_GATE2023.pdf)
- [GATE 2024 CS1 key](https://gate2024.iisc.ac.in/wp-content/uploads/2024/CS1FinalAnswerKey.pdf)
- [GATE 2024 CS2 key](https://gate2024.iisc.ac.in/wp-content/uploads/2024/CS2FinalAnswerKey.pdf)
- [GATE 2025 CS1 key](https://gate2025.iitr.ac.in/doc/2025/2025_Key/CS1_Keys.pdf)
- [GATE 2025 CS2 key](https://gate2025.iitr.ac.in/doc/2025/2025_Key/CS2_Keys.pdf)
- [GATE 2026 CS1 key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS1_Keys.pdf)
- [GATE 2026 CS2 key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS2_Keys.pdf)

Source downloads stay in ignored local scratch storage; only their provenance and extracted key evidence are committed. Learner records, private databases and saved answers are not included.

## Validation and local installation

- The browser tests use a disposable local SQLite API. They cover alternate MCQ answers and MSQ sets, disjoint NAT ranges, inclusive decimal boundaries, official bonus questions, original booklet order, linked grading and UGC NET’s zero deduction for a wrong answer.
- The image audit can reproduce the reviewed images from the recorded source rectangles.

Start a new practice set to use the corrected bank. Old sessions and receipts retain their recorded bank version and historical evidence. This audit does not certify every older or supplemental key, mark, worked explanation, or original-paper transcription.
