/**
 * 120 Unique, Mathematically Validated Quantitative Aptitude Questions
 * Covers all 20 required topics (6 questions per topic: 2 easy, 2 medium, 2 hard).
 */

const mk = (code, topic, subtopic, difficulty, question, options, correctOption, explanation, steps = [], companyTag = 'General Placement') => ({
  questionCode: code,
  category: 'quantitative',
  topic,
  subtopic,
  difficulty,
  question,
  options,
  correctOption,
  explanation,
  steps,
  recommendedTimeSeconds: difficulty === 'easy' ? 45 : difficulty === 'medium' ? 60 : 90,
  marks: 1,
  negativeMarks: 0.25,
  companyTag,
  sourceLabel: 'Original Practice Content',
  status: 'active'
});

function numOpts(ans, deltas) {
  const vals = [ans, ...deltas.map((d) => ans + d)];
  // deterministic rotation based on ans magnitude so correct answer isn't always index 0
  const shift = Math.abs(Math.round(ans)) % 4;
  const rotated = [...vals.slice(4 - shift), ...vals.slice(0, 4 - shift)];
  return {
    options: rotated.map((v) => String(v)),
    correctIndex: rotated.indexOf(ans)
  };
}

function buildQuantBank() {
  const out = [];
  let idx = 1;
  const addNum = (topic, subtopic, diff, question, ans, deltas, explanation, steps, tag) => {
    const { options, correctIndex } = numOpts(ans, deltas);
    out.push(mk(`APT-Q-${String(idx++).padStart(3, '0')}`, topic, subtopic, diff, question, options, correctIndex, explanation, steps, tag));
  };

  // 1. Number System (6)
  addNum('Number System', 'Divisibility & Remainders', 'easy', 'What is the remainder when 4578 is divided by 9?', 6, [-2, 1, -4], 'Sum of digits = 4+5+7+8 = 24. 24 mod 9 = 6.', ['4+5+7+8 = 24', '24 = 9*2 + 6'], 'TCS');
  addNum('Number System', 'Unit Digit', 'easy', 'What is the unit digit of 7^25?', 7, [-4, 2, -6], 'Cyclicity of 7 is 4 (7,9,3,1). 25 mod 4 = 1, so unit digit is 7^1 = 7.', ['Cyclicity of 7: 4', '25 mod 4 = 1 => 7'], 'Infosys');
  addNum('Number System', 'Factors', 'medium', 'How many positive divisors does 360 have?', 24, [-4, 6, -6], '360 = 2^3 * 3^2 * 5^1. Count = (3+1)*(2+1)*(1+1) = 4*3*2 = 24.', ['360 = 2^3 * 3^2 * 5^1', '(3+1)(2+1)(1+1) = 24'], 'Accenture');
  addNum('Number System', 'Remainders', 'medium', 'Find the remainder when (17^23 + 29^23) is divided by 23.', 0, [1, 6, 17], 'a^n + b^n is divisible by (a + b) for odd n. 17 + 29 = 46, which is divisible by 23.', ['n=23 is odd', '17 + 29 = 46 = 2 * 23 => remainder 0'], 'Amazon');
  addNum('Number System', 'Trailing Zeroes', 'hard', 'How many trailing zeroes are there in 125! ?', 31, [-3, 4, -6], 'floor(125/5) + floor(125/25) + floor(125/125) = 25 + 5 + 1 = 31.', ['125/5 = 25', '125/25 = 5', '125/125 = 1', 'Total = 31'], 'Microsoft');
  addNum('Number System', 'Modular Arithmetic', 'hard', 'What is the last two digits of 3^40?', 1, [2, 8, 20], '3^4 = 81. 81^10 ends in (8*0 + 1) = 01 because tens digit of (10k+1)^m is (k*m mod 10).', ['3^4 = 81', '81^10 ends in 01 => 1'], 'Google');

  // 2. Simplification (6)
  addNum('Simplification', 'BODMAS', 'easy', 'Evaluate: 48 / 6 * 4 + 12 - 5.', 39, [-5, 4, -10], '48/6 = 8; 8*4 = 32; 32 + 12 - 5 = 39.', ['48/6 = 8', '8*4 = 32', '32+12-5 = 39'], 'TCS');
  addNum('Simplification', 'Fractions', 'easy', 'Simplify: (3/4 + 5/8) * 16.', 22, [-4, 2, -6], '(6/8 + 5/8)*16 = (11/8)*16 = 22.', ['3/4 + 5/8 = 11/8', '11/8 * 16 = 22'], 'Wipro');
  addNum('Simplification', 'Algebraic Identities', 'medium', 'Evaluate (47^2 - 23^2) / 24.', 70, [-10, 14, -20], 'a^2 - b^2 = (a-b)(a+b) = 24 * 70. Dividing by 24 gives 70.', ['(47-23)(47+23)/24', '24 * 70 / 24 = 70'], 'Infosys');
  addNum('Simplification', 'Surds & Indices', 'medium', 'If 2^(x+3) = 128, find the value of x^2 + 5.', 21, [-5, 4, 9], '128 = 2^7 => x + 3 = 7 => x = 4. Thus x^2 + 5 = 16 + 5 = 21.', ['2^(x+3)=2^7 => x=4', '4^2 + 5 = 21'], 'Capgemini');
  addNum('Simplification', 'Identities', 'hard', 'If a + b = 12 and a*b = 27, find a^3 + b^3.', 756, [-54, 48, -108], 'a^3 + b^3 = (a+b)^3 - 3ab(a+b) = 1728 - 3*27*12 = 1728 - 972 = 756.', ['12^3 = 1728', '3*27*12 = 972', '1728 - 972 = 756'], 'Deloitte');
  addNum('Simplification', 'Continued Fractions', 'hard', 'Evaluate 100 / (1 + 1/(2 + 1/3)).', 70, [-10, 5, -15], '2 + 1/3 = 7/3; 1/(7/3) = 3/7; 1 + 3/7 = 10/7; 100 / (10/7) = 70.', ['2+1/3 = 7/3', '1 + 3/7 = 10/7', '100 * 7 / 10 = 70'], 'Cognizant');

  // 3. Percentages (6)
  addNum('Percentages', 'Basic Percentage', 'easy', 'What is 35% of 480?', 168, [-12, 16, -24], '0.35 * 480 = 168.', ['35/100 * 480 = 168'], 'TCS');
  addNum('Percentages', 'Percentage Increase', 'easy', 'A student’s monthly stipend increases from ₹12,000 to ₹15,000. What is the percentage increase?', 25, [-5, 5, -10], 'Increase = 3000; (3000/12000)*100 = 25%.', ['3000 / 12000 * 100 = 25%'], 'Infosys');
  addNum('Percentages', 'Successive Change', 'medium', 'A server load rises by 20% and then drops by 20%. What is the net percentage change (enter magnitude of decrease)?', 4, [-2, 2, 6], 'Net = 1.2 * 0.8 = 0.96 => 4% decrease.', ['20 - 20 - (20*20)/100 = -4%'], 'Accenture');
  addNum('Percentages', 'Consumption Adjustment', 'medium', 'If petrol price increases by 25%, by what percentage must usage drop to keep expenditure unchanged?', 20, [-4, 5, -5], 'Reduction = (25 / 125) * 100 = 20%.', ['25 / (100+25) * 100 = 20%'], 'Capgemini');
  addNum('Percentages', 'Elections / Population', 'hard', 'In a college election between two candidates, 10% votes were invalid. Winner got 60% of valid votes and won by 360 votes. Total registered voters?', 2000, [-200, 400, -400], 'Valid margin = 20% of valid = 360 => valid = 1800. Since 90% valid, total = 1800 / 0.9 = 2000.', ['(60%-40%)=20% of valid = 360 => valid=1800', '1800 / 0.9 = 2000'], 'Deloitte');
  addNum('Percentages', 'Exam Passing Marks', 'hard', 'A candidate scoring 32% fails by 24 marks, while another scoring 44% passes by 36 marks. Find maximum marks.', 500, [-50, 100, -100], '12% difference = 24 + 36 = 60 marks => 1% = 5 => 100% = 500.', ['44% - 32% = 12%', '24 + 36 = 60', '60 / 0.12 = 500'], 'TCS');

  // 4. Profit and Loss (6)
  addNum('Profit and Loss', 'Basic Profit', 'easy', 'An item bought for ₹800 is sold for ₹960. What is the profit percentage?', 20, [-4, 5, -5], 'Profit = 160. (160/800)*100 = 20%.', ['160/800 * 100 = 20%'], 'Wipro');
  addNum('Profit and Loss', 'Cost Price', 'easy', 'Selling a router at ₹1,380 yields a 15% profit. Find its cost price (₹).', 1200, [-100, 80, -120], 'CP = 1380 / 1.15 = 1200.', ['1380 / 1.15 = 1200'], 'Cognizant');
  addNum('Profit and Loss', 'Discount & Marked Price', 'medium', 'A laptop marked at ₹60,000 is sold after two successive discounts of 10% and 5%. Find selling price (₹).', 51300, [-1300, 700, -300], '60000 * 0.9 * 0.95 = 51,300.', ['60000 * 0.9 = 54000', '54000 * 0.95 = 51300'], 'TCS');
  addNum('Profit and Loss', 'Equal SP Gain/Loss', 'medium', 'Two headsets are sold at ₹1,980 each—one at 10% gain and one at 10% loss. Net loss percentage?', 1, [1, 2, 4], 'Loss% = (10/10)^2 = 1%.', ['(x/10)^2 = 1% loss'], 'Infosys');
  addNum('Profit and Loss', 'Dishonest Weight', 'hard', 'A vendor claims to sell at cost price but uses an 800g weight instead of 1kg. Find his actual profit percentage.', 25, [-5, 5, 10], 'Profit = (200 / 800) * 100 = 25%.', ['Error/TrueWeight = 200/800 * 100 = 25%'], 'Amazon');
  addNum('Profit and Loss', 'Markup & Discount', 'hard', 'A shopkeeper marks goods 40% above CP and gives 25% discount. Find net profit percentage.', 5, [-2, 3, 10], '1.40 * 0.75 = 1.05 => 5% profit.', ['140 * 0.75 = 105 => 5%'], 'Deloitte');

  // 5. Simple Interest (6)
  addNum('Simple Interest', 'Basic SI', 'easy', 'Find Simple Interest on ₹5,000 at 8% p.a. for 3 years (₹).', 1200, [-200, 200, -400], 'SI = 5000 * 8 * 3 / 100 = 1200.', ['PRT/100 = 1200'], 'TCS');
  addNum('Simple Interest', 'Finding Rate', 'easy', 'A principal of ₹4,000 earns ₹960 SI in 4 years. Find annual interest rate (%).', 6, [-1, 2, 4], 'R = (960 * 100) / (4000 * 4) = 6%.', ['96000 / 16000 = 6%'], 'Capgemini');
  addNum('Simple Interest', 'Doubling Time', 'medium', 'At what simple interest rate (%) per annum will a sum triple itself in 10 years?', 20, [-5, 5, 10], 'Interest = 2P in 10 yrs => 200 / 10 = 20%.', ['200 / 10 = 20%'], 'Infosys');
  addNum('Simple Interest', 'Amount Difference', 'medium', 'A sum at SI becomes ₹5,600 in 2 years and ₹6,200 in 4 years. Find the principal (₹).', 5000, [-400, 200, -500], '2 years SI = 600 => 1 year SI = 300. Principal = 5600 - 600 = 5000.', ['2yr SI = 600', 'P = 5600 - 600 = 5000'], 'Wipro');
  addNum('Simple Interest', 'Split Principal', 'hard', '₹10,000 is split into two parts at 6% and 9% SI. Total annual interest is ₹720. How much was invested at 9% (₹)?', 4000, [-1000, 1000, 2000], '0.06(10000-x) + 0.09x = 720 => 600 + 0.03x = 720 => x = 4000.', ['0.03x = 120', 'x = 4000'], 'Cognizant');
  addNum('Simple Interest', 'Time Conversion', 'hard', 'If ₹6,000 yields ₹1,350 SI at 9% p.a., in how many months does it accumulate?', 30, [-6, 6, -12], 'Years = 1350 / (6000*0.09) = 2.5 years = 30 months.', ['T = 1350/540 = 2.5 yrs = 30 mos'], 'Accenture');

  // 6. Compound Interest (6)
  addNum('Compound Interest', 'Annual CI', 'easy', 'Find the Compound Interest on ₹10,000 at 10% p.a. for 2 years compounded annually (₹).', 2100, [-100, 200, -300], '10000 * 1.1^2 - 10000 = 12100 - 10000 = 2100.', ['10000 * 1.21 - 10000 = 2100'], 'TCS');
  addNum('Compound Interest', 'Amount Calculation', 'easy', '₹8,000 is invested at 5% p.a. CI for 2 years. Find the final amount (₹).', 8820, [-120, 180, -220], '8000 * 1.05^2 = 8000 * 1.1025 = 8820.', ['8000 * 441 / 400 = 8820'], 'Infosys');
  addNum('Compound Interest', 'CI - SI Difference', 'medium', 'Find the difference between CI and SI on ₹15,000 at 8% p.a. for 2 years (₹).', 96, [-16, 24, -26], 'Diff = P*(R/100)^2 = 15000 * 0.08^2 = 96.', ['15000 * 64 / 10000 = 96'], 'Deloitte');
  addNum('Compound Interest', 'Half-Yearly', 'medium', 'Find CI on ₹10,000 at 20% p.a. for 1 year compounded half-yearly (₹).', 2100, [-100, 150, -200], 'Half-yearly rate = 10%, periods = 2 => 10000*(1.1^2 - 1) = 2100.', ['r=10%, n=2 => 2100'], 'Accenture');
  addNum('Compound Interest', 'Growth Factor', 'hard', 'A sum at CI doubles in 4 years. In how many years will it become 16 times itself?', 16, [-4, 4, 8], '2^4 = 16 => 4 * 4 = 16 years.', ['4 yrs per doubling; 4 doublings = 16 yrs'], 'Amazon');
  addNum('Compound Interest', 'Principal from Diff', 'hard', 'If CI - SI on a sum at 10% p.a. for 3 years is ₹155, find the principal (₹).', 5000, [-500, 1000, -1000], '3-yr CI-SI = P * r^2 * (3 + r) = P * 0.01 * 3.1 = 0.031P = 155 => P = 5000.', ['0.031P = 155 => P = 5000'], 'Microsoft');

  // 7. Ratio and Proportion (6)
  addNum('Ratio and Proportion', 'Combining Ratios', 'easy', 'If A:B = 2:3 and B:C = 4:5, find A + B + C when A = 16.', 70, [-10, 10, -14], 'A:B:C = 8:12:15. If A=16 (x2), total = (8+12+15)*2 = 70.', ['A:B:C = 8:12:15', '35 * 2 = 70'], 'TCS');
  addNum('Ratio and Proportion', 'Share Division', 'easy', '₹2,400 is divided between Ravi and Neha in ratio 5:7. Find Neha’s share (₹).', 1400, [-200, 200, -400], '7/12 * 2400 = 1400.', ['12 parts = 2400 => 1 part = 200 => 7*200 = 1400'], 'Wipro');
  addNum('Ratio and Proportion', 'Adding Constant', 'medium', 'Two numbers are in ratio 3:5. If 9 is added to each, ratio becomes 12:17. Find the smaller original number.', 15, [-3, 6, 9], '(3x+9)/(5x+9) = 12/17 => 51x+153 = 60x+108 => 9x=45 => x=5 => 3x=15.', ['9x = 45 => x = 5', '3*5 = 15'], 'Infosys');
  addNum('Ratio and Proportion', 'Coins Value', 'medium', 'A bag has ₹1, ₹2, and ₹5 coins in ratio 4:3:2 totaling ₹120. How many ₹5 coins are there?', 12, [-2, 4, 6], 'Value = 4x + 6x + 10x = 20x = 120 => x = 6 => ₹5 coins = 2x = 12.', ['20x = 120 => x = 6', '2*6 = 12'], 'Cognizant');
  addNum('Ratio and Proportion', 'Mean & Third Proportional', 'hard', 'Find the sum of the mean proportional between 9 and 16 and the third proportional to 4 and 12.', 48, [-6, 8, -12], 'Mean prop = sqrt(144) = 12. Third prop = 12^2 / 4 = 36. Sum = 48.', ['sqrt(9*16) = 12', '144/4 = 36', '12+36 = 48'], 'Capgemini');
  addNum('Ratio and Proportion', 'Income-Expense Ratio', 'hard', 'Incomes of A and B are in ratio 5:4 and expenses 3:2. Each saves ₹4,000. Find A’s income (₹).', 10000, [-2000, 2000, 4000], '5x - 3y = 4000 and 4x - 2y = 4000 => 2x - y = 2000 => x = 2000 => 5x = 10,000.', ['Diff in parts: 5-3 = 2 and 4-2 = 2', '2 parts = 4000 => 5 parts = 10000'], 'Deloitte');

  // 8. Average (6)
  addNum('Average', 'Basic Average', 'easy', 'Find the average of the first 9 positive multiples of 6.', 30, [-3, 6, -6], 'Arithmetic progression average = (6 + 54)/2 = 30.', ['6 * (1+9)/2 = 30'], 'TCS');
  addNum('Average', 'Missing Observation', 'easy', 'The average of 5 numbers is 28. Removing one number drops the average to 25. Find the removed number.', 40, [-5, 5, -10], '5*28 - 4*25 = 140 - 100 = 40.', ['140 - 100 = 40'], 'Infosys');
  addNum('Average', 'Weighted Average', 'medium', 'Class A (30 students) averages 72 marks and Class B (20 students) averages 82. Find combined average.', 76, [-2, 2, 4], '(30*72 + 20*82) / 50 = (2160 + 1640)/50 = 76.', ['3800 / 50 = 76'], 'Accenture');
  addNum('Average', 'Replacement', 'medium', 'Average weight of 8 persons increases by 1.5 kg when a 62 kg person is replaced. Find new person’s weight (kg).', 74, [-4, 4, -6], '62 + 8 * 1.5 = 62 + 12 = 74.', ['Total increase = 12', '62 + 12 = 74'], 'Wipro');
  addNum('Average', 'Cricket Batting Avg', 'hard', 'A batsman’s average after 11 innings rises by 3 runs when he scores 90 in his 12th innings. Find his new average.', 57, [-3, 3, -6], '11*(A-3) + 90 = 12*A => A = 90 - 33 = 57.', ['11A - 33 + 90 = 12A => A = 57'], 'Cognizant');
  addNum('Average', 'Consecutive Even Numbers', 'hard', 'Average of 7 consecutive even numbers is 34. Find the sum of the smallest and largest of them.', 68, [-4, 4, 8], 'Symmetric AP => smallest + largest = 2 * average = 68.', ['2 * 34 = 68'], 'Deloitte');

  // 9. Time and Work (6)
  addNum('Time and Work', 'Two Workers', 'easy', 'A finishes a job in 10 days and B in 15 days. Working together, how many days will they take?', 6, [-1, 2, 3], '(10*15)/(10+15) = 150/25 = 6 days.', ['1/10 + 1/15 = 1/6 => 6 days'], 'TCS');
  addNum('Time and Work', 'Man-Days', 'easy', '12 developers build a feature in 15 days. How many days will 18 developers take at the same pace?', 10, [-2, 2, 5], '12 * 15 / 18 = 10 days.', ['180 / 18 = 10'], 'Infosys');
  addNum('Time and Work', 'Leaving Early', 'medium', 'A can do a task in 12 days and B in 18 days. They work together for 4 days, then A leaves. How many more days for B to finish?', 8, [-2, 2, 4], '4*(1/12 + 1/18) = 20/36 = 5/9 done. Remaining 4/9 takes (4/9)*18 = 8 days.', ['5/9 done in 4 days', 'Remaining 4/9 * 18 = 8 days'], 'Capgemini');
  addNum('Time and Work', 'Efficiency Ratio', 'medium', 'A is twice as fast as B. Together they finish in 12 days. How many days does B alone take?', 36, [-6, 12, -12], 'Combined efficiency = 3 units/day => total work = 36 units => B alone = 36/1 = 36 days.', ['Total = 12*(2+1) = 36', 'B = 36 days'], 'Accenture');
  addNum('Time and Work', 'Men-Women Equivalence', 'hard', '4 men or 6 women finish a project in 18 days. How many days will 2 men and 3 women take together?', 18, [-3, 6, -6], '2M + 3W = 0.5*(4M) + 0.5*(6W) = equivalent to 4M => 18 days.', ['2M = 3W', 'Total rate = 6W => 18 days'], 'Amazon');
  addNum('Time and Work', 'Alternate Days', 'hard', 'A can finish work in 12 days and B in 24 days. Starting with A, they work on alternate days. Total days?', 16, [-2, 2, 4], '2-day cycle = 1/12 + 1/24 = 3/24 = 1/8 => 8 cycles = 16 days.', ['2 days = 1/8 work', '8 * 2 = 16 days'], 'Microsoft');

  // 10. Pipes and Cisterns (6)
  addNum('Pipes and Cisterns', 'Two Inlet Pipes', 'easy', 'Pipe A fills a tank in 20 min and Pipe B in 30 min. Together, how many minutes to fill?', 12, [-2, 3, 5], '20*30 / (20+30) = 600/50 = 12 min.', ['1/20 + 1/30 = 1/12 => 12 min'], 'TCS');
  addNum('Pipes and Cisterns', 'Inlet + Outlet', 'easy', 'Pipe A fills in 6 hours while drain B empties in 12 hours. If both are open, hours to fill?', 12, [-3, 4, 6], '1/6 - 1/12 = 1/12 => 12 hours.', ['1/6 - 1/12 = 1/12'], 'Wipro');
  addNum('Pipes and Cisterns', 'Leakage Problem', 'medium', 'A pipe fills a tank in 8 hours, but due to a leak it takes 10 hours. How many hours can the leak alone empty a full tank?', 40, [-8, 8, 10], 'Leak rate = 1/8 - 1/10 = 1/40 => 40 hours.', ['1/8 - 1/10 = 1/40 => 40 hrs'], 'Infosys');
  addNum('Pipes and Cisterns', 'Closed Mid-way', 'medium', 'Pipes A (12 min) and B (15 min) open together. A closes after 4 min. How many more minutes for B to fill?', 6, [-1, 2, 4], '4*(1/12 + 1/15) = 4*(9/60) = 3/5 filled. Remaining 2/5 takes (2/5)*15 = 6 min.', ['3/5 filled in 4 min', '2/5 * 15 = 6 min'], 'Cognizant');
  addNum('Pipes and Cisterns', 'Capacity from Rate', 'hard', 'Pipes A and B fill in 15 and 20 min, while waste pipe C drains 5 liters/min. All three together fill in 12 min. Tank capacity (liters)?', 150, [-30, 50, 30], 'C rate = 1/15 + 1/20 - 1/12 = 2/60 = 1/30 => 30 min to drain => 30*5 = 150 L.', ['1/C = 4/60 + 3/60 - 5/60 = 1/30', '30 * 5 = 150'], 'Amazon');
  addNum('Pipes and Cisterns', 'Three Pipes Staggered', 'hard', 'Pipes A, B, C fill a tank in 12, 15, 20 hrs. A is open always; B and C open alternately for 1 hr each starting with B. Hours to fill?', 7, [-1, 1, 2], 'Hr1 (A+B) = 9/60; Hr2 (A+C) = 8/60 => 2 hrs = 17/60. After 6 hrs = 51/60; Hr7 (A+B = 9/60) completes 60/60 = 7 hrs.', ['2-hr cycle = 17/60', '6 hrs = 51/60', '7th hr adds 9/60 => full'], 'Deloitte');

  // 11. Time, Speed and Distance (6)
  addNum('Time, Speed and Distance', 'Unit Conversion', 'easy', 'A car travels at 72 km/h. What is its speed in m/s?', 20, [-2, 4, 5], '72 * (5/18) = 20 m/s.', ['72 * 5 / 18 = 20'], 'TCS');
  addNum('Time, Speed and Distance', 'Average Speed', 'easy', 'A commuter goes at 40 km/h and returns the same distance at 60 km/h. Average speed (km/h)?', 48, [-4, 2, 4], '2*40*60 / (40+60) = 4800 / 100 = 48.', ['2ab/(a+b) = 48'], 'Infosys');
  addNum('Time, Speed and Distance', 'Late / Early Arrival', 'medium', 'Walking at 4 km/h, a student is 15 min late; at 6 km/h, 15 min early. Find distance to campus (km).', 6, [-1, 2, 3], 'd/4 - d/6 = 30/60 = 0.5 hr => d/12 = 0.5 => d = 6 km.', ['Time diff = 0.5 hr', 'd*(1/4 - 1/6) = 0.5 => d = 6'], 'Accenture');
  addNum('Time, Speed and Distance', 'Relative Speed Opposite', 'medium', 'Two cities are 420 km apart. Cars start simultaneously toward each other at 65 km/h and 75 km/h. Hours until they meet?', 3, [-1, 1, 2], '420 / (65 + 75) = 420 / 140 = 3 hours.', ['Relative speed = 140', '420/140 = 3'], 'Capgemini');
  addNum('Time, Speed and Distance', 'Stoppages', 'hard', 'Without stoppages a bus averages 54 km/h; with stoppages it averages 45 km/h. How many minutes per hour does it stop?', 10, [-2, 2, 5], 'Stoppage time = (54 - 45)/54 * 60 = (9/54)*60 = 10 min.', ['(9/54)*60 = 10 min'], 'Amazon');
  addNum('Time, Speed and Distance', 'Circular Track', 'hard', 'Two runners start together on a 1200 m circular track at 8 m/s and 5 m/s in the same direction. Seconds until first meeting at any point?', 400, [-50, 100, -100], 'Relative speed = 3 m/s => 1200 / 3 = 400 seconds.', ['1200 / (8 - 5) = 400 s'], 'Microsoft');

  // 12. Trains (6)
  addNum('Trains', 'Crossing a Pole', 'easy', 'A 150 m train runs at 54 km/h. Seconds to pass a stationary pole?', 10, [-2, 2, 5], 'Speed = 54 * 5/18 = 15 m/s. Time = 150 / 15 = 10 s.', ['54*5/18 = 15 m/s', '150/15 = 10 s'], 'TCS');
  addNum('Trains', 'Crossing a Platform', 'easy', 'A 220 m train passes a 280 m platform in 25 seconds. Speed in km/h?', 72, [-8, 8, 12], 'Speed = 500/25 = 20 m/s = 20 * 18/5 = 72 km/h.', ['500/25 = 20 m/s', '20*18/5 = 72 km/h'], 'Wipro');
  addNum('Trains', 'Opposite Trains', 'medium', 'Two trains of lengths 140 m and 160 m run toward each other at 40 km/h and 50 km/h. Seconds to cross completely?', 12, [-2, 3, 4], 'Rel speed = 90 km/h = 25 m/s. Total len = 300 m => 300/25 = 12 s.', ['90*5/18 = 25 m/s', '300/25 = 12 s'], 'Infosys');
  addNum('Trains', 'Same Direction Overtake', 'medium', 'A 180 m fast train at 72 km/h overtakes a 120 m slow train at 54 km/h. Seconds to clear?', 60, [-10, 10, 15], 'Rel speed = 18 km/h = 5 m/s. Distance = 300 m => 300/5 = 60 s.', ['18*5/18 = 5 m/s', '300/5 = 60 s'], 'Cognizant');
  addNum('Trains', 'Train Length from Two Crossings', 'hard', 'A train passes a pole in 12 s and a 240 m bridge in 28 s. Find train length (m).', 180, [-20, 20, 40], '240 m extra takes 16 s => speed = 15 m/s => train length = 15 * 12 = 180 m.', ['Speed = 240/(28-12) = 15 m/s', 'Length = 15*12 = 180 m'], 'Accenture');
  addNum('Trains', 'Platform Length', 'hard', 'A train at 90 km/h passes a standing man in 8 s and a platform in 20 s. Platform length (m)?', 300, [-50, 50, 100], 'Speed = 25 m/s. Platform takes 20 - 8 = 12 s => 25 * 12 = 300 m.', ['Speed = 25 m/s', '25*(20-8) = 300 m'], 'Deloitte');

  // 13. Boats and Streams (6)
  addNum('Boats and Streams', 'Downstream Speed', 'easy', 'Boat speed in still water is 14 km/h and stream speed is 4 km/h. Distance covered downstream in 3 hours (km)?', 54, [-6, 6, -12], '(14 + 4) * 3 = 54 km.', ['18 * 3 = 54'], 'TCS');
  addNum('Boats and Streams', 'Still Water Speed', 'easy', 'A boat rows 24 km downstream in 2 hrs and 16 km upstream in 2 hrs. Boat speed in still water (km/h)?', 10, [-2, 2, 4], 'Down=12, Up=8 => Still = (12+8)/2 = 10 km/h.', ['(12 + 8)/2 = 10'], 'Infosys');
  addNum('Boats and Streams', 'Stream Speed', 'medium', 'A boat goes 30 km upstream in 5 hours and returns downstream in 3 hours. Stream speed (km/h)?', 2, [-1, 1, 2], 'Up=6, Down=10 => Stream = (10-6)/2 = 2 km/h.', ['(10 - 6)/2 = 2'], 'Wipro');
  addNum('Boats and Streams', 'Round Trip Time', 'medium', 'Still water speed is 9 km/h, stream is 3 km/h. Total hours for a round trip between ports 36 km apart?', 9, [-1, 2, 3], 'Down: 36/12 = 3h; Up: 36/6 = 6h => 9 hours.', ['36/12 + 36/6 = 9'], 'Capgemini');
  addNum('Boats and Streams', 'Distance from Time Difference', 'hard', 'Still speed 10 km/h, stream 2 km/h. Upstream takes 2 hours longer than downstream for distance D. Find D (km).', 48, [-8, 12, -12], 'D/8 - D/12 = 2 => D/24 = 2 => D = 48 km.', ['D*(1/8 - 1/12) = 2 => D = 48'], 'Amazon');
  addNum('Boats and Streams', 'Ratio of Times', 'hard', 'A boat takes twice as long to row upstream as downstream. If still water speed is 12 km/h, find stream speed (km/h).', 4, [-1, 2, 3], '(12+s)/(12-s) = 2 => 12+s = 24-2s => 3s = 12 => s = 4.', ['12+s = 2(12-s) => s = 4'], 'Cognizant');

  // 14. Mixtures and Alligation (6)
  addNum('Mixtures and Alligation', 'Weighted Price', 'easy', '10 kg rice at ₹40/kg is mixed with 15 kg rice at ₹60/kg. Average cost per kg (₹)?', 52, [-2, 4, -4], '(400 + 900) / 25 = 1300 / 25 = 52.', ['1300 / 25 = 52'], 'TCS');
  addNum('Mixtures and Alligation', 'Adding Water', 'easy', 'A 40 L milk-water mixture has 25% water. How many liters of milk are in it?', 30, [-5, 5, -10], '75% of 40 = 30 L.', ['40 * 0.75 = 30'], 'Infosys');
  addNum('Mixtures and Alligation', 'Alligation Ratio', 'medium', 'In a 60 L mixture of milk and water (ratio 2:1), how much water (L) must be added to make the ratio 1:2?', 60, [-20, 20, -30], 'Milk = 40 L, Water = 20 L. For 1:2, Water must be 80 L => add 60 L.', ['Milk=40, Water=20', 'Need Water=80 => add 60'], 'Accenture');
  addNum('Mixtures and Alligation', 'Alcohol Concentration', 'medium', '30 L of 40% acid solution is mixed with 20 L of 65% acid solution. Final acid percentage?', 50, [-5, 5, 10], '(12 + 13) / 50 * 100 = 50%.', ['(12 + 13)/50 * 100 = 50%'], 'Deloitte');
  addNum('Mixtures and Alligation', 'Repeated Replacement', 'hard', 'From a 40 L cask of pure milk, 4 L is drawn and replaced with water, done twice in total. Liters of milk remaining?', 32.4, [-2.4, 1.6, -0.4], '40 * (1 - 4/40)^2 = 40 * 0.81 = 32.4 L.', ['40 * 0.9^2 = 32.4'], 'Amazon');
  addNum('Mixtures and Alligation', 'Gain by Water', 'hard', 'How many liters of free water must be mixed with 20 L of ₹30/L milk to sell the mix at ₹30/L for a 25% profit?', 5, [-1, 2, 3], 'Cost of 20L = 600. At 25% profit, SP must be 750 => total liters = 750/30 = 25 => 5 L water.', ['25% of 20 = 5 L'], 'Microsoft');

  // 15. Partnership (6)
  addNum('Partnership', 'Equal Time', 'easy', 'A and B invest ₹20,000 and ₹30,000 for 1 year. From ₹15,000 profit, find A’s share (₹).', 6000, [-1000, 1500, 3000], 'Ratio 2:3 => 2/5 * 15000 = 6000.', ['2/5 * 15000 = 6000'], 'TCS');
  addNum('Partnership', 'Different Durations', 'easy', 'A invests ₹10,000 for 12 months, B invests ₹15,000 for 4 months. Out of ₹9,000 profit, find B’s share (₹).', 3000, [-500, 1000, 1500], '120k : 60k = 2:1 => B gets 1/3 * 9000 = 3000.', ['Ratio 2:1 => 3000'], 'Wipro');
  addNum('Partnership', 'Joining Later', 'medium', 'A starts a business with ₹45,000. After 4 months B joins with ₹60,000. At year end total profit is ₹17,000. Find A’s share (₹).', 9000, [-1000, 1000, -2000], '45*12 : 60*8 = 540 : 480 = 9:8 => A gets 9/17 * 17000 = 9000.', ['540:480 = 9:8 => 9000'], 'Infosys');
  addNum('Partnership', 'Capital Change', 'medium', 'A invests ₹20,000 and withdraws ₹10,000 after 6 months; B invests ₹15,000 for 12 months. Profit is ₹11,000. Find A’s share (₹).', 5500, [-500, 1000, -1500], 'A = 20*6 + 10*6 = 180; B = 15*12 = 180 => 1:1 => 5500.', ['A:B = 180:180 = 1:1'], 'Capgemini');
  addNum('Partnership', 'Working Partner Salary', 'hard', 'A and B invest in ratio 3:2. A gets 20% of ₹25,000 profit as management fee, rest split by capital. Total A receives (₹)?', 17000, [-2000, 1000, -1000], 'Fee = 5000. Remaining 20000 split 3:2 => A gets 12000 + 5000 = 17000.', ['5000 + 3/5 * 20000 = 17000'], 'Deloitte');
  addNum('Partnership', 'Three Partners', 'hard', 'A invests half as much as B, and B invests one-third as much as C. Total profit is ₹18,000. Find C’s share (₹).', 12000, [-2000, 1000, -3000], 'Let A=1 => B=2 => C=6. Ratio 1:2:6 => C gets 6/9 * 18000 = 12000.', ['1:2:6 => 6/9 * 18000 = 12000'], 'Cognizant');

  // 16. Probability (6)
  addNum('Probability', 'Coins', 'easy', 'Three fair coins are tossed. How many out of 8 outcomes have at least 2 heads?', 4, [-1, 1, 2], 'Outcomes: HHH, HHT, HTH, THH = 4.', ['C(3,2)+C(3,3) = 4'], 'TCS');
  out.push(mk(`APT-Q-${String(idx++).padStart(3, '0')}`, 'Probability', 'Dice', 'easy', 'Two fair 6-sided dice are rolled. What is the probability of getting a sum of 9?', ['1/9', '1/6', '1/12', '5/36'], 0, 'Pairs summing to 9: (3,6),(4,5),(5,4),(6,3) = 4/36 = 1/9.', ['4 favorable out of 36 = 1/9'], 'Infosys'));
  out.push(mk(`APT-Q-${String(idx++).padStart(3, '0')}`, 'Probability', 'Cards', 'medium', 'One card is drawn at random from a standard 52-card deck. Probability it is a King or a Heart?', ['4/13', '17/52', '1/4', '3/13'], 0, '13 Hearts + 4 Kings - 1 King of Hearts = 16/52 = 4/13.', ['(13 + 4 - 1)/52 = 16/52 = 4/13'], 'Accenture'));
  out.push(mk(`APT-Q-${String(idx++).padStart(3, '0')}`, 'Probability', 'Urn / Balls', 'medium', 'A bag has 4 red and 6 blue balls. Two balls are drawn without replacement. Probability both are red?', ['2/15', '4/25', '1/5', '3/15'], 0, 'C(4,2) / C(10,2) = 6 / 45 = 2/15.', ['(4/10)*(3/9) = 12/90 = 2/15'], 'Amazon'));
  out.push(mk(`APT-Q-${String(idx++).padStart(3, '0')}`, 'Probability', 'At Least One', 'hard', 'A and B independently solve a bug with probabilities 1/3 and 1/4. Probability the bug gets solved?', ['1/2', '7/12', '5/12', '1/12'], 0, '1 - P(both fail) = 1 - (2/3)*(3/4) = 1 - 1/2 = 1/2.', ['1 - (2/3)(3/4) = 1/2'], 'Microsoft'));
  out.push(mk(`APT-Q-${String(idx++).padStart(3, '0')}`, 'Probability', 'Conditional / Bayes', 'hard', 'Box 1 has 3 white, 2 black balls; Box 2 has 2 white, 3 black. A box is picked at random and a white ball drawn. Probability it came from Box 1?', ['3/5', '1/2', '2/5', '3/4'], 0, 'P(W|B1)=3/5, P(W|B2)=2/5 => (3/5) / (3/5 + 2/5) = 3/5.', ['Bayes: (0.5*0.6) / (0.5*0.6 + 0.5*0.4) = 3/5'], 'Google'));

  // 17. Permutation and Combination (6)
  addNum('Permutation and Combination', 'Word Arrangements', 'easy', 'How many distinct arrangements can be formed from the letters of the word "CODE"?', 24, [-6, 12, -12], '4 distinct letters => 4! = 24.', ['4! = 24'], 'TCS');
  addNum('Permutation and Combination', 'Committee Selection', 'easy', 'In how many ways can 3 students be chosen from a group of 7 students?', 35, [-5, 7, -14], 'C(7,3) = (7*6*5)/(3*2*1) = 35.', ['7*6*5 / 6 = 35'], 'Wipro');
  addNum('Permutation and Combination', 'Repeated Letters', 'medium', 'How many distinct permutations can be made using all letters of "APPLE"?', 60, [-12, 30, 60], '5! / 2! = 120 / 2 = 60.', ['5! / 2! = 60'], 'Infosys');
  addNum('Permutation and Combination', 'Vowels Together', 'medium', 'In how many ways can letters of "MATRIX" be arranged so that the vowels (A, I) are always together?', 240, [-40, 120, -120], 'Treat (AI) as 1 block => 5! * 2! = 120 * 2 = 240.', ['5! * 2! = 240'], 'Capgemini');
  addNum('Permutation and Combination', 'Digits Without Repetition', 'hard', 'How many 3-digit even numbers can be formed from {1, 2, 3, 4, 5} without repetition?', 24, [-4, 6, 12], 'Units place {2,4} (2 choices); remaining 4*3 = 12 choices => 2*12 = 24.', ['2 * 4 * 3 = 24'], 'Amazon');
  addNum('Permutation and Combination', 'Circular Seating', 'hard', 'In how many ways can 6 engineers sit around a round table if 2 specific engineers refuse to sit next to each other?', 72, [-12, 24, 48], 'Total = 5! = 120; together = 4!*2! = 48 => 120 - 48 = 72.', ['5! - 4!*2! = 120 - 48 = 72'], 'Microsoft');

  // 18. Mensuration (6)
  addNum('Mensuration', 'Rectangle Area & Perimeter', 'easy', 'A rectangle has perimeter 46 cm and length 15 cm. Find its area (cm^2).', 120, [-15, 15, -30], '2*(15+b) = 46 => b = 8. Area = 15 * 8 = 120.', ['b = 23-15 = 8', '15*8 = 120'], 'TCS');
  addNum('Mensuration', 'Circle Circumference', 'easy', 'Using pi = 22/7, find the area (cm^2) of a circle whose circumference is 88 cm.', 616, [-56, 44, -112], '2*(22/7)*r = 88 => r = 14. Area = (22/7)*14*14 = 616.', ['r = 14', '22/7 * 196 = 616'], 'Wipro');
  addNum('Mensuration', 'Cuboid Diagonal', 'medium', 'Find the length of the longest rod that fits inside a room of dimensions 12 m x 9 m x 8 m (in meters).', 17, [-2, 3, 4], 'sqrt(12^2 + 9^2 + 8^2) = sqrt(144+81+64) = sqrt(289) = 17.', ['sqrt(289) = 17'], 'Infosys');
  addNum('Mensuration', 'Cylinder Melting to Cone', 'medium', 'A solid metal cylinder of radius 6 cm and height 12 cm is melted into cones of radius 3 cm and height 4 cm. Number of cones?', 36, [-6, 12, -12], '(pi*36*12) / ((1/3)*pi*9*4) = 432 / 12 = 36.', ['Vol cyl / Vol cone = (36*12) / (3*4) = 36'], 'Accenture');
  addNum('Mensuration', 'Path Around Garden', 'hard', 'A rectangular lawn 30 m x 20 m is surrounded outside by a 2 m wide path. Find the area of the path (m^2).', 216, [-16, 24, -36], 'Outer = 34 * 24 = 816; Inner = 600; Path = 816 - 600 = 216.', ['34*24 - 30*20 = 216'], 'Cognizant');
  addNum('Mensuration', 'Sphere Percentage Increase', 'hard', 'If the radius of a sphere increases by 20%, by what percentage does its surface area increase?', 44, [-4, 6, 16], 'Surface area ~ r^2 => 1.2^2 = 1.44 => 44%.', ['20 + 20 + 400/100 = 44%'], 'Deloitte');

  // 19. Ages (6)
  addNum('Ages', 'Present Age Ratio', 'easy', 'Ratio of ages of A and B is 4:5 and sum is 54. Find A’s age.', 24, [-4, 6, -6], '4/9 * 54 = 24.', ['9 parts = 54 => 4 parts = 24'], 'TCS');
  addNum('Ages', 'Future Ratio', 'easy', 'A father is 3 times as old as his son. After 12 years, he will be twice as old. Find the son’s present age.', 12, [-2, 4, 6], '3x + 12 = 2(x + 12) => x = 12.', ['3x+12 = 2x+24 => x = 12'], 'Infosys');
  addNum('Ages', 'Past & Future', 'medium', '5 years ago, P was 3 times Q’s age. 10 years hence, P will be twice Q’s age. Find P’s present age.', 50, [-5, 10, -10], 'P-5 = 3(Q-5) and P+10 = 2(Q+10). Solving: Q=20, P=50.', ['P-3Q=-10, P-2Q=10 => Q=20, P=50'], 'Capgemini');
  addNum('Ages', 'Average Group Age', 'medium', 'The average age of 4 members in a study group is 25 years. When a 5th member joins, the average becomes 24 years. What is the new member’s age?', 20, [-4, 4, 5], '5*24 - 4*25 = 120 - 100 = 20.', ['120 - 100 = 20'], 'Wipro');
  addNum('Ages', 'Mother-Daughter Difference', 'hard', 'Sum of ages of mother and daughter is 60. 6 years ago, mother’s age was 5 times daughter’s age. Mother’s present age?', 46, [-4, 4, 6], 'M+D=60; M-6 = 5(D-6) => 60-D-6 = 5D-30 => 6D=84 => D=14 => M=46.', ['D=14, M=46'], 'Accenture');
  addNum('Ages', 'Product of Ages', 'hard', 'Difference between two siblings’ ages is 4 and product of their ages is 192. Find the sum of their ages.', 28, [-4, 4, 8], 'x(x+4) = 192 => 12 * 16 = 192 => sum = 28.', ['12 * 16 = 192 => 12+16 = 28'], 'Deloitte');

  // 20. HCF and LCM (6)
  addNum('HCF and LCM', 'Basic HCF & LCM', 'easy', 'The HCF and LCM of two numbers are 12 and 144. If one number is 36, find the other.', 48, [-12, 12, 24], 'Other = (12 * 144) / 36 = 48.', ['(12 * 144)/36 = 48'], 'TCS');
  addNum('HCF and LCM', 'LCM of Fractions', 'easy', 'Find the HCF of 36, 54, and 90.', 18, [-6, 9, -9], '36=2*18, 54=3*18, 90=5*18 => HCF = 18.', ['Common divisor = 18'], 'Wipro');
  addNum('HCF and LCM', 'Bell Rings Together', 'medium', 'Three traffic lights change every 24 s, 36 s, and 48 s. If they change together at 8:00:00 AM, after how many seconds do they next synchronize?', 144, [-24, 36, 48], 'LCM(24, 36, 48) = 144 seconds.', ['LCM(24,36,48) = 144'], 'Infosys');
  addNum('HCF and LCM', 'Same Remainder HCF', 'medium', 'Find the largest integer that divides 62, 132, and 237 leaving the same remainder in each case.', 35, [-5, 10, -15], 'HCF(132-62, 237-132, 237-62) = HCF(70, 105, 175) = 35.', ['HCF(70, 105, 175) = 35'], 'Cognizant');
  addNum('HCF and LCM', 'Least Multiple with Remainders', 'hard', 'Find the smallest positive integer which when divided by 12, 15, and 20 leaves remainders 7, 10, and 15 respectively.', 55, [-5, 10, 15], 'Constant diff = 5. LCM(12,15,20) - 5 = 60 - 5 = 55.', ['60 - 5 = 55'], 'Amazon');
  addNum('HCF and LCM', 'Pairs with Given HCF & Sum', 'hard', 'Sum of two positive integers is 105 and their HCF is 15. How many unordered pairs satisfy this?', 3, [-1, 1, 2], '15(a+b) = 105 => a+b = 7 with gcd(a,b)=1 => (1,6), (2,5), (3,4) = 3 pairs.', ['a+b=7 coprime pairs: (1,6),(2,5),(3,4) = 3'], 'Microsoft');

  return out;
}

export const APTITUDE_QUANT_BANK = buildQuantBank();
