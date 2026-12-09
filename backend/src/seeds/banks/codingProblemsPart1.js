import { makeCodingProblem } from './codingProblemsHelper.js';

const P = makeCodingProblem;

export const CODING_PROBLEMS_PART1 = [
  // ================= 1. ARRAYS (8) =================
  P({
    code: 'ARR-01', title: 'Maximum Element in Array', slug: 'max-element-in-array',
    topic: 'Arrays', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given an integer array of size N, find and print the largest element.',
    inputFormat: 'First line: N. Second line: N space-separated integers.',
    outputFormat: 'Single integer representing the maximum value.',
    constraints: ['1 <= N <= 10^5', '-10^9 <= A[i] <= 10^9'],
    examples: [{ input: '5\n3 9 2 14 7', output: '14', explanation: '14 is the largest value.' }],
    testCases: [
      { input: '5\n3 9 2 14 7', expectedOutput: '14', isHidden: false },
      { input: '3\n-10 -3 -20', expectedOutput: '-3', isHidden: false },
      { input: '1\n42', expectedOutput: '42', isHidden: true }
    ],
    hints: ['Track a running maximum initialized to the first element.'],
    editorial: 'Scan once updating maxVal = Math.max(maxVal, arr[i]).',
    companyTags: ['TCS', 'Wipro', 'Cognizant'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let m=a[1];for(let i=2;i<=n;i++)if(a[i]>m)m=a[i];console.log(m);`
  }),
  P({
    code: 'ARR-02', title: 'Second Largest Distinct Element', slug: 'second-largest-distinct',
    topic: 'Arrays', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Find the second largest distinct integer in an array. Print -1 if fewer than two distinct values exist.',
    inputFormat: 'First line: N. Second line: N integers.',
    outputFormat: 'Second largest distinct integer or -1.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n10 20 20 8 15', output: '15', explanation: 'Largest is 20, second largest distinct is 15.' }],
    testCases: [
      { input: '5\n10 20 20 8 15', expectedOutput: '15', isHidden: false },
      { input: '3\n5 5 5', expectedOutput: '-1', isHidden: false },
      { input: '4\n-5 -2 -9 -2', expectedOutput: '-5', isHidden: true }
    ],
    hints: ['Maintain firstMax and secondMax in a single pass.'],
    editorial: 'Track two variables initialized to -Infinity and skip duplicates of firstMax.',
    companyTags: ['TCS', 'Infosys', 'Accenture'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let f=-Infinity,s=-Infinity;for(let i=1;i<=n;i++){const x=a[i];if(x>f){s=f;f=x;}else if(x<f&&x>s){s=x;}}console.log(s===-Infinity?-1:s);`
  }),
  P({
    code: 'ARR-03', title: 'Rotate Array Right by K', slug: 'rotate-array-right-k',
    topic: 'Arrays', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given an array of N integers and K, rotate the array to the right by K steps.',
    inputFormat: 'First line: N K. Second line: N integers.',
    outputFormat: 'Space-separated rotated array.',
    constraints: ['1 <= N <= 10^5', '0 <= K <= 10^9'],
    examples: [{ input: '5 2\n1 2 3 4 5', output: '4 5 1 2 3', explanation: 'Shifted right twice.' }],
    testCases: [
      { input: '5 2\n1 2 3 4 5', expectedOutput: '4 5 1 2 3', isHidden: false },
      { input: '4 4\n10 20 30 40', expectedOutput: '10 20 30 40', isHidden: false },
      { input: '3 5\n7 8 9', expectedOutput: '8 9 7', isHidden: true }
    ],
    hints: ['Reduce K modulo N, then use the 3-reversal trick.'],
    editorial: 'Reverse entire array, reverse first K, reverse remaining N-K in O(N) time and O(1) space.',
    companyTags: ['Amazon', 'Microsoft', 'Capgemini'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1]%n;const arr=a.slice(2,2+n);const rev=(l,r)=>{while(l<r){[arr[l],arr[r]]=[arr[r],arr[l]];l++;r--;}};rev(0,n-1);rev(0,k-1);rev(k,n-1);console.log(arr.join(' '));`
  }),
  P({
    code: 'ARR-04', title: 'Move Zeros to End', slug: 'move-zeros-to-end',
    topic: 'Arrays', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Move all 0s in the array to the end while preserving the relative order of non-zero elements.',
    inputFormat: 'First line: N. Second line: N integers.',
    outputFormat: 'Modified space-separated array.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n0 1 0 3 12', output: '1 3 12 0 0', explanation: 'Non-zeros stay in order.' }],
    testCases: [
      { input: '5\n0 1 0 3 12', expectedOutput: '1 3 12 0 0', isHidden: false },
      { input: '3\n0 0 0', expectedOutput: '0 0 0', isHidden: true }
    ],
    hints: ['Maintain a write pointer for the next non-zero position.'],
    editorial: 'Compact non-zeros forward in one pass, then fill trailing slots with 0.',
    companyTags: ['TCS', 'Cognizant', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let w=0;for(let i=0;i<n;i++)if(arr[i]!==0){[arr[w],arr[i]]=[arr[i],arr[w]];w++;}console.log(arr.join(' '));`
  }),
  P({
    code: 'ARR-05', title: 'Maximum Subarray Sum (Kadane)', slug: 'maximum-subarray-sum',
    topic: 'Arrays', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Find the contiguous non-empty subarray with the largest sum and output that sum.',
    inputFormat: 'First line: N. Second line: N integers.',
    outputFormat: 'Single integer representing maximum subarray sum.',
    constraints: ['1 <= N <= 10^5', '-10^4 <= A[i] <= 10^4'],
    examples: [{ input: '9\n-2 1 -3 4 -1 2 1 -5 4', output: '6', explanation: 'Subarray [4,-1,2,1] sums to 6.' }],
    testCases: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6', isHidden: false },
      { input: '1\n5', expectedOutput: '5', isHidden: false },
      { input: '3\n-3 -1 -2', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['At each index, decide whether to extend the previous subarray or start fresh.'],
    editorial: 'Kadane’s algorithm tracks curr = max(x, curr + x) and best = max(best, curr).',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let cur=a[1],best=a[1];for(let i=2;i<=n;i++){cur=Math.max(a[i],cur+a[i]);best=Math.max(best,cur);}console.log(best);`
  }),
  P({
    code: 'ARR-06', title: 'Product of Array Except Self', slug: 'product-except-self',
    topic: 'Arrays', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Return an array where output[i] equals the product of all elements except nums[i], without using division.',
    inputFormat: 'First line: N. Second line: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['2 <= N <= 10^5'],
    examples: [{ input: '4\n1 2 3 4', output: '24 12 8 6', explanation: 'Prefix * suffix products.' }],
    testCases: [
      { input: '4\n1 2 3 4', expectedOutput: '24 12 8 6', isHidden: false },
      { input: '5\n-1 1 0 -3 3', expectedOutput: '0 0 9 0 0', isHidden: true }
    ],
    hints: ['Compute prefix products from left, then multiply suffix products from right.'],
    editorial: 'Two passes build prefix and suffix products in O(N) time.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft', 'Deloitte'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n),res=Array(n).fill(1);let p=1;for(let i=0;i<n;i++){res[i]=p;p*=arr[i];}let s=1;for(let i=n-1;i>=0;i--){res[i]*=s;s*=arr[i];}console.log(res.map(x=>x===0?0:x).join(' '));`
  }),
  P({
    code: 'ARR-07', title: 'Next Permutation', slug: 'next-permutation',
    topic: 'Arrays', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Rearrange numbers into the lexicographically next greater permutation. If none exists, print the smallest sorted order.',
    inputFormat: 'First line: N. Second line: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '3\n1 2 3', output: '1 3 2', explanation: 'Next lexicographical permutation.' }],
    testCases: [
      { input: '3\n1 2 3', expectedOutput: '1 3 2', isHidden: false },
      { input: '3\n3 2 1', expectedOutput: '1 2 3', isHidden: false },
      { input: '3\n1 1 5', expectedOutput: '1 5 1', isHidden: true }
    ],
    hints: ['Find the rightmost pivot where arr[i] < arr[i+1].'],
    editorial: 'Swap pivot with smallest larger element on the right, then reverse the suffix.',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let i=n-2;while(i>=0&&arr[i]>=arr[i+1])i--;if(i>=0){let j=n-1;while(arr[j]<=arr[i])j--;[arr[i],arr[j]]=[arr[j],arr[i]];}let l=i+1,r=n-1;while(l<r){[arr[l],arr[r]]=[arr[r],arr[l]];l++;r--;}console.log(arr.join(' '));`
  }),
  P({
    code: 'ARR-08', title: 'Trapping Rain Water', slug: 'trapping-rain-water',
    topic: 'Arrays', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Given N non-negative integers representing an elevation map where width of each bar is 1, compute how much water it can trap.',
    inputFormat: 'First line: N. Second line: N heights.',
    outputFormat: 'Total units of trapped water.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', output: '6', explanation: '6 units trapped in valleys.' }],
    testCases: [
      { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', expectedOutput: '6', isHidden: false },
      { input: '6\n4 2 0 3 2 5', expectedOutput: '9', isHidden: true }
    ],
    hints: ['Water at index i depends on min(maxLeft, maxRight) - height[i].'],
    editorial: 'Two-pointer scan maintains leftMax and rightMax in O(N) time and O(1) space.',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],h=a.slice(1,1+n);let l=0,r=n-1,lm=0,rm=0,ans=0;while(l<r){if(h[l]<h[r]){lm=Math.max(lm,h[l]);ans+=lm-h[l];l++;}else{rm=Math.max(rm,h[r]);ans+=rm-h[r];r--;}}console.log(ans);`
  }),

  // ================= 2. STRINGS (8) =================
  P({
    code: 'STR-01', title: 'Palindrome String Check', slug: 'palindrome-string-check',
    topic: 'Strings', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given a lowercase alphanumeric string S, print YES if it reads the same forward and backward, else NO.',
    inputFormat: 'Single string S.',
    outputFormat: 'YES or NO.',
    constraints: ['1 <= |S| <= 10^5'],
    examples: [{ input: 'racecar', output: 'YES', explanation: 'Symmetric characters.' }],
    testCases: [
      { input: 'racecar', expectedOutput: 'YES', isHidden: false },
      { input: 'hello', expectedOutput: 'NO', isHidden: true }
    ],
    hints: ['Compare characters from both ends moving inward.'],
    editorial: 'Two pointers from 0 and N-1 verify equality in O(N) time.',
    companyTags: ['TCS', 'Wipro'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();let l=0,r=s.length-1,ok=true;while(l<r){if(s[l]!==s[r]){ok=false;break;}l++;r--;}console.log(ok?'YES':'NO');`
  }),
  P({
    code: 'STR-02', title: 'Valid Anagram Pair', slug: 'valid-anagram-pair',
    topic: 'Strings', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given two lowercase strings A and B, print true if B is an anagram of A, otherwise false.',
    inputFormat: 'Two space-separated or newline-separated strings A and B.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |A|, |B| <= 10^5'],
    examples: [{ input: 'listen silent', output: 'true', explanation: 'Identical character counts.' }],
    testCases: [
      { input: 'listen silent', expectedOutput: 'true', isHidden: false },
      { input: 'rat car', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Use a 26-element frequency counter.'],
    editorial: 'Count occurrences in A, subtract for B, and ensure all counts equal 0.',
    companyTags: ['Infosys', 'Accenture', 'Amazon'],
    jsSolution: `const fs=require('fs');const [a,b]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);if(a.length!==b.length){console.log('false');process.exit(0);}const c=Array(26).fill(0);for(let i=0;i<a.length;i++){c[a.charCodeAt(i)-97]++;c[b.charCodeAt(i)-97]--;}console.log(c.every(x=>x===0)?'true':'false');`
  }),
  P({
    code: 'STR-03', title: 'Reverse Words in Sentence', slug: 'reverse-words-sentence',
    topic: 'Strings', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given a line of space-separated words, print the words in reverse order joined by single spaces.',
    inputFormat: 'Single line string.',
    outputFormat: 'Reversed word sequence.',
    constraints: ['1 <= length <= 10^4'],
    examples: [{ input: 'hello world from code', output: 'code from world hello', explanation: 'Order of words reversed.' }],
    testCases: [
      { input: 'hello world from code', expectedOutput: 'code from world hello', isHidden: false },
      { input: '  sky   is blue  ', expectedOutput: 'blue is sky', isHidden: true }
    ],
    hints: ['Split on whitespace and reverse the token array.'],
    editorial: 'Trim, split by /\\s+/, reverse, and join with single space.',
    space: 'O(N)',
    companyTags: ['Cognizant', 'Capgemini'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();console.log(s?s.split(/\\s+/).reverse().join(' '):'');`
  }),
  P({
    code: 'STR-04', title: 'Run-Length String Compression', slug: 'run-length-compression',
    topic: 'Strings', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Compress consecutive repeated characters by appending count if count > 1 (e.g., aaabbc -> a3b2c).',
    inputFormat: 'Single non-empty string S.',
    outputFormat: 'Compressed string.',
    constraints: ['1 <= |S| <= 10^5'],
    examples: [{ input: 'aaabbc', output: 'a3b2c', explanation: '3 a, 2 b, 1 c.' }],
    testCases: [
      { input: 'aaabbc', expectedOutput: 'a3b2c', isHidden: false },
      { input: 'abcd', expectedOutput: 'abcd', isHidden: true }
    ],
    hints: ['Count consecutive identical characters in one linear scan.'],
    editorial: 'Group runs and append char + (len > 1 ? len : "").',
    companyTags: ['TCS', 'Deloitte'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();let out='';for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j]===s[i])j++;out+=s[i]+(j-i>1?j-i:'');i=j;}console.log(out);`
  }),
  P({
    code: 'STR-05', title: 'Longest Common Prefix', slug: 'longest-common-prefix',
    topic: 'Strings', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given N strings, find their longest common prefix. Print NONE if there is no common prefix.',
    inputFormat: 'First line: N. Next N tokens: strings.',
    outputFormat: 'Longest common prefix or NONE.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '3\nflower flow flight', output: 'fl', explanation: 'All start with fl.' }],
    testCases: [
      { input: '3\nflower flow flight', expectedOutput: 'fl', isHidden: false },
      { input: '3\ndog racecar car', expectedOutput: 'NONE', isHidden: true }
    ],
    hints: ['Shrink candidate prefix while comparing with each string.'],
    editorial: 'Start with first string and trim until all others startWith it.',
    companyTags: ['Infosys', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(a[0]);let p=a[1]||'';for(let i=2;i<=n;i++){while(!a[i].startsWith(p)){p=p.slice(0,-1);if(!p)break;}}console.log(p||'NONE');`
  }),
  P({
    code: 'STR-06', title: 'Longest Palindromic Substring Length', slug: 'longest-palindromic-substring-len',
    topic: 'Strings', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given a string S, print the length of the longest palindromic substring in S.',
    inputFormat: 'Single string S.',
    outputFormat: 'Integer length.',
    constraints: ['1 <= |S| <= 2000'],
    examples: [{ input: 'babad', output: '3', explanation: 'bab or aba has length 3.' }],
    testCases: [
      { input: 'babad', expectedOutput: '3', isHidden: false },
      { input: 'cbbd', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Expand around every odd and even center.'],
    editorial: 'Expand around 2N-1 centers in O(N^2) time and O(1) space.',
    time: 'O(N^2)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();let best=1;const exp=(l,r)=>{while(l>=0&&r<s.length&&s[l]===s[r]){best=Math.max(best,r-l+1);l--;r++;}};for(let i=0;i<s.length;i++){exp(i,i);exp(i,i+1);}console.log(best);`
  }),
  P({
    code: 'STR-07', title: 'String Rotation Check', slug: 'string-rotation-check',
    topic: 'Strings', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given two strings S1 and S2, print YES if S2 is a rotation of S1, else NO.',
    inputFormat: 'Two space-separated strings S1 S2.',
    outputFormat: 'YES or NO.',
    constraints: ['1 <= |S1|, |S2| <= 10^5'],
    examples: [{ input: 'waterbottle erbottlewat', output: 'YES', explanation: 'erbottlewat is inside waterbottlewaterbottle.' }],
    testCases: [
      { input: 'waterbottle erbottlewat', expectedOutput: 'YES', isHidden: false },
      { input: 'abc acb', expectedOutput: 'NO', isHidden: true }
    ],
    hints: ['Check lengths and see if S2 appears inside S1 + S1.'],
    editorial: 'A rotation of S1 is always a substring of S1 + S1 when lengths match.',
    space: 'O(N)',
    companyTags: ['Accenture', 'Amazon'],
    jsSolution: `const fs=require('fs');const [a,b]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);console.log(a.length===b.length&&(a+a).includes(b)?'YES':'NO');`
  }),
  P({
    code: 'STR-08', title: 'KMP Pattern First Match Index', slug: 'kmp-pattern-first-match',
    topic: 'Strings', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Find the 0-based index of the first occurrence of pattern P in text T using linear-time matching, or -1 if absent.',
    inputFormat: 'Two strings T and P.',
    outputFormat: '0-based index or -1.',
    constraints: ['1 <= |P| <= |T| <= 10^5'],
    examples: [{ input: 'ababcabcabababd ababd', output: '10', explanation: 'Matches starting at index 10.' }],
    testCases: [
      { input: 'ababcabcabababd ababd', expectedOutput: '10', isHidden: false },
      { input: 'abcdef ghi', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['Build the Longest Prefix Suffix (LPS) table for P.'],
    editorial: 'KMP computes LPS in O(M) and scans text in O(N) without backtracking text index.',
    time: 'O(N + M)', space: 'O(M)',
    companyTags: ['Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const [t,p]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const lps=Array(p.length).fill(0);for(let i=1,len=0;i<p.length;){if(p[i]===p[len])lps[i++]=++len;else if(len)len=lps[len-1];else lps[i++]=0;}let i=0,j=0,ans=-1;while(i<t.length){if(t[i]===p[j]){i++;j++;if(j===p.length){ans=i-j;break;}}else if(j)j=lps[j-1];else i++;}console.log(ans);`
  }),

  // ================= 3. HASHING (7) =================
  P({
    code: 'HSH-01', title: 'Two Sum Indices', slug: 'two-sum-indices',
    topic: 'Hashing', difficulty: 'easy', roadmapTier: 'intermediate', isDailyChallenge: true,
    statement: 'Given N integers and target K, print the 0-based indices of the two numbers summing to K.',
    inputFormat: 'Line 1: N. Line 2: N integers. Line 3: K.',
    outputFormat: 'Two space-separated 0-based indices.',
    constraints: ['2 <= N <= 10^5', 'Exactly one valid pair exists.'],
    examples: [{ input: '4\n2 7 11 15\n9', output: '0 1', explanation: '2 + 7 = 9.' }],
    testCases: [
      { input: '4\n2 7 11 15\n9', expectedOutput: '0 1', isHidden: false },
      { input: '3\n3 2 4\n6', expectedOutput: '1 2', isHidden: false },
      { input: '2\n3 3\n6', expectedOutput: '0 1', isHidden: true }
    ],
    hints: ['Store value -> index in a hash map while scanning.'],
    editorial: 'Check if (target - nums[i]) already exists in map in O(1) average lookup.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Google', 'TCS'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],t=a[n+1],m=new Map();for(let i=1;i<=n;i++){const need=t-a[i];if(m.has(need)){console.log(m.get(need)+' '+(i-1));break;}m.set(a[i],i-1);}`
  }),
  P({
    code: 'HSH-02', title: 'First Non-Repeating Character Index', slug: 'first-unique-char-index',
    topic: 'Hashing', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Find the 0-based index of the first non-repeating character in string S, or -1 if none exists.',
    inputFormat: 'Single string S.',
    outputFormat: 'Integer index or -1.',
    constraints: ['1 <= |S| <= 10^5'],
    examples: [{ input: 'leetcode', output: '0', explanation: 'l appears once.' }],
    testCases: [
      { input: 'leetcode', expectedOutput: '0', isHidden: false },
      { input: 'aabb', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['Count character frequencies first, then scan left-to-right.'],
    editorial: 'Two linear passes over S with a frequency map.',
    companyTags: ['Infosys', 'Amazon'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();const m=new Map();for(const c of s)m.set(c,(m.get(c)||0)+1);let ans=-1;for(let i=0;i<s.length;i++)if(m.get(s[i])===1){ans=i;break;}console.log(ans);`
  }),
  P({
    code: 'HSH-03', title: 'Majority Element (> N/2)', slug: 'majority-element-half',
    topic: 'Hashing', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Find the element that appears strictly more than floor(N/2) times (guaranteed to exist).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Majority integer.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '7\n2 2 1 1 1 2 2', output: '2', explanation: '2 appears 4 times.' }],
    testCases: [
      { input: '7\n2 2 1 1 1 2 2', expectedOutput: '2', isHidden: false },
      { input: '3\n3 2 3', expectedOutput: '3', isHidden: true }
    ],
    hints: ['Boyer-Moore Voting Algorithm solves this in O(1) space.'],
    editorial: 'Track candidate and count; decrement on mismatch and switch when count reaches 0.',
    companyTags: ['TCS', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let cand=0,cnt=0;for(let i=1;i<=n;i++){if(cnt===0)cand=a[i];cnt+=(a[i]===cand?1:-1);}console.log(cand);`
  }),
  P({
    code: 'HSH-04', title: 'Subarray Sum Equals K Count', slug: 'subarray-sum-equals-k',
    topic: 'Hashing', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Count the total number of contiguous subarrays whose sum equals K (integers may be negative).',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Total count.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '3 2\n1 1 1', output: '2', explanation: '[1,1] at start and end.' }],
    testCases: [
      { input: '3 2\n1 1 1', expectedOutput: '2', isHidden: false },
      { input: '4 0\n1 -1 1 -1', expectedOutput: '4', isHidden: true }
    ],
    hints: ['Store prefix sum frequencies in a map initialized with {0: 1}.'],
    editorial: 'At prefix sum S, add freq[S - K] to answer and increment freq[S].',
    space: 'O(N)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1];const m=new Map([[0,1]]);let s=0,ans=0;for(let i=2;i<2+n;i++){s+=a[i];ans+=(m.get(s-k)||0);m.set(s,(m.get(s)||0)+1);}console.log(ans);`
  }),
  P({
    code: 'HSH-05', title: 'Longest Consecutive Sequence', slug: 'longest-consecutive-sequence',
    topic: 'Hashing', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given an unsorted array of integers, find the length of the longest consecutive elements sequence in O(N) average time.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Integer length.',
    constraints: ['0 <= N <= 10^5'],
    examples: [{ input: '6\n100 4 200 1 3 2', output: '4', explanation: 'Sequence 1,2,3,4 has length 4.' }],
    testCases: [
      { input: '6\n100 4 200 1 3 2', expectedOutput: '4', isHidden: false },
      { input: '5\n9 1 4 7 3', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Only start counting upward from x when (x - 1) is NOT in the Set.'],
    editorial: 'Each number is visited at most twice across the entire Set scan.',
    space: 'O(N)',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],set=new Set(a.slice(1,1+n));let best=0;for(const x of set){if(!set.has(x-1)){let len=1;while(set.has(x+len))len++;best=Math.max(best,len);}}console.log(best);`
  }),
  P({
    code: 'HSH-06', title: 'Group Anagrams Count of Groups', slug: 'group-anagrams-count',
    topic: 'Hashing', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N lowercase words, group anagrams together and print the number of distinct anagram groups.',
    inputFormat: 'Line 1: N. Followed by N words.',
    outputFormat: 'Integer count of distinct anagram groups.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '6\neat tea tan ate nat bat', output: '3', explanation: '[eat,tea,ate], [tan,nat], [bat].' }],
    testCases: [
      { input: '6\neat tea tan ate nat bat', expectedOutput: '3', isHidden: false },
      { input: '2\na b', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Map each word to its canonical sorted-character or frequency signature.'],
    editorial: 'Insert canonical keys into a Set and print set.size.',
    time: 'O(N * K log K)', space: 'O(N * K)',
    companyTags: ['Amazon', 'Deloitte'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(a[0]),set=new Set();for(let i=1;i<=n;i++)set.add(a[i].split('').sort().join(''));console.log(set.size);`
  }),
  P({
    code: 'HSH-07', title: 'Count Distinct Elements in Every Window', slug: 'distinct-elements-window',
    topic: 'Hashing', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Given N integers and window size K, print the count of distinct integers in each contiguous window of size K.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Space-separated distinct counts.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '7 4\n1 2 1 3 4 2 3', output: '3 4 4 3', explanation: 'Window distinct counts.' }],
    testCases: [
      { input: '7 4\n1 2 1 3 4 2 3', expectedOutput: '3 4 4 3', isHidden: false },
      { input: '4 2\n4 4 4 4', expectedOutput: '1 1 1', isHidden: true }
    ],
    hints: ['Maintain a frequency Map as the window slides right.'],
    editorial: 'Delete keys whose count drops to 0 so map.size directly gives distinct count.',
    space: 'O(K)',
    companyTags: ['Microsoft', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n),m=new Map(),res=[];for(let i=0;i<n;i++){m.set(arr[i],(m.get(arr[i])||0)+1);if(i>=k){const old=arr[i-k];if(m.get(old)===1)m.delete(old);else m.set(old,m.get(old)-1);}if(i>=k-1)res.push(m.size);}console.log(res.join(' '));`
  }),

  // ================= 4. TWO POINTERS (7) =================
  P({
    code: 'TP-01', title: 'Two Sum in Sorted Array', slug: 'two-sum-sorted-array',
    topic: 'Two Pointers', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given a 1-indexed sorted array and target T, print 1-based indices of two elements summing to T, or -1.',
    inputFormat: 'Line 1: N T. Line 2: N sorted integers.',
    outputFormat: 'Two 1-based indices or -1.',
    constraints: ['2 <= N <= 10^5'],
    examples: [{ input: '4 9\n2 7 11 15', output: '1 2', explanation: '2 + 7 = 9.' }],
    testCases: [
      { input: '4 9\n2 7 11 15', expectedOutput: '1 2', isHidden: false },
      { input: '3 10\n1 2 3', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['Start pointers at left=0 and right=N-1.'],
    editorial: 'If sum > target decrement right, if sum < target increment left.',
    companyTags: ['TCS', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],t=a[1],arr=a.slice(2,2+n);let l=0,r=n-1,ans='-1';while(l<r){const s=arr[l]+arr[r];if(s===t){ans=(l+1)+' '+(r+1);break;}if(s<t)l++;else r--;}console.log(ans);`
  }),
  P({
    code: 'TP-02', title: 'Remove Duplicates from Sorted Array', slug: 'remove-duplicates-sorted',
    topic: 'Two Pointers', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given a sorted array of N integers, print the count of unique elements after deduplicating in-place.',
    inputFormat: 'Line 1: N. Line 2: N sorted integers.',
    outputFormat: 'Single integer count of unique elements.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n1 1 2 2 3', output: '3', explanation: 'Unique elements: 1, 2, 3.' }],
    testCases: [
      { input: '5\n1 1 2 2 3', expectedOutput: '3', isHidden: false },
      { input: '4\n7 7 7 7', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Slow pointer tracks last unique index.'],
    editorial: 'Advance slow pointer only when arr[fast] !== arr[slow].',
    companyTags: ['Infosys', 'Cognizant'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let w=1;for(let i=1;i<n;i++)if(arr[i]!==arr[w-1])arr[w++]=arr[i];console.log(n?w:0);`
  }),
  P({
    code: 'TP-03', title: 'Squares of a Sorted Array', slug: 'squares-sorted-array',
    topic: 'Two Pointers', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given a sorted array (possibly with negative integers), print the squares of each number sorted in non-decreasing order.',
    inputFormat: 'Line 1: N. Line 2: N sorted integers.',
    outputFormat: 'N space-separated squared integers.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n-4 -1 0 3 10', output: '0 1 9 16 100', explanation: 'Squares sorted.' }],
    testCases: [
      { input: '5\n-4 -1 0 3 10', expectedOutput: '0 1 9 16 100', isHidden: false },
      { input: '3\n-7 -3 2', expectedOutput: '4 9 49', isHidden: true }
    ],
    hints: ['Largest squares lie at the two ends of the sorted array.'],
    editorial: 'Fill output from back using two pointers comparing |arr[l]| and |arr[r]|.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Accenture'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n),res=Array(n);let l=0,r=n-1,k=n-1;while(l<=r){if(Math.abs(arr[l])>Math.abs(arr[r])){res[k--]=arr[l]*arr[l];l++;}else{res[k--]=arr[r]*arr[r];r--;}}console.log(res.join(' '));`
  }),
  P({
    code: 'TP-04', title: 'Container With Most Water', slug: 'container-most-water',
    topic: 'Two Pointers', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N vertical line heights, find two lines that together with the x-axis form a container holding the most water.',
    inputFormat: 'Line 1: N. Line 2: N heights.',
    outputFormat: 'Maximum water area.',
    constraints: ['2 <= N <= 10^5'],
    examples: [{ input: '9\n1 8 6 2 5 4 8 3 7', output: '49', explanation: 'Lines at index 1 (8) and 8 (7) give min(8,7)*7=49.' }],
    testCases: [
      { input: '9\n1 8 6 2 5 4 8 3 7', expectedOutput: '49', isHidden: false },
      { input: '2\n1 1', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Always move the pointer pointing to the shorter line inward.'],
    editorial: 'Moving the taller line inward can never increase area because width shrinks and height is capped by the shorter line.',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],h=a.slice(1,1+n);let l=0,r=n-1,best=0;while(l<r){best=Math.max(best,Math.min(h[l],h[r])*(r-l));if(h[l]<h[r])l++;else r--;}console.log(best);`
  }),
  P({
    code: 'TP-05', title: 'Sort 0s, 1s, and 2s (Dutch National Flag)', slug: 'sort-colors-dnf',
    topic: 'Two Pointers', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Sort an array containing only 0, 1, and 2 in-place in a single pass.',
    inputFormat: 'Line 1: N. Line 2: N integers from {0,1,2}.',
    outputFormat: 'Sorted integers.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '6\n2 0 2 1 1 0', output: '0 0 1 1 2 2', explanation: 'Three-way partition.' }],
    testCases: [
      { input: '6\n2 0 2 1 1 0', expectedOutput: '0 0 1 1 2 2', isHidden: false },
      { input: '3\n2 0 1', expectedOutput: '0 1 2', isHidden: true }
    ],
    hints: ['Use low, mid, and high pointers.'],
    editorial: 'Swap 0s to low, skip 1s, swap 2s to high without advancing mid.',
    companyTags: ['Amazon', 'Microsoft', 'TCS'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let l=0,m=0,h=n-1;while(m<=h){if(arr[m]===0){[arr[l],arr[m]]=[arr[m],arr[l]];l++;m++;}else if(arr[m]===1){m++;}else{[arr[m],arr[h]]=[arr[h],arr[m]];h--;}}console.log(arr.join(' '));`
  }),
  P({
    code: 'TP-06', title: 'Count Unique Triplets Summing to Zero (3Sum)', slug: 'three-sum-count',
    topic: 'Two Pointers', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N integers, print the count of unique triplets (a, b, c) such that a + b + c == 0.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Count of unique zero-sum triplets.',
    constraints: ['3 <= N <= 3000'],
    examples: [{ input: '6\n-1 0 1 2 -1 -4', output: '2', explanation: '[-1,-1,2] and [-1,0,1].' }],
    testCases: [
      { input: '6\n-1 0 1 2 -1 -4', expectedOutput: '2', isHidden: false },
      { input: '3\n0 0 0', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Sort first, fix one number, then run Two Pointers while skipping duplicates.'],
    editorial: 'O(N^2) sorted scan with duplicate skipping.',
    time: 'O(N^2)',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n).sort((x,y)=>x-y);let cnt=0;for(let i=0;i<n-2;i++){if(i>0&&arr[i]===arr[i-1])continue;let l=i+1,r=n-1;while(l<r){const s=arr[i]+arr[l]+arr[r];if(s===0){cnt++;while(l<r&&arr[l]===arr[l+1])l++;while(l<r&&arr[r]===arr[r-1])r--;l++;r--;}else if(s<0)l++;else r--;}}console.log(cnt);`
  }),
  P({
    code: 'TP-07', title: 'Merge Two Sorted Arrays Without Extra Space Output', slug: 'merge-two-sorted-arrays',
    topic: 'Two Pointers', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Given two sorted arrays of sizes N and M, merge them into a single sorted sequence in O(N + M) time.',
    inputFormat: 'Line 1: N M. Line 2: N sorted ints. Line 3: M sorted ints.',
    outputFormat: 'N + M sorted integers.',
    constraints: ['1 <= N, M <= 10^5'],
    examples: [{ input: '3 3\n1 3 5\n2 4 6', output: '1 2 3 4 5 6', explanation: 'Linear merge.' }],
    testCases: [
      { input: '3 3\n1 3 5\n2 4 6', expectedOutput: '1 2 3 4 5 6', isHidden: false },
      { input: '2 2\n10 20\n1 2', expectedOutput: '1 2 10 20', isHidden: true }
    ],
    hints: ['Use two pointers comparing front elements of both arrays.'],
    editorial: 'Standard linear merge step of Merge Sort.',
    time: 'O(N + M)', space: 'O(N + M)',
    companyTags: ['Microsoft', 'Capgemini'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],m=a[1],A=a.slice(2,2+n),B=a.slice(2+n,2+n+m),out=[];let i=0,j=0;while(i<n&&j<m){if(A[i]<=B[j])out.push(A[i++]);else out.push(B[j++]);}while(i<n)out.push(A[i++]);while(j<m)out.push(B[j++]);console.log(out.join(' '));`
  }),

  // ================= 5. SLIDING WINDOW (7) =================
  P({
    code: 'SW-01', title: 'Maximum Sum Subarray of Size K', slug: 'max-sum-subarray-k',
    topic: 'Sliding Window', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given N integers and window size K, find the maximum sum of any contiguous subarray of size K.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Maximum window sum.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '6 3\n2 1 5 1 3 2', output: '9', explanation: 'Subarray [5,1,3] has sum 9.' }],
    testCases: [
      { input: '6 3\n2 1 5 1 3 2', expectedOutput: '9', isHidden: false },
      { input: '4 2\n-5 -2 -1 -8', expectedOutput: '-3', isHidden: true }
    ],
    hints: ['Add incoming right element and subtract outgoing left element.'],
    editorial: 'Fixed-size sliding window achieves O(N) time and O(1) space.',
    companyTags: ['TCS', 'Infosys'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n);let sum=0;for(let i=0;i<k;i++)sum+=arr[i];let best=sum;for(let i=k;i<n;i++){sum+=arr[i]-arr[i-k];best=Math.max(best,sum);}console.log(best);`
  }),
  P({
    code: 'SW-02', title: 'Longest Substring Without Repeating Characters', slug: 'longest-unique-substring',
    topic: 'Sliding Window', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given a string S, find the length of the longest substring without repeating characters.',
    inputFormat: 'Single string S.',
    outputFormat: 'Integer length.',
    constraints: ['1 <= |S| <= 10^5'],
    examples: [{ input: 'abcabcbb', output: '3', explanation: 'abc has length 3.' }],
    testCases: [
      { input: 'abcabcbb', expectedOutput: '3', isHidden: false },
      { input: 'bbbbb', expectedOutput: '1', isHidden: false },
      { input: 'pwwkew', expectedOutput: '3', isHidden: true }
    ],
    hints: ['Jump left pointer past lastSeen[ch] + 1 on duplicate.'],
    editorial: 'Maintain last seen index in a Map; O(N) single pass.',
    space: 'O(min(N, Alphabet))',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();const last=new Map();let l=0,best=0;for(let r=0;r<s.length;r++){if(last.has(s[r])&&last.get(s[r])>=l)l=last.get(s[r])+1;last.set(s[r],r);best=Math.max(best,r-l+1);}console.log(best);`
  }),
  P({
    code: 'SW-03', title: 'Minimum Size Subarray Sum >= Target', slug: 'min-size-subarray-sum',
    topic: 'Sliding Window', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given positive integers and target S, find the minimal length of a contiguous subarray whose sum >= S, or 0 if none exists.',
    inputFormat: 'Line 1: N S. Line 2: N positive integers.',
    outputFormat: 'Minimum subarray length or 0.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '6 7\n2 3 1 2 4 3', output: '2', explanation: '[4,3] has length 2.' }],
    testCases: [
      { input: '6 7\n2 3 1 2 4 3', expectedOutput: '2', isHidden: false },
      { input: '3 100\n1 2 3', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Expand right to satisfy sum >= S, then shrink left as much as possible.'],
    editorial: 'Variable sliding window works because all elements are positive.',
    companyTags: ['Amazon', 'Deloitte'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],t=a[1],arr=a.slice(2,2+n);let l=0,sum=0,best=Infinity;for(let r=0;r<n;r++){sum+=arr[r];while(sum>=t){best=Math.min(best,r-l+1);sum-=arr[l++];}}console.log(best===Infinity?0:best);`
  }),
  P({
    code: 'SW-04', title: 'Max Consecutive Ones with K Flips', slug: 'max-consecutive-ones-k',
    topic: 'Sliding Window', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given a binary array and K, return the maximum number of consecutive 1s if you can flip at most K 0s.',
    inputFormat: 'Line 1: N K. Line 2: N bits (0/1).',
    outputFormat: 'Maximum consecutive 1s length.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '11 2\n1 1 1 0 0 0 1 1 1 1 0', output: '6', explanation: 'Flip two 0s at indices 5 and 10.' }],
    testCases: [
      { input: '11 2\n1 1 1 0 0 0 1 1 1 1 0', expectedOutput: '6', isHidden: false },
      { input: '5 0\n0 1 1 0 1', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Keep zeroCount inside the window <= K.'],
    editorial: 'Expand right; while zeros > K shrink left.',
    companyTags: ['Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n);let l=0,z=0,best=0;for(let r=0;r<n;r++){if(arr[r]===0)z++;while(z>k){if(arr[l]===0)z--;l++;}best=Math.max(best,r-l+1);}console.log(best);`
  }),
  P({
    code: 'SW-05', title: 'Find All Anagram Start Indices', slug: 'find-all-anagrams-indices',
    topic: 'Sliding Window', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given text S and pattern P, print all 0-based start indices of P’s anagrams in S, or NONE.',
    inputFormat: 'Two strings S and P.',
    outputFormat: 'Space-separated indices or NONE.',
    constraints: ['1 <= |P| <= |S| <= 10^5'],
    examples: [{ input: 'cbaebabacd abc', output: '0 6', explanation: 'cba at 0 and bac at 6.' }],
    testCases: [
      { input: 'cbaebabacd abc', expectedOutput: '0 6', isHidden: false },
      { input: 'abab ab', expectedOutput: '0 1 2', isHidden: true }
    ],
    hints: ['Fixed window of length |P| comparing 26-letter frequency arrays.'],
    editorial: 'Maintain matched count across 26 characters in O(N) time.',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const [s,p]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);if(p.length>s.length){console.log('NONE');process.exit(0);}const pc=Array(26).fill(0),sc=Array(26).fill(0),res=[];for(let i=0;i<p.length;i++){pc[p.charCodeAt(i)-97]++;sc[s.charCodeAt(i)-97]++;}const eq=()=>pc.every((v,i)=>v===sc[i]);if(eq())res.push(0);for(let i=p.length;i<s.length;i++){sc[s.charCodeAt(i)-97]++;sc[s.charCodeAt(i-p.length)-97]--;if(eq())res.push(i-p.length+1);}console.log(res.length?res.join(' '):'NONE');`
  }),
  P({
    code: 'SW-06', title: 'Longest Repeating Character Replacement', slug: 'longest-char-replacement',
    topic: 'Sliding Window', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given an uppercase string S and integer K, find the longest substring containing the same letter after at most K replacements.',
    inputFormat: 'String S and integer K.',
    outputFormat: 'Maximum substring length.',
    constraints: ['1 <= |S| <= 10^5'],
    examples: [{ input: 'AABABBA 1', output: '4', explanation: 'Replace one A in AABA or one B in ABBA.' }],
    testCases: [
      { input: 'AABABBA 1', expectedOutput: '4', isHidden: false },
      { input: 'ABAB 2', expectedOutput: '4', isHidden: true }
    ],
    hints: ['Window is valid when (windowLen - maxFreqInWindow) <= K.'],
    editorial: 'Track maxFreq in window; shrink left by 1 when replacements exceed K.',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const [s,ks]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const k=Number(ks),c=Array(26).fill(0);let l=0,mf=0,best=0;for(let r=0;r<s.length;r++){const idx=s.charCodeAt(r)-65;c[idx]++;mf=Math.max(mf,c[idx]);while(r-l+1-mf>k){c[s.charCodeAt(l)-65]--;l++;}best=Math.max(best,r-l+1);}console.log(best);`
  }),
  P({
    code: 'SW-07', title: 'Sliding Window Maximum', slug: 'sliding-window-maximum',
    topic: 'Sliding Window', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given N integers and window size K, output the maximum element in each sliding window of size K in O(N) time.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Space-separated window maximums.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '8 3\n1 3 -1 -3 5 3 6 7', output: '3 3 5 5 6 7', explanation: 'Monotonic decreasing deque.' }],
    testCases: [
      { input: '8 3\n1 3 -1 -3 5 3 6 7', expectedOutput: '3 3 5 5 6 7', isHidden: false },
      { input: '3 1\n4 2 9', expectedOutput: '4 2 9', isHidden: true }
    ],
    hints: ['Maintain a monotonic decreasing deque of indices.'],
    editorial: 'Pop out-of-window front and smaller back elements so deque front is always max.',
    space: 'O(K)',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n),dq=[],res=[];let head=0;for(let i=0;i<n;i++){if(head<dq.length&&dq[head]<=i-k)head++;while(head<dq.length&&arr[dq[dq.length-1]]<=arr[i])dq.pop();dq.push(i);if(i>=k-1)res.push(arr[dq[head]]);}console.log(res.join(' '));`
  }),

  // ================= 6. BINARY SEARCH (8) =================
  P({
    code: 'BS-01', title: 'Classic Binary Search', slug: 'classic-binary-search',
    topic: 'Binary Search', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given a sorted array of N distinct integers and target X, print the 0-based index of X or -1.',
    inputFormat: 'Line 1: N X. Line 2: N sorted integers.',
    outputFormat: 'Index or -1.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '6 9\n-1 0 3 5 9 12', output: '4', explanation: '9 is at index 4.' }],
    testCases: [
      { input: '6 9\n-1 0 3 5 9 12', expectedOutput: '4', isHidden: false },
      { input: '4 2\n1 3 5 7', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['Halve the search interval each step.'],
    editorial: 'Use mid = l + ((r - l) >> 1) in O(log N) time.',
    time: 'O(log N)',
    companyTags: ['TCS', 'Infosys', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],x=a[1],arr=a.slice(2,2+n);let l=0,r=n-1,ans=-1;while(l<=r){const m=l+((r-l)>>1);if(arr[m]===x){ans=m;break;}if(arr[m]<x)l=m+1;else r=m-1;}console.log(ans);`
  }),
  P({
    code: 'BS-02', title: 'Binary Search Lower Bound', slug: 'binary-search-lower-bound',
    topic: 'Binary Search', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given a sorted array of N integers and target X, print the smallest index i where arr[i] >= X, or -1 if none exists.',
    inputFormat: 'Line 1: N. Line 2: N sorted ints. Line 3: X.',
    outputFormat: 'Smallest valid index or -1.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n1 3 5 7 9\n6', output: '3', explanation: 'arr[3] = 7 is first >= 6.' }],
    testCases: [
      { input: '5\n1 3 5 7 9\n6', expectedOutput: '3', isHidden: false },
      { input: '4\n2 4 6 8\n10', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['Save mid as candidate answer and continue searching left when arr[mid] >= X.'],
    editorial: 'Standard lower bound binary search in O(log N).',
    time: 'O(log N)',
    companyTags: ['Amazon', 'Cognizant'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],x=a[n+1],arr=a.slice(1,1+n);let l=0,r=n-1,ans=-1;while(l<=r){const m=l+((r-l)>>1);if(arr[m]>=x){ans=m;r=m-1;}else l=m+1;}console.log(ans);`
  }),
  P({
    code: 'BS-03', title: 'Integer Square Root Floor', slug: 'integer-sqrt-floor',
    topic: 'Binary Search', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given a non-negative integer N, compute floor(sqrt(N)) using binary search without built-in sqrt.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Floor of square root.',
    constraints: ['0 <= N <= 10^12'],
    examples: [{ input: '8', output: '2', explanation: 'sqrt(8) = 2.828 -> 2.' }],
    testCases: [
      { input: '8', expectedOutput: '2', isHidden: false },
      { input: '16', expectedOutput: '4', isHidden: false },
      { input: '0', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Binary search in [0, min(N, 10^6)] checking mid * mid <= N.'],
    editorial: 'Use BigInt or 64-bit safe arithmetic for mid*mid.',
    time: 'O(log N)',
    companyTags: ['TCS', 'Accenture'],
    jsSolution: `const fs=require('fs');const n=BigInt(fs.readFileSync(0,'utf8').trim());let l=0n,r=n,ans=0n;while(l<=r){const m=(l+r)/2n;if(m*m<=n){ans=m;l=m+1n;}else r=m-1n;}console.log(ans.toString());`
  }),
  P({
    code: 'BS-04', title: 'Search in Rotated Sorted Array', slug: 'search-rotated-sorted',
    topic: 'Binary Search', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given a rotated sorted array of distinct integers and target X, find X’s index or -1 in O(log N) time.',
    inputFormat: 'Line 1: N X. Line 2: N integers.',
    outputFormat: 'Index or -1.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '7 0\n4 5 6 7 0 1 2', output: '4', explanation: '0 is at index 4.' }],
    testCases: [
      { input: '7 0\n4 5 6 7 0 1 2', expectedOutput: '4', isHidden: false },
      { input: '7 3\n4 5 6 7 0 1 2', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['At least one half [l..mid] or [mid..r] is always strictly sorted.'],
    editorial: 'Check which half is sorted and determine whether target lies within its bounds.',
    time: 'O(log N)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],x=a[1],arr=a.slice(2,2+n);let l=0,r=n-1,ans=-1;while(l<=r){const m=l+((r-l)>>1);if(arr[m]===x){ans=m;break;}if(arr[l]<=arr[m]){if(x>=arr[l]&&x<arr[m])r=m-1;else l=m+1;}else{if(x>arr[m]&&x<=arr[r])l=m+1;else r=m-1;}}console.log(ans);`
  }),
  P({
    code: 'BS-05', title: 'Find Peak Element Index', slug: 'find-peak-element',
    topic: 'Binary Search', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'A peak element is strictly greater than its neighbors (assume arr[-1] = arr[N] = -Infinity). Print any valid peak index.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Valid peak 0-based index.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n1 2 3 1', output: '2', explanation: '3 > 2 and 3 > 1.' }],
    testCases: [
      { input: '4\n1 2 3 1', expectedOutput: '2', isHidden: false },
      { input: '1\n10', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Move toward the side where arr[mid] < arr[mid + 1].'],
    editorial: 'Ascending slope guarantees a peak ahead in O(log N).',
    time: 'O(log N)',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let l=0,r=n-1;while(l<r){const m=l+((r-l)>>1);if(arr[m]<arr[m+1])l=m+1;else r=m;}console.log(l);`
  }),
  P({
    code: 'BS-06', title: 'Koko Eating Bananas (Minimum Speed)', slug: 'koko-eating-bananas',
    topic: 'Binary Search', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N piles and H hours, find the minimum integer eating speed K (bananas/hour) so all piles finish within H hours.',
    inputFormat: 'Line 1: N H. Line 2: N pile sizes.',
    outputFormat: 'Minimum speed K.',
    constraints: ['1 <= N <= 10^4', 'N <= H <= 10^9'],
    examples: [{ input: '4 8\n3 6 7 11', output: '4', explanation: 'At speed 4, hours = 1+2+2+3 = 8.' }],
    testCases: [
      { input: '4 8\n3 6 7 11', expectedOutput: '4', isHidden: false },
      { input: '5 5\n30 11 23 4 20', expectedOutput: '30', isHidden: true }
    ],
    hints: ['Binary search on answer K in [1, max(piles)].'],
    editorial: 'Monotonic feasibility check hours(K) <= H.',
    time: 'O(N log maxPile)',
    companyTags: ['Amazon', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],h=a[1],p=a.slice(2,2+n);let l=1,r=Math.max(...p),ans=r;while(l<=r){const m=l+((r-l)>>1);let hrs=0;for(const x of p)hrs+=Math.ceil(x/m);if(hrs<=h){ans=m;r=m-1;}else l=m+1;}console.log(ans);`
  }),
  P({
    code: 'BS-07', title: 'Aggressive Cows / Max Minimum Distance', slug: 'aggressive-cows-distance',
    topic: 'Binary Search', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Place K cows in N stall positions such that the minimum distance between any two cows is maximized.',
    inputFormat: 'Line 1: N K. Line 2: N stall positions.',
    outputFormat: 'Largest possible minimum distance.',
    constraints: ['2 <= K <= N <= 10^5'],
    examples: [{ input: '5 3\n1 2 8 4 9', output: '3', explanation: 'Place cows at 1, 4, 8 or 1, 4, 9.' }],
    testCases: [
      { input: '5 3\n1 2 8 4 9', expectedOutput: '3', isHidden: false },
      { input: '3 2\n1 5 10', expectedOutput: '9', isHidden: true }
    ],
    hints: ['Sort stalls and binary search on minimum separation D.'],
    editorial: 'Greedy placement checks whether K cows fit with gap >= D.',
    time: 'O(N log Range)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],pos=a.slice(2,2+n).sort((x,y)=>x-y);const can=d=>{let c=1,last=pos[0];for(let i=1;i<n;i++)if(pos[i]-last>=d){c++;last=pos[i];}return c>=k;};let l=1,r=pos[n-1]-pos[0],ans=1;while(l<=r){const m=l+((r-l)>>1);if(can(m)){ans=m;l=m+1;}else r=m-1;}console.log(ans);`
  }),
  P({
    code: 'BS-08', title: 'Median of Two Sorted Arrays', slug: 'median-two-sorted-arrays',
    topic: 'Binary Search', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given two sorted arrays of sizes N and M, print their combined median formatted to 1 decimal place (or integer if exact .0? Print with 1 decimal like 2.5 or 2.0? Print Number(median.toFixed(1)) or exact number). Let output format be standard decimal/integer: e.g. 2.5 or 2.',
    inputFormat: 'Line 1: N M. Line 2: N sorted ints. Line 3: M sorted ints.',
    outputFormat: 'Median number.',
    constraints: ['1 <= N + M <= 10^5'],
    examples: [{ input: '2 1\n1 3\n2', output: '2', explanation: 'Merged [1,2,3] -> 2.' }],
    testCases: [
      { input: '2 1\n1 3\n2', expectedOutput: '2', isHidden: false },
      { input: '2 2\n1 2\n3 4', expectedOutput: '2.5', isHidden: true }
    ],
    hints: ['Partition the smaller array so left halves contain (N+M+1)/2 elements.'],
    editorial: 'Binary search partition index in O(log(min(N,M))).',
    time: 'O(log min(N,M))',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],m=a[1];let A=a.slice(2,2+n),B=a.slice(2+n,2+n+m);if(A.length>B.length)[A,B]=[B,A];const x=A.length,y=B.length;let l=0,r=x;while(l<=r){const px=(l+r)>>1,py=((x+y+1)>>1)-px;const maxLX=px===0?-Infinity:A[px-1],minRX=px===x?Infinity:A[px];const maxLY=py===0?-Infinity:B[py-1],minRY=py===y?Infinity:B[py];if(maxLX<=minRY&&maxLY<=minRX){const med=(x+y)%2===0?(Math.max(maxLX,maxLY)+Math.min(minRX,minRY))/2:Math.max(maxLX,maxLY);console.log(med);break;}if(maxLX>minRY)r=px-1;else l=px+1;}`
  }),

  // ================= 7. SORTING (7) =================
  P({
    code: 'SRT-01', title: 'Merge Intervals', slug: 'merge-intervals',
    topic: 'Sorting', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given N intervals [start, end], merge all overlapping intervals and print each merged interval as start end per line.',
    inputFormat: 'Line 1: N. Next N lines: start end.',
    outputFormat: 'Merged intervals one per line.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n1 3\n2 6\n8 10\n15 18', output: '1 6\n8 10\n15 18', explanation: '[1,3] and [2,6] merge to [1,6].' }],
    testCases: [
      { input: '4\n1 3\n2 6\n8 10\n15 18', expectedOutput: '1 6\n8 10\n15 18', isHidden: false },
      { input: '2\n1 4\n4 5', expectedOutput: '1 5', isHidden: true }
    ],
    hints: ['Sort intervals by start time, then merge sequentially.'],
    editorial: 'Extend last merged interval end if next.start <= last.end.',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],iv=[];for(let i=0;i<n;i++)iv.push([a[1+2*i],a[2+2*i]]);iv.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);const res=[iv[0]];for(let i=1;i<n;i++){if(iv[i][0]<=res[res.length-1][1])res[res.length-1][1]=Math.max(res[res.length-1][1],iv[i][1]);else res.push(iv[i]);}console.log(res.map(x=>x[0]+' '+x[1]).join('\\n'));`
  }),
  P({
    code: 'SRT-02', title: 'Sort by Frequency Descending', slug: 'sort-by-frequency',
    topic: 'Sorting', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Sort N integers by frequency descending; break ties by smaller value first.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Sorted integers.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '6\n4 4 2 2 2 8', output: '2 2 2 4 4 8', explanation: '2 appears 3x, 4 appears 2x, 8 appears 1x.' }],
    testCases: [
      { input: '6\n4 4 2 2 2 8', expectedOutput: '2 2 2 4 4 8', isHidden: false },
      { input: '4\n5 1 5 1', expectedOutput: '1 1 5 5', isHidden: true }
    ],
    hints: ['Build frequency map and use a custom comparator.'],
    editorial: 'Sort using (freq[b] - freq[a]) || (a - b).',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['TCS', 'Infosys'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n),f=new Map();for(const x of arr)f.set(x,(f.get(x)||0)+1);arr.sort((x,y)=>(f.get(y)-f.get(x))||(x-y));console.log(arr.join(' '));`
  }),
  P({
    code: 'SRT-03', title: 'Count Inversions in Array', slug: 'count-inversions',
    topic: 'Sorting', difficulty: 'hard', roadmapTier: 'beginner',
    statement: 'Count pairs (i, j) with i < j and arr[i] > arr[j] using Merge Sort.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Total inversion count.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n2 4 1 3 5', output: '3', explanation: '(2,1), (4,1), (4,3).' }],
    testCases: [
      { input: '5\n2 4 1 3 5', expectedOutput: '3', isHidden: false },
      { input: '4\n4 3 2 1', expectedOutput: '6', isHidden: true }
    ],
    hints: ['During merge step, whenever right[j] < left[i], add (left.length - i).'],
    editorial: 'Divide-and-conquer Merge Sort counts split inversions in O(N log N).',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let inv=0;const ms=l=>{if(l.length<=1)return l;const m=l.length>>1,A=ms(l.slice(0,m)),B=ms(l.slice(m)),out=[];let i=0,j=0;while(i<A.length&&j<B.length){if(A[i]<=B[j])out.push(A[i++]);else{inv+=A.length-i;out.push(B[j++]);}}return out.concat(A.slice(i),B.slice(j));};ms(arr);console.log(inv);`
  }),
  P({
    code: 'SRT-04', title: 'Meeting Rooms Availability', slug: 'meeting-rooms-check',
    topic: 'Sorting', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given N meeting intervals [start, end], print YES if one person can attend all meetings without overlap, else NO.',
    inputFormat: 'Line 1: N. Next N lines: start end.',
    outputFormat: 'YES or NO.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '3\n0 30\n5 10\n15 20', output: 'NO', explanation: '0-30 overlaps others.' }],
    testCases: [
      { input: '3\n0 30\n5 10\n15 20', expectedOutput: 'NO', isHidden: false },
      { input: '2\n7 10\n2 4', expectedOutput: 'YES', isHidden: true }
    ],
    hints: ['Sort by start time and check adjacent intervals.'],
    editorial: 'Overlap occurs iff curr.start < prev.end.',
    time: 'O(N log N)',
    companyTags: ['Accenture', 'Deloitte'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],iv=[];for(let i=0;i<n;i++)iv.push([a[1+2*i],a[2+2*i]]);iv.sort((x,y)=>x[0]-y[0]);let ok=true;for(let i=1;i<n;i++)if(iv[i][0]<iv[i-1][1]){ok=false;break;}console.log(ok?'YES':'NO');`
  }),
  P({
    code: 'SRT-05', title: 'Minimum Platforms Required', slug: 'minimum-platforms-required',
    topic: 'Sorting', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given N train arrival and departure times (in minutes), find the minimum number of platforms needed so no train waits.',
    inputFormat: 'Line 1: N. Line 2: N arrivals. Line 3: N departures.',
    outputFormat: 'Minimum platforms integer.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '3\n900 940 950\n910 1200 1120', output: '2', explanation: '940 and 950 overlap before 1120.' }],
    testCases: [
      { input: '3\n900 940 950\n910 1200 1120', expectedOutput: '2', isHidden: false },
      { input: '2\n100 200\n150 250', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Sort arrivals and departures independently, then use two pointers.'],
    editorial: 'Increment active platforms when arrival <= departure, else decrement.',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['Amazon', 'TCS', 'Infosys'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n).sort((x,y)=>x-y),dep=a.slice(1+n,1+2*n).sort((x,y)=>x-y);let i=0,j=0,cur=0,best=0;while(i<n&&j<n){if(arr[i]<=dep[j]){cur++;best=Math.max(best,cur);i++;}else{cur--;j++;}}console.log(best);`
  }),
  P({
    code: 'SRT-06', title: 'Largest Number Formed from Array', slug: 'largest-number-concat',
    topic: 'Sorting', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Arrange N non-negative integers so their concatenation forms the largest possible number.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Concatenated largest number string.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '5\n3 30 34 5 9', output: '9534330', explanation: '9 > 5 > 34 > 3 > 30.' }],
    testCases: [
      { input: '5\n3 30 34 5 9', expectedOutput: '9534330', isHidden: false },
      { input: '2\n0 0', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Compare string concatenations (b + a) vs (a + b).'],
    editorial: 'Custom comparator sorts strings by (b+a).localeCompare(a+b), handling all-zeros edge case.',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(a[0]),s=a.slice(1,1+n).sort((x,y)=>(y+x).localeCompare(x+y));console.log(s[0]==='0'?'0':s.join(''));`
  }),
  P({
    code: 'SRT-07', title: 'Kth Largest Element (Quickselect / Sort)', slug: 'kth-largest-element',
    topic: 'Sorting', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given N integers and K, find the Kth largest element in the array (not necessarily distinct).',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Kth largest integer.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '6 2\n3 2 1 5 6 4', output: '5', explanation: 'Sorted descending: 6, 5, 4...' }],
    testCases: [
      { input: '6 2\n3 2 1 5 6 4', expectedOutput: '5', isHidden: false },
      { input: '9 4\n3 2 3 1 2 4 5 5 6', expectedOutput: '4', isHidden: true }
    ],
    hints: ['Use Quickselect for O(N) average or Min-Heap of size K.'],
    editorial: 'Partition-based selection or sorting gives index N - K.',
    time: 'O(N log N)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n).sort((x,y)=>y-x);console.log(arr[k-1]);`
  })
];
