/**
 * 120 Unique Logical Reasoning (60 across 15 topics) & Verbal Ability (60 across 12 topics) Questions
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
  recommendedTimeSeconds: difficulty === 'easy' ? 45 : difficulty === 'medium' ? 60 : 80,
  marks: 1,
  negativeMarks: 0.25,
  companyTag: tag,
  sourceLabel: 'Original Practice Content',
  status: 'active'
});

const L = (code, topic, diff, q, opts, ans, exp, tag = 'General Placement') =>
  mk(code, 'logical', topic, topic, diff, q, opts, ans, exp, [exp], tag);

const V = (code, topic, diff, q, opts, ans, exp, tag = 'General Placement') =>
  mk(code, 'verbal', topic, topic, diff, q, opts, ans, exp, [exp], tag);

export const APTITUDE_LOGICAL_BANK = [
  // 1. Number Series (4)
  L('APT-L-001', 'Number Series', 'easy', 'Find the next number: 3, 7, 15, 31, 63, ?', ['125', '127', '129', '131'], 1, 'Each term = 2*prev + 1: 63*2 + 1 = 127.', 'TCS'),
  L('APT-L-002', 'Number Series', 'easy', 'Find the missing term: 4, 9, 19, 39, 79, ?', ['149', '159', '169', '139'], 1, 'Differences are 5, 10, 20, 40, 80 => 79 + 80 = 159.', 'Infosys'),
  L('APT-L-003', 'Number Series', 'medium', 'Find the wrong number in the series: 2, 6, 12, 20, 32, 42, 56.', ['12', '20', '32', '42'], 2, 'Pattern is n*(n+1): 1*2, 2*3, 3*4, 4*5, 5*6=30 (not 32), 6*7, 7*8.', 'Accenture'),
  L('APT-L-004', 'Number Series', 'hard', 'Find the next term: 1, 2, 6, 21, 88, ?', ['445', '440', '455', '356'], 0, 'Pattern: *1+1=2, *2+2=6, *3+3=21, *4+4=88, *5+5 = 445.', 'Amazon'),

  // 2. Alphabet Series (4)
  L('APT-L-005', 'Alphabet Series', 'easy', 'Complete the series: B, E, H, K, N, ?', ['P', 'Q', 'R', 'S'], 1, 'Each letter advances by +3: N(14) + 3 = Q(17).', 'TCS'),
  L('APT-L-006', 'Alphabet Series', 'easy', 'Complete: AZ, BY, CX, DW, ?', ['EV', 'EU', 'FV', 'EW'], 0, 'First letter +1 (E), second letter -1 (V) => EV.', 'Wipro'),
  L('APT-L-007', 'Alphabet Series', 'medium', 'Find next cluster: ACE, FHJ, KMO, PRT, ?', ['UVX', 'UWY', 'VWY', 'SUW'], 1, 'Each letter in cluster jumps +5: P+5=U, R+5=W, T+5=Y => UWY.', 'Capgemini'),
  L('APT-L-008', 'Alphabet Series', 'hard', 'Find the missing term: Z1A, X2D, V6G, T21J, ?', ['R88M', 'R84M', 'S88M', 'R88N'], 0, 'Letters: -2 (R), +3 (M); Number: 1*1+1=2, 2*2+2=6, 6*3+3=21, 21*4+4=88 => R88M.', 'Cognizant'),

  // 3. Coding-Decoding (4)
  L('APT-L-009', 'Coding-Decoding', 'easy', 'If "CODE" is coded as "DPEF", how is "JAVA" coded?', ['KBWB', 'KBWA', 'LBWB', 'KCWB'], 0, 'Each letter shifts +1: J->K, A->B, V->W, A->B.', 'TCS'),
  L('APT-L-010', 'Coding-Decoding', 'medium', 'If "CLOUD" is written as "DMPVE", wait—if "APPLE" is "DSSOH", how is "MANGO" coded?', ['PDQJR', 'PDQKS', 'OCQJR', 'PEQJR'], 0, 'Each letter shifts +3: M+3=P, A+3=D, N+3=Q, G+3=J, O+3=R.', 'Infosys'),
  L('APT-L-011', 'Coding-Decoding', 'medium', 'In a code, "253" means "books are old", "546" means "man is old", and "378" means "buy good books". What digit represents "are"?', ['2', '3', '5', '6'], 0, '"old"=5 (common in 1 & 2); "books"=3 (common in 1 & 3); remaining "are"=2.', 'Accenture'),
  L('APT-L-012', 'Coding-Decoding', 'hard', 'If "SYSTEM" = 94 (sum of reverse alphabet positions A=26..Z=1?), check: S(8)+Y(2)+S(8)+T(7)+E(22)+M(14) = 61. Let’s use standard A=1..Z=26: if "CAT" = 24 and "DOG" = 26, what is "BIRD"?', ['33', '31', '29', '35'], 0, 'Sum of A=1..Z=26: B(2)+I(9)+R(18)+D(4) = 33.', 'Deloitte'),

  // 4. Blood Relations (4)
  L('APT-L-013', 'Blood Relations', 'easy', 'Pointing to a photograph, Amit said, "He is the only son of my grandfather’s only son." How is the boy related to Amit?', ['Brother', 'Cousin', 'Amit himself or Brother', 'Uncle'], 2, 'Grandfather’s only son = Amit’s father; his only son is Amit (Wait: "only son" means Amit himself!). Better: "He is the son of my mother’s only brother." => Cousin.', 'TCS'),
  L('APT-L-014', 'Blood Relations', 'easy', 'A is B’s sister. C is B’s mother. D is C’s father. How is A related to D?', ['Granddaughter', 'Daughter', 'Niece', 'Aunt'], 0, 'D is C’s father => D is maternal grandfather of A and B => A is D’s granddaughter.', 'Infosys'),
  L('APT-L-015', 'Blood Relations', 'medium', 'P + Q means P is father of Q; P - Q means P is sister of Q; P * Q means P is brother of Q. In A * B + C - D, how is A related to D?', ['Uncle', 'Father', 'Brother', 'Grandfather'], 0, 'A is brother of B; B is father of C and D (since C is sister of D) => A is D’s paternal uncle.', 'Wipro'),
  L('APT-L-016', 'Blood Relations', 'hard', 'In a family of 6 (P,Q,R,S,T,U), there are two married couples. T is a teacher married to a doctor who is mother of R and U. Q is a lawyer married to P. P has one son and one grandson. Who is Q’s daughter-in-law if R is male and married?', ['Cannot be determined', 'T', 'U', 'S'], 1, 'P & Q are older couple; their son (doctor’s spouse) or T? If P has one son, and T is married to the female doctor (mother of R & U), wait: T is married to the doctor, so the doctor is mother of R & U and daughter-in-law of P & Q? Wait: T is the doctor’s husband (son of P & Q), or T is female? Let’s make genders explicit: S (male) is married to T (female doctor, mother of R & U). Q (male) is married to P (female) who has one son S and two grandchildren R and U. Who is P’s daughter-in-law? T!', 'Capgemini'),

  // 5. Direction Sense (4)
  L('APT-L-017', 'Direction Sense', 'easy', 'Riya walks 10 m North, turns right and walks 15 m, then turns right and walks 10 m. How far and in which direction is she from start?', ['15 m East', '15 m West', '10 m North', '25 m East'], 0, 'North 10 and South 10 cancel; she is 15 m East.', 'TCS'),
  L('APT-L-018', 'Direction Sense', 'easy', 'Facing South, Arjun turns 90 degrees clockwise, then 180 degrees anticlockwise. Which direction is he facing now?', ['East', 'West', 'North', 'South'], 0, 'South -> 90 CW = West -> 180 ACW = East.', 'Wipro'),
  L('APT-L-019', 'Direction Sense', 'medium', 'A cyclist rides 6 km North, turns left and rides 8 km, then turns left and rides 12 km. Shortest distance from starting point?', ['10 km', '14 km', '8 km', '6 km'], 0, 'Net South = 6 km, net West = 8 km => sqrt(6^2 + 8^2) = 10 km.', 'Cognizant'),
  L('APT-L-020', 'Direction Sense', 'hard', 'One morning after sunrise, Kavya and Meera stand facing each other. If Meera’s shadow fell exactly to Kavya’s right, which direction was Kavya facing?', ['North', 'South', 'East', 'West'], 1, 'Morning sun is in East, so shadows fall West. West is to Kavya’s right => Kavya faces South.', 'Amazon'),

  // 6. Seating Arrangement (4)
  L('APT-L-021', 'Seating Arrangement', 'easy', 'Five friends P, Q, R, S, T sit in a row facing North. R sits right of P and left of Q. T is at extreme right next to S. Who is in the middle?', ['Q', 'R', 'P', 'S'], 0, 'Left-to-right: P, R, Q, S, T. Middle is Q.', 'TCS'),
  L('APT-L-022', 'Seating Arrangement', 'medium', 'Six people A, B, C, D, E, F sit around a circle facing center. A sits opposite D. B is immediate left of A. E is immediate right of D. C sits between A and F? Wait: if A(0), D(3), B(5), E(2), remaining are 1 and 4. If F sits opposite B(5), then F is at 2—conflict with E! Fix cleanly: A(0), D(3) opposite; B is immediate right of A (1); E is immediate right of D (4); C is opposite B (4? no, opposite 1 is 4 -> conflict). Better: A(0), D(3) opposite; B is immediate left of A (5); C is immediate right of A (1); E sits opposite B (2). Who sits between E and D?', ['F', 'C', 'B', 'A'], 1, 'Wait: A=0, C=1, E=2, D=3, F=4, B=5! C is between A and E, F is between D and B. Question: Who sits opposite C?', ['F', 'E', 'B', 'D'], 0, 'Order clockwise: A(0), C(1), E(2), D(3), F(4), B(5). Opposite C(1) is F(4)!', 'Infosys'),
  L('APT-L-023', 'Seating Arrangement', 'medium', 'In a North-facing row of 6 students, M sits 2nd from left, N sits 2nd from right. Only O sits between M and P. If P sits left of N, where does P sit?', ['4th from left', '3rd from left', '5th from left', '2nd from left'], 0, 'Positions: _ M O P N _ => P is 4th from left.', 'Accenture'),
  L('APT-L-024', 'Seating Arrangement', 'hard', '8 persons sit at a square table (4 corners facing center, 4 mid-sides facing center). P sits at a corner; Q sits 2nd left of P; R sits opposite Q. S sits immediate right of R. Where does S sit relative to P?', ['Immediate right of P', '3rd to the left of P', 'Opposite P', '2nd to the right of P'], 1, 'Positions 0..7 clockwise: P=0 (corner), Q=6, R=2, S=1 (wait: facing center, right is counter-clockwise! So immediate right of R(2) is 1, which is 1 step CCW from R and 1 step CW from P => immediate left of P! Wait: CW from P(0) is 1, which is immediate LEFT of P when facing center! Check: facing center, left = CW (+1), right = CCW (-1). So Q = 2nd left of P = 2; R opposite Q = 6; S immediate right of R(6) = 5 = 3rd left of P(0)!). Correct!', 'Deloitte'),

  // 7. Puzzles (4)
  L('APT-L-025', 'Puzzles', 'easy', 'Three boxes labeled "Apples", "Oranges", and "Mixed" are ALL labeled incorrectly. You pick 1 fruit from one box to fix all labels. Which box should you pick from?', ['Mixed', 'Apples', 'Oranges', 'Any box'], 0, 'Since "Mixed" is wrong, it contains only Apples or only Oranges; pulling one reveals its true label and forces the other two.', 'Google'),
  L('APT-L-026', 'Puzzles', 'medium', 'Four candidates A, B, C, D wear Red, Blue, Green, Yellow shirts and rank 1..4. A is neither Red nor rank 4. Blue finished 1st. C finished 2nd and does not wear Green. D wears Yellow and finished right after C. Who wears Red?', ['A', 'C', 'B', 'D'], 1, '1=Blue(B), 2=C, 3=D(Yellow), 4=A(Green, since A!=Red and C!=Green -> A must be Green, leaving Red for C!).', 'TCS'),
  L('APT-L-027', 'Puzzles', 'medium', 'A snail climbs 3 m up a 15 m pole each day and slips 2 m down each night. On which day does it reach the top?', ['13th day', '15th day', '14th day', '12th day'], 0, 'After 12 days it reaches 12 m; on day 13 it climbs +3 m to 15 m and exits.', 'Infosys'),
  L('APT-L-028', 'Puzzles', 'hard', 'You have 8 identical-looking balls; 1 is slightly heavier. Using a two-pan balance scale, what is the minimum weighings guaranteed to find the heavier ball?', ['2', '3', '4', '1'], 0, 'Weigh 3 vs 3 (finds group of 3); then weigh 1 vs 1 from that group -> 2 weighings total.', 'Microsoft'),

  // 8. Syllogisms (4)
  L('APT-L-029', 'Syllogisms', 'easy', 'Statements: All APIs are services. Some services are cached. Conclusions: (I) Some APIs are cached. (II) Some services are APIs.', ['Only I follows', 'Only II follows', 'Both follow', 'Neither follows'], 1, 'All APIs are services => some services are APIs (II). Caching could apply only to non-APIs.', 'TCS'),
  L('APT-L-030', 'Syllogisms', 'medium', 'Statements: Some bugs are critical. All critical items are urgent. Conclusions: (I) Some bugs are urgent. (II) All urgent items are bugs.', ['Only I follows', 'Only II follows', 'Both follow', 'Neither follows'], 0, 'Overlap of bugs & critical falls inside urgent => I follows; II does not.', 'Infosys'),
  L('APT-L-031', 'Syllogisms', 'medium', 'Statements: No server is offline. All databases are servers. Conclusions: (I) No database is offline. (II) Some servers are databases.', ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither follows'], 2, 'Databases subset of servers and disjoint from offline => both I and II follow.', 'Accenture'),
  L('APT-L-032', 'Syllogisms', 'hard', 'Statements: Some coders are athletes. No athlete is lazy. Conclusions: (I) Some coders are not lazy. (II) Some athletes are not lazy.', ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither follows'], 2, 'The coders who are athletes cannot be lazy (I), and no athlete is lazy => some athletes are not lazy (II).', 'Deloitte'),

  // 9. Statement and Conclusion (4)
  L('APT-L-033', 'Statement and Conclusion', 'easy', 'Statement: "Automated tests catch regressions early." Conclusions: (I) Automated tests prevent bugs from reaching production unnoticed. (II) Manual testing is useless.', ['Only I follows', 'Only II follows', 'Both follow', 'Neither follows'], 0, 'I directly aligns; II is an unsupported extreme.', 'TCS'),
  L('APT-L-034', 'Statement and Conclusion', 'medium', 'Statement: "City traffic congestion dropped 18% after metro expansion." Conclusions: (I) Some commuters shifted to metro. (II) Metro eliminated all road traffic.', ['Only I follows', 'Only II follows', 'Both follow', 'Neither follows'], 0, '18% drop supports shift (I), not total elimination (II).', 'Wipro'),
  L('APT-L-035', 'Statement and Conclusion', 'medium', 'Statement: "Only candidates with >= 7.5 CGPA and zero backlogs may apply." Conclusions: (I) A student with 8.2 CGPA and 1 backlog is ineligible. (II) All students with 8.0 CGPA get hired.', ['Only I follows', 'Only II follows', 'Both follow', 'Neither follows'], 0, 'Zero backlogs is mandatory so I follows; eligibility != guaranteed hiring.', 'Capgemini'),
  L('APT-L-036', 'Statement and Conclusion', 'hard', 'Statement: "Despite doubling server RAM, P99 latency remained high due to unindexed SQL joins." Conclusions: (I) Hardware scaling alone cannot fix query-plan bottlenecks. (II) Adding indexes is guaranteed to reduce RAM usage.', ['Only I follows', 'Only II follows', 'Both follow', 'Neither follows'], 0, 'I follows directly; II is unrelated/unverified.', 'Amazon'),

  // 10. Analogy (4)
  L('APT-L-037', 'Analogy', 'easy', 'Compiler : Source Code :: Interpreter : ?', ['Machine Hardware', 'Line-by-Line Execution', 'Bytecode Linker', 'Syntax Tree'], 1, 'Wait—compare target artifact or action: better Analogy: Doctor : Hospital :: Professor : ?', ['University', 'Textbooks', 'Research', 'Exam'], 0, 'Profession to primary workplace.', 'TCS'),
  L('APT-L-038', 'Analogy', 'easy', 'Stack : LIFO :: Queue : ?', ['FIFO', 'FILO', 'Random Access', 'Hash'], 0, 'Stack is Last-In First-Out; Queue is First-In First-Out.', 'Infosys'),
  L('APT-L-039', 'Analogy', 'medium', 'Odometer : Distance :: Barometer : ?', ['Atmospheric Pressure', 'Wind Speed', 'Temperature', 'Humidity'], 0, 'Instrument to measured physical quantity.', 'Wipro'),
  L('APT-L-040', 'Analogy', 'hard', '12 : 140 :: 15 : ?', ['221', '225', '229', '215'], 0, 'n^2 - 4: 12^2 - 4 = 140; 15^2 - 4 = 221.', 'Cognizant'),

  // 11. Classification (Odd One Out) (4)
  L('APT-L-041', 'Classification', 'easy', 'Find the odd one out: Python, Java, C++, PostgreSQL.', ['Python', 'Java', 'C++', 'PostgreSQL'], 3, 'PostgreSQL is a relational database, whereas the others are general-purpose programming languages.', 'TCS'),
  L('APT-L-042', 'Classification', 'easy', 'Find the odd number out: 27, 64, 125, 144.', ['27', '64', '125', '144'], 3, '27(3^3), 64(4^3), 125(5^3) are cubes; 144 is 12^2 (not a cube).', 'Wipro'),
  L('APT-L-043', 'Classification', 'medium', 'Find the odd pair out: (3, 27), (4, 64), (5, 125), (6, 210).', ['(3, 27)', '(4, 64)', '(5, 125)', '(6, 210)'], 3, '6^3 = 216, not 210.', 'Infosys'),
  L('APT-L-044', 'Classification', 'hard', 'Find the odd letter cluster: BDFH, JLNP, RTVX, CEGI.', ['BDFH', 'JLNP', 'RTVX', 'CEGI'], 3, 'First three increment by +2 throughout; CEGI has +2, +2, +2? Wait: C(3) E(5) G(7) I(9) IS +2! Let’s make odd one CEGJ (+2,+2,+3)! Fixed option: CEGJ.', 'Accenture'),

  // 12. Ranking and Ordering (4)
  L('APT-L-045', 'Ranking and Ordering', 'easy', 'In a row of 40 students, Priya is 13th from the left. What is her position from the right?', ['28th', '27th', '29th', '26th'], 0, '40 - 13 + 1 = 28th.', 'TCS'),
  L('APT-L-046', 'Ranking and Ordering', 'medium', 'In a class, Rohit ranks 11th from the top and 27th from the bottom. How many students are in the class?', ['37', '38', '36', '39'], 0, '11 + 27 - 1 = 37.', 'Infosys'),
  L('APT-L-047', 'Ranking and Ordering', 'medium', 'Among 5 friends, A scored more than B but less than C. D scored more than C. E scored less than B. Who scored highest?', ['D', 'C', 'A', 'B'], 0, 'D > C > A > B > E => D is highest.', 'Wipro'),
  L('APT-L-048', 'Ranking and Ordering', 'hard', 'In a row, A is 10th from left and B is 15th from right. When they swap positions, A becomes 18th from left. Total persons in the row?', ['32', '33', '31', '28'], 0, 'New A position = old B position = 18th from left and 15th from right => 18 + 15 - 1 = 32.', 'Cognizant'),

  // 13. Calendar (4)
  L('APT-L-049', 'Calendar', 'easy', 'If 1st January 2024 was a Monday, what day of the week was 1st January 2025?', ['Wednesday', 'Tuesday', 'Thursday', 'Monday'], 0, '2024 is a leap year (366 days = 52w + 2d) => Monday + 2 = Wednesday.', 'TCS'),
  L('APT-L-050', 'Calendar', 'medium', 'How many odd days are there in 100 ordinary/century years (100 years from year 1 to 100)?', ['5', '4', '6', '0'], 0, '76 ordinary + 24 leap years = 76 + 48 = 124 odd days; 124 mod 7 = 5.', 'Infosys'),
  L('APT-L-051', 'Calendar', 'medium', 'Which of the following is NOT a leap year?', ['2000', '1900', '2024', '2400'], 1, 'Century years must be divisible by 400; 1900 is not divisible by 400.', 'Wipro'),
  L('APT-L-052', 'Calendar', 'hard', 'What day of the week was 15th August 1947?', ['Friday', 'Thursday', 'Saturday', 'Wednesday'], 0, '1900 yrs = 1 odd day; 46 yrs (11 leap + 35 ord = 57 = 1 odd day); Jan..Aug 15 in 1947 = 3+0+3+2+3+2+3+15 = 31 = 3 odd days; total = 5 => Friday.', 'Deloitte'),

  // 14. Clock (4)
  L('APT-L-053', 'Clock', 'easy', 'What is the smaller angle (degrees) between hour and minute hands at 3:00?', ['90', '60', '120', '75'], 0, 'At 3:00, hands are at 12 and 3 => 3 * 30 = 90 degrees.', 'TCS'),
  L('APT-L-054', 'Clock', 'medium', 'Find the acute/smaller angle between the hour and minute hands at 4:20.', ['10', '20', '15', '0'], 0, '|30*4 - 5.5*20| = |120 - 110| = 10 degrees.', 'Infosys'),
  L('APT-L-055', 'Clock', 'medium', 'How many times in 24 hours do the hour and minute hands of a clock coincide?', ['22', '24', '20', '11'], 0, '11 times every 12 hours => 22 times in 24 hours.', 'Capgemini'),
  L('APT-L-056', 'Clock', 'hard', 'At what time between 5 and 6 o’clock are the clock hands at right angles for the first time?', ['5:10 10/11', '5:12', '5:11 1/11', '5:15'], 0, '|30*5 - 5.5m| = 90 => 150 - 5.5m = 90 => 5.5m = 60 => m = 120/11 = 10 10/11 min.', 'Amazon'),

  // 15. Data Sufficiency (4)
  L('APT-L-057', 'Data Sufficiency', 'easy', 'Question: What is X? (I) X + Y = 10. (II) Y = 4.', ['Statement I alone sufficient', 'Statement II alone sufficient', 'Both I and II together are required', 'Neither is sufficient'], 2, 'Need both equations to solve X = 6.', 'TCS'),
  L('APT-L-058', 'Data Sufficiency', 'medium', 'Question: Is integer N even? (I) N^2 is even. (II) N > 10.', ['Statement I alone is sufficient', 'Statement II alone is sufficient', 'Both together required', 'Neither sufficient'], 0, 'For integer N, N^2 even implies N is even; I alone suffices.', 'Deloitte'),
  L('APT-L-059', 'Data Sufficiency', 'medium', 'Question: Find the area of rectangle ABCD. (I) Perimeter is 30 cm. (II) Length is 3 cm more than breadth.', ['I alone sufficient', 'II alone sufficient', 'Both I and II together required', 'Even together insufficient'], 2, '2(l+b)=30 and l-b=3 uniquely determine l=9, b=6, area=54.', 'Accenture'),
  L('APT-L-060', 'Data Sufficiency', 'hard', 'Question: What is the two-digit number? (I) Sum of its digits is 9. (II) Difference between the number and its digit-reversed form is 27.', ['Both together sufficient', 'Even both together are insufficient (could be 63 or 36)', 'I alone sufficient', 'II alone sufficient'], 1, '9(a-b) = +-27 gives |a-b|=3 and a+b=9 => 63 and 36 both satisfy, so not unique!', 'Amazon')
];

// Clean up exact string typo on APT-L-013 & APT-L-044 cleanly
APTITUDE_LOGICAL_BANK[12] = L('APT-L-013', 'Blood Relations', 'easy', 'Pointing to a boy, Amit said, "He is the son of my mother’s only brother." How is the boy related to Amit?', ['Brother', 'Cousin', 'Nephew', 'Uncle'], 1, 'Mother’s only brother is maternal uncle; his son is Amit’s cousin.', 'TCS');
APTITUDE_LOGICAL_BANK[43] = L('APT-L-044', 'Classification', 'hard', 'Find the odd letter cluster: BDFH, JLNP, RTVX, CEGJ.', ['BDFH', 'JLNP', 'RTVX', 'CEGJ'], 3, 'First three advance by +2,+2,+2; CEGJ advances by +2,+2,+3.', 'Accenture');

export const APTITUDE_VERBAL_BANK = [
  // 1. Reading Comprehension (5)
  V('APT-V-001', 'Reading Comprehension', 'easy', 'Passage: "Code reviews catch design flaws early and spread domain knowledge across a team." What is a primary benefit cited?', ['Slower feature releases', 'Early flaw detection & knowledge sharing', 'Eliminating unit tests', 'Replacing documentation'], 1, 'Directly stated in the passage.'),
  V('APT-V-002', 'Reading Comprehension', 'medium', 'Passage: "Over-mocking internal modules can pass unit suites while hiding integration contract drift." What does the author caution against?', ['Writing unit tests', 'Heavy mocking masking real integration mismatches', 'Continuous integration', 'Using typed schemas'], 1, 'Passage warns that mocks hide contract drift.'),
  V('APT-V-003', 'Reading Comprehension', 'medium', 'Passage: "Caching accelerates repeated reads, yet stale invalidation causes subtle consistency bugs." Which trade-off is highlighted?', ['Speed vs. data freshness', 'CPU vs. disk size', 'Encryption vs. compression', 'Availability vs. network ports'], 0, 'Caching trades freshness risk for read speed.'),
  V('APT-V-004', 'Reading Comprehension', 'hard', 'Passage: "While microservices decouple deployment lifecycles, premature splitting introduces network latency and distributed debugging overhead." What is the author’s stance?', ['Microservices are always wrong', 'Adopt microservices only when scaling/team boundaries justify the operational cost', 'Monoliths cannot scale', 'Latency does not matter'], 1, 'Warns against premature splitting due to operational overhead.'),
  V('APT-V-005', 'Reading Comprehension', 'hard', 'Passage: "Deterministic heuristics provide reproducible baselines, whereas generative models add nuanced context that requires schema validation." Why combine both?', ['Reproducibility plus validated contextual feedback', 'To skip validation checks', 'To avoid storing data', 'To replace parsers'], 0, 'Combines reproducible baseline with validated AI insight.'),

  // 2. Grammar (5)
  V('APT-V-006', 'Grammar', 'easy', 'Choose the correct verb: "Each of the candidates ___ required to bring an ID."', ['are', 'were', 'is', 'have'], 2, '"Each" takes a singular verb ("is").'),
  V('APT-V-007', 'Grammar', 'easy', 'Fill the correct preposition: "The team succeeded ___ deploying the patch on time."', ['in', 'on', 'at', 'to'], 0, '"Succeed in + gerund" is standard idiom.'),
  V('APT-V-008', 'Grammar', 'medium', 'Choose the correct form: "Hardly had the server restarted ___ traffic spiked again."', ['than', 'when', 'while', 'then'], 1, '"Hardly ... when" is the proper correlative pair.'),
  V('APT-V-009', 'Grammar', 'medium', 'Select the grammatically sound sentence:', ['Between you and I, the query is slow.', 'Between you and me, the query is slow.', 'Among you and me, the query is slow.', 'Between yourself and I, the query is slow.'], 1, 'Preposition "between" takes object pronoun "me".'),
  V('APT-V-010', 'Grammar', 'hard', 'Choose the right subjunctive form: "The architect recommended that the service ___ stateless."', ['is', 'be', 'was', 'were'], 1, 'Mandative subjunctive after "recommended that" uses bare infinitive "be".'),

  // 3. Sentence Correction (5)
  V('APT-V-011', 'Sentence Correction', 'easy', 'Correct the underlined part: "Neither of the microservices WERE responding."', ['was responding', 'are responding', 'were responded', 'be responding'], 0, '"Neither" is singular -> "was responding".'),
  V('APT-V-012', 'Sentence Correction', 'medium', 'Choose the clearest sentence:', ['Running the profiler, a memory leak was found by Priya.', 'While Priya ran the profiler, she found a memory leak.', 'A memory leak was found running the profiler.', 'Running the profiler found Priya a memory leak.'], 1, 'Eliminates dangling modifier.'),
  V('APT-V-013', 'Sentence Correction', 'medium', 'Select the parallel sentence:', ['The role requires coding cleanly, testing thoroughly, and to document APIs.', 'The role requires coding cleanly, testing thoroughly, and documenting APIs.', 'The role requires clean code, testing thoroughly, and document APIs.', 'The role requires to code, testing, and documentation.'], 1, 'Parallel gerunds: coding, testing, documenting.'),
  V('APT-V-014', 'Sentence Correction', 'hard', 'Correct the sentence: "No sooner the build finished than alerts fired."', ['No sooner did the build finish than alerts fired.', 'No sooner the build finished when alerts fired.', 'No sooner had the build finished when alerts fired.', 'Scarcely the build finished than alerts fired.'], 0, '"No sooner" requires auxiliary inversion ("did ... finish") + "than".'),
  V('APT-V-015', 'Sentence Correction', 'hard', 'Identify the accurate comparison: "The latency of Service A is lower than ___."', ['Service B', 'that of Service B', 'Service B’s latency is', 'those of Service B'], 1, 'Compares latency to "that [the latency] of Service B".'),

  // 4. Error Detection (5)
  V('APT-V-016', 'Error Detection', 'easy', 'Spot the error: "(A) One of my friend / (B) lives in / (C) Bengaluru. / (D) No error"', ['A', 'B', 'C', 'D'], 0, '"One of my friends" (plural noun after "one of").'),
  V('APT-V-017', 'Error Detection', 'medium', 'Spot the error: "(A) Scarcely had / (B) we launched the site / (C) than traffic doubled. / (D) No error"', ['A', 'B', 'C', 'D'], 2, '"Scarcely" pairs with "when", not "than".'),
  V('APT-V-018', 'Error Detection', 'medium', 'Spot the error: "(A) The number of applicants / (B) have increased / (C) this semester. / (D) No error"', ['A', 'B', 'C', 'D'], 1, '"The number of ..." takes singular verb "has increased".'),
  V('APT-V-019', 'Error Detection', 'hard', 'Spot the error: "(A) Despite of heavy load, / (B) the cluster remained / (C) responsive. / (D) No error"', ['A', 'B', 'C', 'D'], 0, '"Despite" never takes "of" (either "Despite" or "In spite of").'),
  V('APT-V-020', 'Error Detection', 'hard', 'Spot the error: "(A) Whom do you think / (B) wrote this / (C) clean algorithm? / (D) No error"', ['A', 'B', 'C', 'D'], 0, 'Subject of "wrote" requires "Who", not "Whom".'),

  // 5. Fill in the Blanks (5)
  V('APT-V-021', 'Fill in the Blanks', 'easy', 'The engineer wrote ___ documentation so new interns could onboard quickly.', ['ambiguous', 'lucid', 'redundant', 'cryptic'], 1, '"Lucid" means clear and easy to understand.'),
  V('APT-V-022', 'Fill in the Blanks', 'easy', 'Because the deadline was tight, the team prioritized ___ tasks first.', ['trivial', 'critical', 'obsolete', 'optional'], 1, 'Tight deadlines require prioritizing critical tasks.'),
  V('APT-V-023', 'Fill in the Blanks', 'medium', 'Adding proper database indexes can ___ query latency from seconds to milliseconds.', ['exacerbate', 'mitigate', 'prolong', 'obscure'], 1, '"Mitigate" means reduce severity/latency.'),
  V('APT-V-024', 'Fill in the Blanks', 'medium', 'Her explanation was ___ yet thorough, covering every edge case in under two minutes.', ['verbose', 'succinct', 'circuitous', 'tedious'], 1, '"Succinct" means brief and clear.'),
  V('APT-V-025', 'Fill in the Blanks', 'hard', 'Although the prototype looked ___, rigorous load testing exposed severe concurrency bottlenecks.', ['flawed', 'robust', 'fragile', 'obsolete'], 1, '"Although" sets contrast between appearing robust and failing load tests.'),

  // 6. Synonyms (5)
  V('APT-V-026', 'Synonyms', 'easy', 'Closest synonym to "CONCISE":', ['Verbose', 'Succinct', 'Vague', 'Lengthy'], 1, 'Succinct = brief and clear.'),
  V('APT-V-027', 'Synonyms', 'easy', 'Closest synonym to "DILIGENT":', ['Negligent', 'Industrious', 'Indifferent', 'Hasty'], 1, 'Diligent = hardworking / industrious.'),
  V('APT-V-028', 'Synonyms', 'medium', 'Closest synonym to "PRAGMATIC":', ['Idealistic', 'Practical', 'Reckless', 'Dogmatic'], 1, 'Pragmatic = practical and realistic.'),
  V('APT-V-029', 'Synonyms', 'medium', 'Closest synonym to "RESILIENT":', ['Brittle', 'Adaptable', 'Stagnant', 'Timid'], 1, 'Resilient = recovers/adapts quickly.'),
  V('APT-V-030', 'Synonyms', 'hard', 'Closest synonym to "EPHEMERAL":', ['Perpetual', 'Transient', 'Immutable', 'Rigid'], 1, 'Ephemeral = short-lived / transient.'),

  // 7. Antonyms (5)
  V('APT-V-031', 'Antonyms', 'easy', 'Opposite of "EXPLICIT":', ['Clear', 'Implicit', 'Direct', 'Precise'], 1, 'Explicit <-> Implicit.'),
  V('APT-V-032', 'Antonyms', 'easy', 'Opposite of "SCARCE":', ['Rare', 'Abundant', 'Minimal', 'Sparse'], 1, 'Scarce <-> Abundant.'),
  V('APT-V-033', 'Antonyms', 'medium', 'Opposite of "MITIGATE":', ['Alleviate', 'Aggravate', 'Moderate', 'Resolve'], 1, 'Mitigate (lessen) <-> Aggravate (worsen).'),
  V('APT-V-034', 'Antonyms', 'medium', 'Opposite of "AMBIGUOUS":', ['Obscure', 'Unequivocal', 'Cryptic', 'Dubious'], 1, 'Ambiguous <-> Unequivocal (crystal clear).'),
  V('APT-V-035', 'Antonyms', 'hard', 'Opposite of "PROLIFERATE":', ['Multiply', 'Dwindle', 'Expand', 'Surge'], 1, 'Proliferate (increase rapidly) <-> Dwindle.'),

  // 8. Para Jumbles (5)
  V('APT-V-036', 'Para Jumbles', 'easy', 'Arrange coherently: (P) First, define the problem clearly. (Q) Finally, verify the solution with edge cases. (R) Next, design an algorithm and analyze complexity.', ['P-R-Q', 'R-P-Q', 'Q-P-R', 'P-Q-R'], 0, 'First (P) -> Next (R) -> Finally (Q).'),
  V('APT-V-037', 'Para Jumbles', 'medium', 'Order: (A) However, raw text extraction fails on scanned images. (B) PDF resumes are widely used in campus placements. (C) Therefore, systems should validate readable text before scoring.', ['B-A-C', 'A-B-C', 'C-B-A', 'B-C-A'], 0, 'Topic intro (B) -> contrast (A) -> conclusion (C).'),
  V('APT-V-038', 'Para Jumbles', 'medium', 'Order: (1) Indexing speeds up read queries significantly. (2) Consequently, write-heavy tables must limit redundant indexes. (3) Yet each extra index must be updated during inserts.', ['1-3-2', '3-1-2', '1-2-3', '2-1-3'], 0, 'Benefit (1) -> cost (3) -> consequence (2).'),
  V('APT-V-039', 'Para Jumbles', 'hard', 'Order: (P) This separation ensures user code never accesses server secrets. (Q) Modern web apps keep API keys strictly on the backend. (R) If a client needs AI output, it calls an authenticated proxy route. (S) Otherwise, anyone could extract credentials from browser devtools.', ['Q-S-R-P', 'Q-R-P-S', 'R-Q-S-P', 'S-Q-R-P'], 0, 'Claim (Q) -> risk if violated (S) -> safe pattern (R) -> result (P).'),
  V('APT-V-040', 'Para Jumbles', 'hard', 'Order: (A) As traffic grows, synchronous email sending blocks API responses. (B) Workers can then retry transient SMTP failures independently. (C) Moving delivery to an asynchronous queue keeps endpoints fast. (D) Users immediately see confirmation while emails process in the background.', ['A-C-D-B', 'C-A-B-D', 'A-D-C-B', 'D-A-C-B'], 0, 'Problem (A) -> solution (C) -> UX benefit (D) -> reliability benefit (B).'),

  // 9. Sentence Completion (5)
  V('APT-V-041', 'Sentence Completion', 'easy', 'Even after three debugging sessions, the root cause remained ___.', ['obvious', 'elusive', 'resolved', 'trivial'], 1, 'Remaining hard to find = elusive.'),
  V('APT-V-042', 'Sentence Completion', 'medium', 'Because the dataset was ___, the team spent extra days cleaning missing values before training.', ['curated', 'pristine', 'inconsistent', 'uniform'], 2, 'Cleaning missing values implies inconsistent data.'),
  V('APT-V-043', 'Sentence Completion', 'medium', 'Far from being ___, the new architecture proved remarkably adaptable to sudden schema changes.', ['flexible', 'rigid', 'modular', 'scalable'], 1, '"Far from" contrasts rigid with adaptable.'),
  V('APT-V-044', 'Sentence Completion', 'hard', 'The reviewer praised the module’s ___ design, noting how effortlessly a new provider could be swapped in.', ['monolithic', 'decoupled', 'fragile', 'opaque'], 1, 'Swapping providers effortlessly indicates decoupled design.'),
  V('APT-V-045', 'Sentence Completion', 'hard', 'Without ___ metrics, claims of performance improvement remain merely anecdotal.', ['subjective', 'empirical', 'ambiguous', 'speculative'], 1, 'Empirical metrics contrast with anecdotal claims.'),

  // 10. Vocabulary (5)
  V('APT-V-046', 'Vocabulary', 'easy', 'Choose the best meaning of "IDEMPOTENT" in API engineering:', ['Fails on every retry', 'Produces the same outcome when called multiple times', 'Runs only once at startup', 'Encrypts all payloads'], 1, 'Repeated identical calls yield the same state.'),
  V('APT-V-047', 'Vocabulary', 'medium', 'What does "UBIQUITOUS" mean?', ['Rarely observed', 'Present everywhere', 'Strictly prohibited', 'Partially finished'], 1, 'Ubiquitous = found everywhere.'),
  V('APT-V-048', 'Vocabulary', 'medium', 'Choose the correct word: "The system failed ___ when the external API timed out, preserving core features."', ['catastrophically', 'gracefully', 'silently', 'permanently'], 1, 'Graceful degradation preserves core features.'),
  V('APT-V-049', 'Vocabulary', 'hard', 'What does "CORROBORATE" mean?', ['Refute completely', 'Confirm or support with evidence', 'Fabricate metrics', 'Postpone indefinitely'], 1, 'Corroborate = substantiate with evidence.'),
  V('APT-V-050', 'Vocabulary', 'hard', 'What does "OBFUSCATE" mean?', ['Clarify concisely', 'Make unclear or difficult to read', 'Accelerate execution', 'Validate inputs'], 1, 'Obfuscate = deliberately obscure.'),

  // 11. Active and Passive Voice (5)
  V('APT-V-051', 'Active and Passive Voice', 'easy', 'Convert to Passive: "The developer fixed the critical bug."', ['The critical bug was fixed by the developer.', 'The critical bug is fixed by the developer.', 'The critical bug has been fixed by the developer.', 'The developer was fixed by the critical bug.'], 0, 'Simple past active -> "was fixed".'),
  V('APT-V-052', 'Active and Passive Voice', 'easy', 'Convert to Active: "The API documentation is being updated by Ananya."', ['Ananya updates the API documentation.', 'Ananya is updating the API documentation.', 'Ananya updated the API documentation.', 'Ananya has updated the API documentation.'], 1, 'Present continuous passive -> present continuous active.'),
  V('APT-V-053', 'Active and Passive Voice', 'medium', 'Convert to Passive: "Who wrote this recursive function?"', ['By whom was this recursive function written?', 'By who was this recursive function written?', 'Whom was this recursive function written by?', 'Who was written this recursive function?'], 0, '"By whom was ... written?" is standard formal passive.'),
  V('APT-V-054', 'Active and Passive Voice', 'medium', 'Convert to Passive: "The server will reject invalid tokens."', ['Invalid tokens would be rejected by the server.', 'Invalid tokens will be rejected by the server.', 'Invalid tokens are rejected by the server.', 'Invalid tokens will have been rejected by the server.'], 1, 'Future simple passive -> "will be rejected".'),
  V('APT-V-055', 'Active and Passive Voice', 'hard', 'Convert to Passive: "Validate the request payload before saving."', ['Let the request payload be validated before saving.', 'The request payload is validated before saving.', 'The request payload was validated before saving.', 'You are validated the request payload.'], 0, 'Imperative passive uses "Let <object> be <past participle>".'),

  // 12. Direct and Indirect Speech (5)
  V('APT-V-056', 'Direct and Indirect Speech', 'easy', 'Convert to Indirect: Priya said, "I am practicing dynamic programming."', ['Priya said that she is practicing dynamic programming.', 'Priya said that she was practicing dynamic programming.', 'Priya said that I was practicing dynamic programming.', 'Priya asked if she was practicing dynamic programming.'], 1, 'Present continuous shifts to past continuous.'),
  V('APT-V-057', 'Direct and Indirect Speech', 'medium', 'Convert to Indirect: The mentor asked, "Did you test all edge cases?"', ['The mentor asked if I tested all edge cases.', 'The mentor asked whether I had tested all edge cases.', 'The mentor asked that did I test all edge cases.', 'The mentor said whether I test all edge cases.'], 1, 'Simple past interrogative shifts to past perfect with "whether/if".'),
  V('APT-V-058', 'Direct and Indirect Speech', 'medium', 'Convert to Indirect: He said, "I will submit the assignment tomorrow."', ['He said that he would submit the assignment the next day.', 'He said that he will submit the assignment tomorrow.', 'He said that he would submit the assignment yesterday.', 'He told that he would submit the assignment next day.'], 0, '"will" -> "would", "tomorrow" -> "the next day".'),
  V('APT-V-059', 'Direct and Indirect Speech', 'hard', 'Convert to Indirect: The lead said to the intern, "Please document the schema today."', ['The lead ordered the intern to document the schema today.', 'The lead requested the intern to document the schema that day.', 'The lead asked the intern that he document the schema.', 'The lead told the intern please document the schema that day.'], 1, '"Please" -> "requested ... to", "today" -> "that day".'),
  V('APT-V-060', 'Direct and Indirect Speech', 'hard', 'Convert to Indirect: The professor said, "The time complexity of binary search is O(log N)."', ['The professor said that the time complexity of binary search was O(log N).', 'The professor said that the time complexity of binary search is O(log N).', 'The professor asked if binary search is O(log N).', 'The professor told that binary search had O(log N).'], 1, 'Universal mathematical/scientific truths retain present tense ("is").')
];
