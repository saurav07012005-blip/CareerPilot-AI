import { makeCodingProblem } from './codingProblemsHelper.js';

const P = makeCodingProblem;

export const CODING_PROBLEMS_PART2 = [
  // ================= 8. LINKED LISTS (7) =================
  P({
    code: 'LL-01', title: 'Reverse Linked List', slug: 'reverse-linked-list',
    topic: 'Linked Lists', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given N integers representing a singly linked list, reverse the list node links and print the reversed elements.',
    inputFormat: 'Line 1: N. Line 2: N node values.',
    outputFormat: 'Reversed node values separated by spaces.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n1 2 3 4 5', output: '5 4 3 2 1', explanation: 'Reversed list.' }],
    testCases: [
      { input: '5\n1 2 3 4 5', expectedOutput: '5 4 3 2 1', isHidden: false },
      { input: '1\n9', expectedOutput: '9', isHidden: true }
    ],
    hints: ['Build ListNode chain and reverse using prev, curr, next pointers.'],
    editorial: 'Iterative pointer reversal runs in O(N) time and O(1) extra space.',
    companyTags: ['TCS', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let head=null,tail=null;for(let i=1;i<=n;i++){const node={v:a[i],next:null};if(!head){head=tail=node;}else{tail.next=node;tail=node;}}let prev=null,cur=head;while(cur){const nxt=cur.next;cur.next=prev;prev=cur;cur=nxt;}const out=[];while(prev){out.push(prev.v);prev=prev.next;}console.log(out.join(' '));`
  }),
  P({
    code: 'LL-02', title: 'Middle Node of Linked List', slug: 'middle-linked-list',
    topic: 'Linked Lists', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given a singly linked list of N nodes, print the value of the middle node (second middle if N is even).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Middle node value.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n1 2 3 4 5', output: '3', explanation: 'Middle is 3.' }],
    testCases: [
      { input: '5\n1 2 3 4 5', expectedOutput: '3', isHidden: false },
      { input: '6\n1 2 3 4 5 6', expectedOutput: '4', isHidden: true }
    ],
    hints: ['Use slow (1 step) and fast (2 steps) pointers.'],
    editorial: 'When fast reaches null/end, slow points at the middle node.',
    companyTags: ['Infosys', 'Cognizant', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let h=null,t=null;for(let i=1;i<=n;i++){const nd={v:a[i],next:null};if(!h)h=t=nd;else{t.next=nd;t=nd;}}let s=h,f=h;while(f&&f.next){s=s.next;f=f.next.next;}console.log(s.v);`
  }),
  P({
    code: 'LL-03', title: 'Remove Nth Node from End', slug: 'remove-nth-from-end',
    topic: 'Linked Lists', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given a linked list of N nodes and K (1-indexed from end), remove the Kth node from the end and print remaining values (or EMPTY).',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Space-separated values or EMPTY.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '5 2\n1 2 3 4 5', output: '1 2 3 5', explanation: '4 is 2nd from end.' }],
    testCases: [
      { input: '5 2\n1 2 3 4 5', expectedOutput: '1 2 3 5', isHidden: false },
      { input: '1 1\n10', expectedOutput: 'EMPTY', isHidden: true }
    ],
    hints: ['Advance fast pointer K steps ahead of slow pointer with a dummy head.'],
    editorial: 'Single-pass two-pointer removal with dummy sentinel handles head deletion cleanly.',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1];const d={v:0,next:null};let t=d;for(let i=0;i<n;i++){t.next={v:a[2+i],next:null};t=t.next;}let f=d,s=d;for(let i=0;i<k;i++)f=f.next;while(f.next){f=f.next;s=s.next;}s.next=s.next.next;const out=[];let c=d.next;while(c){out.push(c.v);c=c.next;}console.log(out.length?out.join(' '):'EMPTY');`
  }),
  P({
    code: 'LL-04', title: 'Linked List Palindrome Check', slug: 'linked-list-palindrome',
    topic: 'Linked Lists', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given N integers of a singly linked list, print true if it is a palindrome, else false.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n1 2 2 1', output: 'true', explanation: 'Palindrome.' }],
    testCases: [
      { input: '4\n1 2 2 1', expectedOutput: 'true', isHidden: false },
      { input: '3\n1 2 3', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Find middle, reverse second half in-place, and compare.'],
    editorial: 'O(N) time and O(1) extra space.',
    companyTags: ['TCS', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let l=0,r=n-1,ok=true;while(l<r)if(arr[l++]!==arr[r--]){ok=false;break;}console.log(ok?'true':'false');`
  }),
  P({
    code: 'LL-05', title: 'Odd-Even Node Grouping', slug: 'odd-even-linked-list',
    topic: 'Linked Lists', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Group all 1-based odd-indexed nodes together followed by all even-indexed nodes, preserving relative order.',
    inputFormat: 'Line 1: N. Line 2: N node values.',
    outputFormat: 'Reordered list values.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n1 2 3 4 5', output: '1 3 5 2 4', explanation: 'Odd indices 1,3,5 then even 2,4.' }],
    testCases: [
      { input: '5\n1 2 3 4 5', expectedOutput: '1 3 5 2 4', isHidden: false },
      { input: '4\n2 1 3 5', expectedOutput: '2 3 1 5', isHidden: true }
    ],
    hints: ['Maintain odd and even pointers and link oddTail -> evenHead.'],
    editorial: 'In-place pointer weaving in O(N) time and O(1) space.',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let h=null,t=null;for(let i=1;i<=n;i++){const nd={v:a[i],next:null};if(!h)h=t=nd;else{t.next=nd;t=nd;}}let odd=h,even=h.next,eh=even;while(even&&even.next){odd.next=even.next;odd=odd.next;even.next=odd.next;even=even.next;}odd.next=eh;const out=[];while(h){out.push(h.v);h=h.next;}console.log(out.join(' '));`
  }),
  P({
    code: 'LL-06', title: 'Merge Two Sorted Linked Lists', slug: 'merge-sorted-linked-lists',
    topic: 'Linked Lists', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Merge two sorted linked lists of lengths N and M into one sorted list.',
    inputFormat: 'Line 1: N M. Line 2: N sorted ints. Line 3: M sorted ints.',
    outputFormat: 'Merged sorted values.',
    constraints: ['1 <= N, M <= 10^5'],
    examples: [{ input: '3 3\n1 2 4\n1 3 4', output: '1 1 2 3 4 4', explanation: 'Merged in order.' }],
    testCases: [
      { input: '3 3\n1 2 4\n1 3 4', expectedOutput: '1 1 2 3 4 4', isHidden: false },
      { input: '2 1\n5 9\n2', expectedOutput: '2 5 9', isHidden: true }
    ],
    hints: ['Use a dummy head node and compare current heads.'],
    editorial: 'O(N + M) time pointer splice.',
    companyTags: ['Amazon', 'Microsoft', 'Accenture'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],m=a[1];const mk=arr=>{const d={next:null};let t=d;for(const v of arr){t.next={v,next:null};t=t.next;}return d.next;};let l1=mk(a.slice(2,2+n)),l2=mk(a.slice(2+n,2+n+m)),d={next:null},t=d;while(l1&&l2){if(l1.v<=l2.v){t.next=l1;l1=l1.next;}else{t.next=l2;l2=l2.next;}t=t.next;}t.next=l1||l2;const out=[];let c=d.next;while(c){out.push(c.v);c=c.next;}console.log(out.join(' '));`
  }),
  P({
    code: 'LL-07', title: 'Reverse Nodes in K-Group', slug: 'reverse-nodes-k-group',
    topic: 'Linked Lists', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Reverse nodes of a linked list K at a time; leave trailing fewer than K nodes unchanged.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Space-separated values.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '5 2\n1 2 3 4 5', output: '2 1 4 3 5', explanation: '5 stays unchanged.' }],
    testCases: [
      { input: '5 2\n1 2 3 4 5', expectedOutput: '2 1 4 3 5', isHidden: false },
      { input: '5 3\n1 2 3 4 5', expectedOutput: '3 2 1 4 5', isHidden: true }
    ],
    hints: ['Verify K nodes remain ahead before reversing each chunk.'],
    editorial: 'Iterative group reversal with dummy pointer in O(N) time and O(1) space.',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n);for(let i=0;i+k<=n;i+=k){let l=i,r=i+k-1;while(l<r){[arr[l],arr[r]]=[arr[r],arr[l]];l++;r--;}}console.log(arr.join(' '));`
  }),

  // ================= 9. STACK (7) =================
  P({
    code: 'STK-01', title: 'Valid Balanced Brackets', slug: 'valid-balanced-brackets',
    topic: 'Stack', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given a string of (), {}, [] characters, print true if properly balanced and nested, else false.',
    inputFormat: 'Single string S.',
    outputFormat: 'true or false.',
    constraints: ['1 <= |S| <= 10^5'],
    examples: [{ input: '()[]{}', output: 'true', explanation: 'Properly matched.' }],
    testCases: [
      { input: '()[]{}', expectedOutput: 'true', isHidden: false },
      { input: '(]', expectedOutput: 'false', isHidden: false },
      { input: '{[()]}', expectedOutput: 'true', isHidden: true }
    ],
    hints: ['Push opening brackets and match closing brackets against stack top.'],
    editorial: 'Stack ensures LIFO nesting validity in O(N) time.',
    space: 'O(N)',
    companyTags: ['TCS', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim(),st=[],m={')':'(',']':'[','}':'{'};let ok=true;for(const c of s){if('([{'.includes(c))st.push(c);else if(st.pop()!==m[c]){ok=false;break;}}console.log(ok&&st.length===0?'true':'false');`
  }),
  P({
    code: 'STK-02', title: 'Next Greater Element', slug: 'next-greater-element',
    topic: 'Stack', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'For each element in an array, find the first strictly greater element to its right, or -1 if none exists.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n4 5 2 25', output: '5 25 25 -1', explanation: 'Next greater to the right.' }],
    testCases: [
      { input: '4\n4 5 2 25', expectedOutput: '5 25 25 -1', isHidden: false },
      { input: '4\n13 7 6 12', expectedOutput: '-1 12 12 -1', isHidden: true }
    ],
    hints: ['Scan right-to-left with a monotonic decreasing stack.'],
    editorial: 'Each element is pushed and popped at most once -> O(N) time.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft', 'Infosys'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n),res=Array(n).fill(-1),st=[];for(let i=n-1;i>=0;i--){while(st.length&&st[st.length-1]<=arr[i])st.pop();if(st.length)res[i]=st[st.length-1];st.push(arr[i]);}console.log(res.join(' '));`
  }),
  P({
    code: 'STK-03', title: 'Evaluate Reverse Polish Notation', slug: 'evaluate-rpn',
    topic: 'Stack', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Evaluate a postfix expression of integers and +, -, *, / (integer division truncated toward zero).',
    inputFormat: 'Space-separated tokens.',
    outputFormat: 'Evaluated integer.',
    constraints: ['1 <= tokens <= 10^4'],
    examples: [{ input: '2 1 + 3 *', output: '9', explanation: '(2 + 1) * 3 = 9.' }],
    testCases: [
      { input: '2 1 + 3 *', expectedOutput: '9', isHidden: false },
      { input: '4 13 5 / +', expectedOutput: '6', isHidden: true }
    ],
    hints: ['Push numbers; on operator pop two operands (b then a) and push a op b.'],
    editorial: 'Use Math.trunc(a / b) for truncation toward zero.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Google'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/),st=[];for(const t of tok){if('+-*/'.includes(t)){const b=st.pop(),a=st.pop();if(t==='+')st.push(a+b);else if(t==='-')st.push(a-b);else if(t==='*')st.push(a*b);else st.push(Math.trunc(a/b));}else st.push(Number(t));}console.log(st[0]);`
  }),
  P({
    code: 'STK-04', title: 'Daily Temperatures Wait Days', slug: 'daily-temperatures',
    topic: 'Stack', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given daily temperatures, print for each day how many days to wait for a warmer temperature (0 if none).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated integers.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '8\n73 74 75 71 69 72 76 73', output: '1 1 4 2 1 1 0 0', explanation: 'Days until warmer temp.' }],
    testCases: [
      { input: '8\n73 74 75 71 69 72 76 73', expectedOutput: '1 1 4 2 1 1 0 0', isHidden: false },
      { input: '3\n30 40 50', expectedOutput: '1 1 0', isHidden: true }
    ],
    hints: ['Store indices in a monotonic decreasing stack.'],
    editorial: 'When current temp > temp[top], answer for top is (i - top).',
    space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],t=a.slice(1,1+n),res=Array(n).fill(0),st=[];for(let i=0;i<n;i++){while(st.length&&t[i]>t[st[st.length-1]]){const idx=st.pop();res[idx]=i-idx;}st.push(i);}console.log(res.join(' '));`
  }),
  P({
    code: 'STK-05', title: 'Stock Span Problem', slug: 'stock-span-problem',
    topic: 'Stack', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'For each day’s stock price, compute the max consecutive days (including today) going backward where price <= today’s price.',
    inputFormat: 'Line 1: N. Line 2: N prices.',
    outputFormat: 'N space-separated span values.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '7\n100 80 60 70 60 75 85', output: '1 1 1 2 1 4 6', explanation: 'Span counts backward.' }],
    testCases: [
      { input: '7\n100 80 60 70 60 75 85', expectedOutput: '1 1 1 2 1 4 6', isHidden: false },
      { input: '4\n10 20 30 40', expectedOutput: '1 2 3 4', isHidden: true }
    ],
    hints: ['Find nearest previous greater element index using a monotonic stack.'],
    editorial: 'Span = i - prevGreaterIndex (or i + 1 if stack is empty).',
    space: 'O(N)',
    companyTags: ['TCS', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],p=a.slice(1,1+n),st=[],res=[];for(let i=0;i<n;i++){while(st.length&&p[st[st.length-1]]<=p[i])st.pop();res.push(st.length?i-st[st.length-1]:i+1);st.push(i);}console.log(res.join(' '));`
  }),
  P({
    code: 'STK-06', title: 'Remove All Adjacent Duplicates', slug: 'remove-adjacent-duplicates',
    topic: 'Stack', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Repeatedly remove adjacent pairs of identical characters until none remain. Print result or EMPTY.',
    inputFormat: 'Single string S.',
    outputFormat: 'Reduced string or EMPTY.',
    constraints: ['1 <= |S| <= 10^5'],
    examples: [{ input: 'abbaca', output: 'ca', explanation: 'bb removed -> aaca -> aa removed -> ca.' }],
    testCases: [
      { input: 'abbaca', expectedOutput: 'ca', isHidden: false },
      { input: 'abba', expectedOutput: 'EMPTY', isHidden: true }
    ],
    hints: ['Push characters onto a stack; pop if top equals current char.'],
    editorial: 'O(N) single pass with stack.',
    space: 'O(N)',
    companyTags: ['Capgemini', 'Accenture'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim(),st=[];for(const c of s){if(st.length&&st[st.length-1]===c)st.pop();else st.push(c);}console.log(st.length?st.join(''):'EMPTY');`
  }),
  P({
    code: 'STK-07', title: 'Largest Rectangle in Histogram', slug: 'largest-rectangle-histogram',
    topic: 'Stack', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Given N bar heights of width 1, find the area of the largest rectangle in the histogram.',
    inputFormat: 'Line 1: N. Line 2: N heights.',
    outputFormat: 'Maximum rectangular area.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '6\n2 1 5 6 2 3', output: '10', explanation: 'Bars 5 and 6 form 5 * 2 = 10.' }],
    testCases: [
      { input: '6\n2 1 5 6 2 3', expectedOutput: '10', isHidden: false },
      { input: '2\n2 4', expectedOutput: '4', isHidden: true }
    ],
    hints: ['Maintain a monotonic increasing stack of indices with a 0 sentinel at the end.'],
    editorial: 'When popping index hIdx, right boundary is i and left boundary is new stack top.',
    space: 'O(N)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],h=a.slice(1,1+n);h.push(0);const st=[];let best=0;for(let i=0;i<h.length;i++){while(st.length&&h[i]<h[st[st.length-1]]){const ht=h[st.pop()];const w=st.length?i-st[st.length-1]-1:i;best=Math.max(best,ht*w);}st.push(i);}console.log(best);`
  }),

  // ================= 10. QUEUE (6) =================
  P({
    code: 'QUE-01', title: 'Number of Recent Calls in 3000ms Window', slug: 'recent-calls-window',
    topic: 'Queue', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given N strictly increasing timestamps (ms), for each timestamp output how many calls occurred in [t - 3000, t].',
    inputFormat: 'Line 1: N. Line 2: N timestamps.',
    outputFormat: 'N space-separated counts.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n1 100 3001 3002', output: '1 2 3 3', explanation: 'At 3002, timestamp 1 expires.' }],
    testCases: [
      { input: '4\n1 100 3001 3002', expectedOutput: '1 2 3 3', isHidden: false },
      { input: '3\n10 5000 10000', expectedOutput: '1 1 1', isHidden: true }
    ],
    hints: ['Enqueue timestamp and dequeue from front while front < t - 3000.'],
    editorial: 'Each timestamp enters and leaves the queue once -> O(N) total.',
    space: 'O(N)',
    companyTags: ['Google', 'Infosys'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],q=[],res=[];let h=0;for(let i=1;i<=n;i++){q.push(a[i]);while(q[h]<a[i]-3000)h++;res.push(q.length-h);}console.log(res.join(' '));`
  }),
  P({
    code: 'QUE-02', title: 'First Negative Integer in Every Window of Size K', slug: 'first-negative-window-k',
    topic: 'Queue', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'For each contiguous window of size K, print the first negative integer in it, or 0 if none exists.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Space-separated integers.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '5 2\n-8 2 3 -6 10', output: '-8 0 -6 -6', explanation: 'Windows [-8,2], [2,3], [3,-6], [-6,10].' }],
    testCases: [
      { input: '5 2\n-8 2 3 -6 10', expectedOutput: '-8 0 -6 -6', isHidden: false },
      { input: '4 2\n1 2 3 4', expectedOutput: '0 0 0', isHidden: true }
    ],
    hints: ['Keep indices of negative elements in a FIFO queue.'],
    editorial: 'Pop out-of-window indices from queue front; front gives first negative in O(1).',
    space: 'O(K)',
    companyTags: ['Amazon', 'Cognizant'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n),q=[],res=[];let h=0;for(let i=0;i<n;i++){if(arr[i]<0)q.push(i);if(h<q.length&&q[h]<=i-k)h++;if(i>=k-1)res.push(h<q.length?arr[q[h]]:0);}console.log(res.join(' '));`
  }),
  P({
    code: 'QUE-03', title: 'Generate Binary Numbers 1 to N', slug: 'generate-binary-1-to-n',
    topic: 'Queue', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Using a BFS queue starting from "1", generate and print binary representations of integers 1 through N.',
    inputFormat: 'Single integer N.',
    outputFormat: 'N space-separated binary strings.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '5', output: '1 10 11 100 101', explanation: 'BFS appends 0 and 1.' }],
    testCases: [
      { input: '5', expectedOutput: '1 10 11 100 101', isHidden: false },
      { input: '2', expectedOutput: '1 10', isHidden: true }
    ],
    hints: ['Dequeue s, emit s, enqueue s+"0" and s+"1".'],
    editorial: 'Queue generates numbers in level/numerical order.',
    space: 'O(N)',
    companyTags: ['TCS', 'Wipro'],
    jsSolution: `const fs=require('fs');const n=Number(fs.readFileSync(0,'utf8').trim()),q=['1'],res=[];let h=0;while(res.length<n){const cur=q[h++];res.push(cur);q.push(cur+'0',cur+'1');}console.log(res.join(' '));`
  }),
  P({
    code: 'QUE-04', title: 'Rotten Oranges Minimum Minutes', slug: 'rotten-oranges-bfs',
    topic: 'Queue', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given an R x C grid (0=empty, 1=fresh, 2=rotten), every minute rotten oranges rot 4-adjacent fresh ones. Print min minutes or -1 if impossible.',
    inputFormat: 'Line 1: R C. Next R lines: C integers.',
    outputFormat: 'Minimum minutes or -1.',
    constraints: ['1 <= R, C <= 200'],
    examples: [{ input: '3 3\n2 1 1\n1 1 0\n0 1 1', output: '4', explanation: 'Multi-source BFS takes 4 rounds.' }],
    testCases: [
      { input: '3 3\n2 1 1\n1 1 0\n0 1 1', expectedOutput: '4', isHidden: false },
      { input: '2 2\n2 0\n0 1', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['Push all initial rotten coordinates (2) into the queue before starting BFS.'],
    editorial: 'Multi-source BFS counts level-by-level waves while decrementing fresh count.',
    time: 'O(R * C)', space: 'O(R * C)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const R=a[0],C=a[1],g=[];let idx=2,fresh=0,q=[];for(let r=0;r<R;r++){const row=[];for(let c=0;c<C;c++){const v=a[idx++];row.push(v);if(v===2)q.push([r,c]);else if(v===1)fresh++;}g.push(row);}let mins=0,h=0;const dirs=[[1,0],[-1,0],[0,1],[0,-1]];while(h<q.length&&fresh>0){const end=q.length;for(let k=h;k<end;k++){const[r,c]=q[k];for(const[dr,dc]of dirs){const nr=r+dr,nc=c+dc;if(nr>=0&&nr<R&&nc>=0&&nc<C&&g[nr][nc]===1){g[nr][nc]=2;fresh--;q.push([nr,nc]);}}}h=end;mins++;}console.log(fresh===0?mins:-1);`
  }),
  P({
    code: 'QUE-05', title: 'Circular Tour (Gas Station)', slug: 'gas-station-circular-tour',
    topic: 'Queue', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N stations with gas[i] and cost[i] to reach next station, return the starting index for a complete clockwise tour, or -1.',
    inputFormat: 'Line 1: N. Line 2: N gas values. Line 3: N cost values.',
    outputFormat: 'Starting 0-based index or -1.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n1 2 3 4 5\n3 4 5 1 2', output: '3', explanation: 'Starting at 3 yields sufficient fuel.' }],
    testCases: [
      { input: '5\n1 2 3 4 5\n3 4 5 1 2', expectedOutput: '3', isHidden: false },
      { input: '3\n2 3 4\n3 4 3', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['If total gas < total cost, return -1; otherwise reset start whenever tank < 0.'],
    editorial: 'Single-pass greedy / circular queue invariant in O(N) time.',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],gas=a.slice(1,1+n),cost=a.slice(1+n,1+2*n);let tot=0,tank=0,st=0;for(let i=0;i<n;i++){const d=gas[i]-cost[i];tot+=d;tank+=d;if(tank<0){st=i+1;tank=0;}}console.log(tot>=0?st:-1);`
  }),
  P({
    code: 'QUE-06', title: 'Time Needed to Buy Tickets', slug: 'time-needed-buy-tickets',
    topic: 'Queue', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'N people stand in a line needing tickets[i] each (1 ticket per second, then move to back). Find seconds until person K finishes.',
    inputFormat: 'Line 1: N K. Line 2: N ticket counts.',
    outputFormat: 'Total seconds.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '3 2\n2 3 2', output: '6', explanation: 'Person 2 buys last ticket at second 6.' }],
    testCases: [
      { input: '3 2\n2 3 2', expectedOutput: '6', isHidden: false },
      { input: '4 0\n5 1 1 1', expectedOutput: '8', isHidden: true }
    ],
    hints: ['People ahead of K buy at most tickets[K]; people behind buy at most tickets[K]-1.'],
    editorial: 'Direct O(N) pass sums min(tickets[i], tickets[K] - (i > K ? 1 : 0)).',
    companyTags: ['Capgemini', 'Infosys'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],t=a.slice(2,2+n);let ans=0;for(let i=0;i<n;i++)ans+=Math.min(t[i],i<=k?t[k]:t[k]-1);console.log(ans);`
  }),

  // ================= 11. RECURSION (7) =================
  P({
    code: 'REC-01', title: 'Fast Modular Exponentiation', slug: 'fast-modular-exponentiation',
    topic: 'Recursion', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Compute (A^B) mod 1000000007 using divide-and-conquer recursion.',
    inputFormat: 'Two integers A and B.',
    outputFormat: 'Single integer.',
    constraints: ['0 <= A <= 10^9', '0 <= B <= 10^12'],
    examples: [{ input: '2 10', output: '1024', explanation: '2^10 = 1024.' }],
    testCases: [
      { input: '2 10', expectedOutput: '1024', isHidden: false },
      { input: '3 0', expectedOutput: '1', isHidden: true }
    ],
    hints: ['pow(a, b) = pow(a, b/2)^2 * (b%2 ? a : 1).'],
    editorial: 'Binary exponentiation runs in O(log B) using BigInt.',
    time: 'O(log B)', space: 'O(log B)',
    companyTags: ['TCS', 'Amazon'],
    jsSolution: `const fs=require('fs');const [A,B]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(BigInt);const M=1000000007n;const p=(a,b)=>{if(b===0n)return 1n;const h=p(a,b/2n);const sq=(h*h)%M;return b%2n===1n?(sq*(a%M))%M:sq;};console.log(p(A,B).toString());`
  }),
  P({
    code: 'REC-02', title: 'Tower of Hanoi Minimum Moves', slug: 'tower-of-hanoi-moves',
    topic: 'Recursion', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given N disks in Tower of Hanoi, print the exact move sequence "from->to" for N <= 4 or total moves count if N > 4? Wait: keep output simple: print total minimum moves required for N disks.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Minimum moves count.',
    constraints: ['1 <= N <= 40'],
    examples: [{ input: '3', output: '7', explanation: '2^3 - 1 = 7 moves.' }],
    testCases: [
      { input: '3', expectedOutput: '7', isHidden: false },
      { input: '4', expectedOutput: '15', isHidden: true }
    ],
    hints: ['T(N) = 2 * T(N-1) + 1.'],
    editorial: 'Closed form 2^N - 1; recursive relation models transferring N-1 disks twice.',
    time: 'O(N)',
    companyTags: ['Wipro', 'Cognizant'],
    jsSolution: `const fs=require('fs');const n=BigInt(fs.readFileSync(0,'utf8').trim());console.log(((1n<<n)-1n).toString());`
  }),
  P({
    code: 'REC-03', title: 'Recursive Sum of Digits Until Single Digit', slug: 'digital-root-recursion',
    topic: 'Recursion', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Repeatedly sum the digits of non-negative integer N until a single digit remains.',
    inputFormat: 'Non-negative integer N.',
    outputFormat: 'Single digit (0-9).',
    constraints: ['0 <= N <= 10^18'],
    examples: [{ input: '9875', output: '2', explanation: '9+8+7+5=29 -> 2+9=11 -> 1+1=2.' }],
    testCases: [
      { input: '9875', expectedOutput: '2', isHidden: false },
      { input: '0', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Base case: N < 10.'],
    editorial: 'Recurse on digit sum or use modulo-9 digital root.',
    companyTags: ['TCS', 'Infosys'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();const dr=str=>str.length===1?str:dr(String([...str].reduce((a,c)=>a+Number(c),0)));console.log(dr(s));`
  }),
  P({
    code: 'REC-04', title: 'Generate All Balanced Parentheses', slug: 'generate-balanced-parentheses',
    topic: 'Recursion', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N pairs of parentheses, print all valid combinations in lexicographical order, one per line.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Valid parenthesis combinations one per line.',
    constraints: ['1 <= N <= 8'],
    examples: [{ input: '2', output: '(())\n()()', explanation: 'Two valid combinations.' }],
    testCases: [
      { input: '2', expectedOutput: '(())\n()()', isHidden: false },
      { input: '1', expectedOutput: '()', isHidden: true }
    ],
    hints: ['Add "(" if open < N; add ")" if close < open.'],
    editorial: 'Catalan number recursive generation.',
    time: 'O(4^N / sqrt(N))', space: 'O(N)',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const n=Number(fs.readFileSync(0,'utf8').trim()),out=[];const dfs=(s,o,c)=>{if(s.length===2*n){out.push(s);return;}if(o<n)dfs(s+'(',o+1,c);if(c<o)dfs(s+')',o,c+1);};dfs('',0,0);console.log(out.join('\\n'));`
  }),
  P({
    code: 'REC-05', title: 'Count Ways to Climb Stairs', slug: 'climb-stairs-recursion',
    topic: 'Recursion', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'You can climb 1 or 2 steps at a time. Count distinct ways to reach the Nth stair.',
    inputFormat: 'Integer N.',
    outputFormat: 'Number of distinct ways.',
    constraints: ['1 <= N <= 45'],
    examples: [{ input: '4', output: '5', explanation: '1+1+1+1, 1+1+2, 1+2+1, 2+1+1, 2+2.' }],
    testCases: [
      { input: '4', expectedOutput: '5', isHidden: false },
      { input: '2', expectedOutput: '2', isHidden: true }
    ],
    hints: ['ways(n) = ways(n-1) + ways(n-2) with memoization.'],
    editorial: 'Fibonacci recurrence with memoization avoids exponential recomputation.',
    companyTags: ['TCS', 'Accenture', 'Amazon'],
    jsSolution: `const fs=require('fs');const n=Number(fs.readFileSync(0,'utf8').trim()),m=new Map([[1,1],[2,2]]);const f=k=>m.has(k)?m.get(k):(m.set(k,f(k-1)+f(k-2)),m.get(k));console.log(f(n));`
  }),
  P({
    code: 'REC-06', title: 'Josephus Survivor Position', slug: 'josephus-survivor',
    topic: 'Recursion', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'N friends stand in a circle (1..N). Every Kth person is eliminated until 1 remains. Find the 1-based winning position.',
    inputFormat: 'Two integers N K.',
    outputFormat: '1-based survivor index.',
    constraints: ['1 <= N <= 10^4', '1 <= K <= 10^4'],
    examples: [{ input: '5 2', output: '3', explanation: 'Classic Josephus winner for N=5, K=2.' }],
    testCases: [
      { input: '5 2', expectedOutput: '3', isHidden: false },
      { input: '6 5', expectedOutput: '1', isHidden: true }
    ],
    hints: ['f(n, k) = (f(n-1, k) + k) % n with f(1, k) = 0 (0-indexed).'],
    editorial: 'Iterative recurrence converts 0-indexed answer by +1 in O(N) time.',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const [n,k]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);let ans=0;for(let i=2;i<=n;i++)ans=(ans+k)%i;console.log(ans+1);`
  }),
  P({
    code: 'REC-07', title: 'K-th Symbol in Grammar', slug: 'kth-symbol-grammar',
    topic: 'Recursion', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Row 1 is "0". Each row replaces 0->01 and 1->10. Find the Kth 1-indexed symbol in row N.',
    inputFormat: 'Two integers N K.',
    outputFormat: '0 or 1.',
    constraints: ['1 <= N <= 30', '1 <= K <= 2^(N-1)'],
    examples: [{ input: '4 5', output: '1', explanation: 'Row 4 is 01101001; 5th symbol is 1.' }],
    testCases: [
      { input: '4 5', expectedOutput: '1', isHidden: false },
      { input: '2 2', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Parent of (N, K) is (N-1, ceil(K/2)); odd K keeps bit, even K flips bit.'],
    editorial: 'O(N) recursion halving K each level.',
    time: 'O(N)', space: 'O(N)',
    companyTags: ['Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const [n,k]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const f=(r,c)=>r===1?0:(c%2===1?f(r-1,(c+1)>>1):1-f(r-1,c>>1));console.log(f(n,k));`
  }),

  // ================= 12. BACKTRACKING (7) =================
  P({
    code: 'BT-01', title: 'Count All Subsets (Power Set)', slug: 'subsets-sorted-output',
    topic: 'Backtracking', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given N distinct sorted integers, generate all subsets (each subset elements space-separated; empty subset as EMPTY) sorted lexicographically.',
    inputFormat: 'Line 1: N. Line 2: N distinct integers.',
    outputFormat: '2^N lines.',
    constraints: ['1 <= N <= 10'],
    examples: [{ input: '2\n1 2', output: 'EMPTY\n1\n1 2\n2', explanation: 'Lexicographical subsets.' }],
    testCases: [
      { input: '2\n1 2', expectedOutput: 'EMPTY\n1\n1 2\n2', isHidden: false },
      { input: '1\n5', expectedOutput: 'EMPTY\n5', isHidden: true }
    ],
    hints: ['Recurse adding current path at every node.'],
    editorial: 'Preorder DFS builds lexicographically ordered subsets.',
    time: 'O(N * 2^N)', space: 'O(N)',
    companyTags: ['Amazon', 'TCS'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n).sort((x,y)=>x-y),out=[];const dfs=(idx,cur)=>{out.push(cur.length?cur.join(' '):'EMPTY');for(let i=idx;i<n;i++){cur.push(arr[i]);dfs(i+1,cur);cur.pop();}};dfs(0,[]);console.log(out.join('\\n'));`
  }),
  P({
    code: 'BT-02', title: 'Combination Sum Count', slug: 'combination-sum-count',
    topic: 'Backtracking', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given N distinct positive integers and target T, count unique combinations summing to T where each number can be reused unlimited times.',
    inputFormat: 'Line 1: N T. Line 2: N distinct positive integers.',
    outputFormat: 'Count of combinations.',
    constraints: ['1 <= N <= 25', '1 <= T <= 40'],
    examples: [{ input: '4 7\n2 3 6 7', output: '2', explanation: '[2,2,3] and [7].' }],
    testCases: [
      { input: '4 7\n2 3 6 7', expectedOutput: '2', isHidden: false },
      { input: '3 8\n2 3 5', expectedOutput: '3', isHidden: true }
    ],
    hints: ['Pass current index i when reusing arr[i] so permutations are not double-counted.'],
    editorial: 'Backtrack with start index and remaining sum.',
    time: 'Exponential',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],t=a[1],c=a.slice(2,2+n).sort((x,y)=>x-y);let ans=0;const dfs=(idx,rem)=>{if(rem===0){ans++;return;}for(let i=idx;i<n&&c[i]<=rem;i++)dfs(i,rem-c[i]);};dfs(0,t);console.log(ans);`
  }),
  P({
    code: 'BT-03', title: 'N-Queens Solutions Count', slug: 'n-queens-count',
    topic: 'Backtracking', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Count the total number of distinct ways to place N queens on an N x N chessboard so no two attack each other.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Total valid board count.',
    constraints: ['1 <= N <= 12'],
    examples: [{ input: '4', output: '2', explanation: '4-Queens has 2 solutions.' }],
    testCases: [
      { input: '4', expectedOutput: '2', isHidden: false },
      { input: '8', expectedOutput: '92', isHidden: true }
    ],
    hints: ['Track used columns, main diagonals (r - c), and anti-diagonals (r + c).'],
    editorial: 'Row-by-row backtracking with O(1) conflict bitmasks/sets.',
    time: 'O(N!)', space: 'O(N)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const n=Number(fs.readFileSync(0,'utf8').trim());let ans=0;const cols=new Set(),d1=new Set(),d2=new Set();const bt=r=>{if(r===n){ans++;return;}for(let c=0;c<n;c++){if(cols.has(c)||d1.has(r-c)||d2.has(r+c))continue;cols.add(c);d1.add(r-c);d2.add(r+c);bt(r+1);cols.delete(c);d1.delete(r-c);d2.delete(r+c);}};bt(0);console.log(ans);`
  }),
  P({
    code: 'BT-04', title: 'Permutations of Distinct Array', slug: 'permutations-distinct',
    topic: 'Backtracking', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given N distinct sorted integers, print all N! permutations in lexicographical order, one per line.',
    inputFormat: 'Line 1: N. Line 2: N distinct integers.',
    outputFormat: 'N! lines.',
    constraints: ['1 <= N <= 6'],
    examples: [{ input: '2\n1 2', output: '1 2\n2 1', explanation: 'All permutations.' }],
    testCases: [
      { input: '2\n1 2', expectedOutput: '1 2\n2 1', isHidden: false },
      { input: '3\n1 2 3', expectedOutput: '1 2 3\n1 3 2\n2 1 3\n2 3 1\n3 1 2\n3 2 1', isHidden: true }
    ],
    hints: ['Track a `used` boolean array of size N.'],
    editorial: 'Standard choose-explore-unchoose backtracking.',
    time: 'O(N * N!)', space: 'O(N)',
    companyTags: ['TCS', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n).sort((x,y)=>x-y),used=Array(n).fill(false),cur=[],out=[];const bt=()=>{if(cur.length===n){out.push(cur.join(' '));return;}for(let i=0;i<n;i++)if(!used[i]){used[i]=true;cur.push(arr[i]);bt();cur.pop();used[i]=false;}};bt();console.log(out.join('\\n'));`
  }),
  P({
    code: 'BT-05', title: 'Word Search in Grid', slug: 'word-search-grid',
    topic: 'Backtracking', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given an R x C character grid and target word W, print true if W can be formed by sequentially 4-adjacent cells without reusing a cell.',
    inputFormat: 'Line 1: R C W. Next R lines: C characters (space-free strings).',
    outputFormat: 'true or false.',
    constraints: ['1 <= R, C <= 10'],
    examples: [{ input: '3 4 ABCCED\nABCE\nSFCS\nADEE', output: 'true', explanation: 'Path exists.' }],
    testCases: [
      { input: '3 4 ABCCED\nABCE\nSFCS\nADEE', expectedOutput: 'true', isHidden: false },
      { input: '3 4 ABCB\nABCE\nSFCS\nADEE', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Mark visited cell temporarily with # during DFS and restore on backtrack.'],
    editorial: 'DFS from every cell matching W[0].',
    time: 'O(R*C*4^L)', space: 'O(L)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const R=Number(t[0]),C=Number(t[1]),W=t[2],g=t.slice(3,3+R).map(r=>r.split(''));const dfs=(r,c,k)=>{if(k===W.length)return true;if(r<0||r>=R||c<0||c>=C||g[r][c]!==W[k])return false;const ch=g[r][c];g[r][c]='#';const ok=dfs(r+1,c,k+1)||dfs(r-1,c,k+1)||dfs(r,c+1,k+1)||dfs(r,c-1,k+1);g[r][c]=ch;return ok;};let found=false;for(let r=0;r<R&&!found;r++)for(let c=0;c<C&&!found;c++)if(dfs(r,c,0))found=true;console.log(found?'true':'false');`
  }),
  P({
    code: 'BT-06', title: 'Rat in a Maze Path Count', slug: 'rat-in-maze-paths',
    topic: 'Backtracking', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given an N x N binary grid (1=open, 0=blocked), count all simple paths from (0,0) to (N-1,N-1) moving U/D/L/R.',
    inputFormat: 'Line 1: N. Next N lines: N bits.',
    outputFormat: 'Total distinct paths.',
    constraints: ['1 <= N <= 6'],
    examples: [{ input: '4\n1 0 0 0\n1 1 0 1\n1 1 0 0\n0 1 1 1', output: '2', explanation: 'DRDDRR and DDRDRR.' }],
    testCases: [
      { input: '4\n1 0 0 0\n1 1 0 1\n1 1 0 0\n0 1 1 1', expectedOutput: '2', isHidden: false },
      { input: '2\n1 0\n0 1', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Check start and end are 1 before starting DFS.'],
    editorial: 'Standard 4-direction backtracking with visited tracking.',
    companyTags: ['TCS', 'Infosys', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],g=[];for(let i=0;i<n;i++)g.push(a.slice(1+i*n,1+(i+1)*n));let cnt=0;const dfs=(r,c)=>{if(r<0||r>=n||c<0||c>=n||g[r][c]===0)return;if(r===n-1&&c===n-1){cnt++;return;}g[r][c]=0;dfs(r+1,c);dfs(r-1,c);dfs(r,c+1);dfs(r,c-1);g[r][c]=1;};dfs(0,0);console.log(cnt);`
  }),
  P({
    code: 'BT-07', title: 'Palindrome Partitioning Count', slug: 'palindrome-partitioning-count',
    topic: 'Backtracking', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given a string S, count the total number of ways to partition S so every substring in the partition is a palindrome.',
    inputFormat: 'Single string S.',
    outputFormat: 'Total valid partitions.',
    constraints: ['1 <= |S| <= 16'],
    examples: [{ input: 'aab', output: '2', explanation: '["a","a","b"] and ["aa","b"].' }],
    testCases: [
      { input: 'aab', expectedOutput: '2', isHidden: false },
      { input: 'aaa', expectedOutput: '4', isHidden: true }
    ],
    hints: ['At index start, try every end >= start where S[start..end] is a palindrome.'],
    editorial: 'Backtrack over palindrome prefixes.',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();const pal=(l,r)=>{while(l<r)if(s[l++]!==s[r--])return false;return true;};let ans=0;const dfs=i=>{if(i===s.length){ans++;return;}for(let j=i;j<s.length;j++)if(pal(i,j))dfs(j+1);};dfs(0);console.log(ans);`
  }),

  // ================= 13. TREES (8) =================
  P({
    code: 'TR-01', title: 'Maximum Depth of Binary Tree', slug: 'max-depth-binary-tree',
    topic: 'Trees', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given level-order traversal of a binary tree with "null" for missing nodes, find its maximum depth.',
    inputFormat: 'Space-separated tokens (level-order).',
    outputFormat: 'Integer depth.',
    constraints: ['0 <= nodes <= 10^4'],
    examples: [{ input: '3 9 20 null null 15 7', output: '3', explanation: 'Tree has 3 levels.' }],
    testCases: [
      { input: '3 9 20 null null 15 7', expectedOutput: '3', isHidden: false },
      { input: '1 null 2', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Build tree via queue from level-order, then return 1 + max(depth(left), depth(right)).'],
    editorial: 'Recursive DFS computes height in O(N) time.',
    space: 'O(N)',
    companyTags: ['TCS', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const build=t=>{if(!t.length||t[0]==='null'||!t[0])return null;const root={v:Number(t[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<t.length;h++){const cur=q[h];if(i<t.length&&t[i]!=='null'){cur.l={v:Number(t[i]),l:null,r:null};q.push(cur.l);}i++;if(i<t.length&&t[i]!=='null'){cur.r={v:Number(t[i]),l:null,r:null};q.push(cur.r);}i++;}return root;};const root=build(tok);const dep=n=>n?1+Math.max(dep(n.l),dep(n.r)):0;console.log(dep(root));`
  }),
  P({
    code: 'TR-02', title: 'Level Order Traversal', slug: 'binary-tree-level-order',
    topic: 'Trees', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given level-order tokens (with null), print each tree level on its own line.',
    inputFormat: 'Space-separated level-order tokens.',
    outputFormat: 'One line per tree level.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '3 9 20 null null 15 7', output: '3\n9 20\n15 7', explanation: 'BFS level grouping.' }],
    testCases: [
      { input: '3 9 20 null null 15 7', expectedOutput: '3\n9 20\n15 7', isHidden: false },
      { input: '1 2 3', expectedOutput: '1\n2 3', isHidden: true }
    ],
    hints: ['Use a BFS queue and process current queue length per level.'],
    editorial: 'Standard O(N) BFS traversal.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft', 'Infosys'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let bfs=[root],out=[];while(bfs.length){const nxt=[],vals=[];for(const node of bfs){vals.push(node.v);if(node.l)nxt.push(node.l);if(node.r)nxt.push(node.r);}out.push(vals.join(' '));bfs=nxt;}console.log(out.join('\\n'));`
  }),
  P({
    code: 'TR-03', title: 'Diameter of Binary Tree', slug: 'diameter-binary-tree',
    topic: 'Trees', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Find the length (number of edges) of the longest path between any two nodes in a binary tree.',
    inputFormat: 'Level-order tokens.',
    outputFormat: 'Diameter edge count.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '1 2 3 4 5', output: '3', explanation: 'Path 4-2-1-3 or 5-2-1-3 has 3 edges.' }],
    testCases: [
      { input: '1 2 3 4 5', expectedOutput: '3', isHidden: false },
      { input: '1 2', expectedOutput: '1', isHidden: true }
    ],
    hints: ['At each node, candidate diameter is leftHeight + rightHeight.'],
    editorial: 'Single post-order DFS tracks max(leftH + rightH) in O(N).',
    space: 'O(H)',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let best=0;const dfs=n=>{if(!n)return 0;const lh=dfs(n.l),rh=dfs(n.r);best=Math.max(best,lh+rh);return 1+Math.max(lh,rh);};dfs(root);console.log(best);`
  }),
  P({
    code: 'TR-04', title: 'Balanced Binary Tree Check', slug: 'balanced-binary-tree',
    topic: 'Trees', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Determine if a binary tree is height-balanced (left and right subtree heights differ by at most 1 everywhere).',
    inputFormat: 'Level-order tokens.',
    outputFormat: 'true or false.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '3 9 20 null null 15 7', output: 'true', explanation: 'Balanced.' }],
    testCases: [
      { input: '3 9 20 null null 15 7', expectedOutput: 'true', isHidden: false },
      { input: '1 2 2 3 3 null null 4 4', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Return -1 bottom-up as soon as an imbalance is detected.'],
    editorial: 'Bottom-up DFS runs in O(N) rather than O(N^2).',
    space: 'O(H)',
    companyTags: ['TCS', 'Amazon'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}const chk=n=>{if(!n)return 0;const l=chk(n.l);if(l===-1)return -1;const r=chk(n.r);if(r===-1||Math.abs(l-r)>1)return -1;return 1+Math.max(l,r);};console.log(chk(root)!==-1?'true':'false');`
  }),
  P({
    code: 'TR-05', title: 'Right Side View of Binary Tree', slug: 'binary-tree-right-view',
    topic: 'Trees', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Print the values of nodes visible from the right side of a binary tree from top to bottom.',
    inputFormat: 'Level-order tokens.',
    outputFormat: 'Space-separated values.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '1 2 3 null 5 null 4', output: '1 3 4', explanation: 'Rightmost node at each level.' }],
    testCases: [
      { input: '1 2 3 null 5 null 4', expectedOutput: '1 3 4', isHidden: false },
      { input: '1 2 null 3', expectedOutput: '1 2 3', isHidden: true }
    ],
    hints: ['Take the last node of each BFS level.'],
    editorial: 'BFS collects last element per level in O(N) time.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let bfs=[root],res=[];while(bfs.length){res.push(bfs[bfs.length-1].v);const nxt=[];for(const n of bfs){if(n.l)nxt.push(n.l);if(n.r)nxt.push(n.r);}bfs=nxt;}console.log(res.join(' '));`
  }),
  P({
    code: 'TR-06', title: 'Lowest Common Ancestor of Binary Tree', slug: 'lca-binary-tree',
    topic: 'Trees', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given two node values P and Q and level-order tokens of a binary tree with unique values, find the value of their Lowest Common Ancestor.',
    inputFormat: 'Line 1: P Q. Line 2: level-order tokens.',
    outputFormat: 'LCA node value.',
    constraints: ['2 <= nodes <= 10^4'],
    examples: [{ input: '5 1\n3 5 1 6 2 0 8 null null 7 4', output: '3', explanation: 'LCA of 5 and 1 is 3.' }],
    testCases: [
      { input: '5 1\n3 5 1 6 2 0 8 null null 7 4', expectedOutput: '3', isHidden: false },
      { input: '5 4\n3 5 1 6 2 0 8 null null 7 4', expectedOutput: '5', isHidden: true }
    ],
    hints: ['If root matches P or Q return root; recurse left and right.'],
    editorial: 'When both left and right return non-null, current node is LCA.',
    space: 'O(H)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const all=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const p=Number(all[0]),qv=Number(all[1]),tok=all.slice(2);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}const lca=n=>{if(!n||n.v===p||n.v===qv)return n;const L=lca(n.l),R=lca(n.r);if(L&&R)return n;return L||R;};console.log(lca(root).v);`
  }),
  P({
    code: 'TR-07', title: 'Binary Tree Maximum Path Sum', slug: 'binary-tree-max-path-sum',
    topic: 'Trees', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Find the maximum sum of any non-empty path between any two nodes in a binary tree (node values may be negative).',
    inputFormat: 'Level-order tokens.',
    outputFormat: 'Maximum path sum.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '-10 9 20 null null 15 7', output: '42', explanation: 'Path 15 -> 20 -> 7 sums to 42.' }],
    testCases: [
      { input: '-10 9 20 null null 15 7', expectedOutput: '42', isHidden: false },
      { input: '-3', expectedOutput: '-3', isHidden: true }
    ],
    hints: ['Clamp negative child gains to 0 when propagating upward.'],
    editorial: 'Track global max(val + leftGain + rightGain) while returning val + max(leftGain, rightGain).',
    space: 'O(H)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let best=-Infinity;const dfs=n=>{if(!n)return 0;const lg=Math.max(0,dfs(n.l)),rg=Math.max(0,dfs(n.r));best=Math.max(best,n.v+lg+rg);return n.v+Math.max(lg,rg);};dfs(root);console.log(best);`
  }),
  P({
    code: 'TR-08', title: 'Boundary / Zigzag Level Order Traversal', slug: 'zigzag-level-order',
    topic: 'Trees', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Print zigzag level-order traversal (left-to-right on level 0, right-to-left on level 1, alternating).',
    inputFormat: 'Level-order tokens.',
    outputFormat: 'Space-separated values per level.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '3 9 20 null null 15 7', output: '3\n20 9\n15 7', explanation: 'Level 1 reversed.' }],
    testCases: [
      { input: '3 9 20 null null 15 7', expectedOutput: '3\n20 9\n15 7', isHidden: false },
      { input: '1 2 3 4 5', expectedOutput: '1\n3 2\n4 5', isHidden: true }
    ],
    hints: ['Toggle reverse flag at every BFS wave.'],
    editorial: 'Standard BFS with alternating array reversal.',
    space: 'O(N)',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let bfs=[root],rev=false,out=[];while(bfs.length){const vals=[],nxt=[];for(const n of bfs){vals.push(n.v);if(n.l)nxt.push(n.l);if(n.r)nxt.push(n.r);}if(rev)vals.reverse();out.push(vals.join(' '));rev=!rev;bfs=nxt;}console.log(out.join('\\n'));`
  }),

  // ================= 14. BINARY SEARCH TREES (6) =================
  P({
    code: 'BST-01', title: 'Validate Binary Search Tree', slug: 'validate-bst',
    topic: 'Binary Search Trees', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given level-order tokens of a binary tree, check if it is a strictly valid Binary Search Tree.',
    inputFormat: 'Level-order tokens.',
    outputFormat: 'true or false.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '2 1 3', output: 'true', explanation: '1 < 2 < 3.' }],
    testCases: [
      { input: '2 1 3', expectedOutput: 'true', isHidden: false },
      { input: '5 1 4 null null 3 6', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Pass (minBound, maxBound) strictly down the recursion.'],
    editorial: 'Checking only immediate children fails; subtree bounds must propagate.',
    space: 'O(H)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}const ok=(n,lo,hi)=>!n?true:(n.v>lo&&n.v<hi&&ok(n.l,lo,n.v)&&ok(n.r,n.v,hi));console.log(ok(root,-Infinity,Infinity)?'true':'false');`
  }),
  P({
    code: 'BST-02', title: 'Kth Smallest Element in BST', slug: 'kth-smallest-bst',
    topic: 'Binary Search Trees', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given K and level-order tokens of a valid BST, find the Kth smallest element (1-indexed).',
    inputFormat: 'Line 1: K. Line 2: level-order tokens.',
    outputFormat: 'Kth smallest integer.',
    constraints: ['1 <= K <= nodes <= 10^4'],
    examples: [{ input: '1\n3 1 4 null 2', output: '1', explanation: 'Inorder is 1,2,3,4.' }],
    testCases: [
      { input: '1\n3 1 4 null 2', expectedOutput: '1', isHidden: false },
      { input: '3\n5 3 6 2 4 null null 1', expectedOutput: '3', isHidden: true }
    ],
    hints: ['Inorder traversal of a BST visits keys in ascending order.'],
    editorial: 'Stop inorder traversal as soon as Kth element is reached.',
    space: 'O(H)',
    companyTags: ['Amazon', 'Google'],
    jsSolution: `const fs=require('fs');const all=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const k=Number(all[0]),tok=all.slice(1);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let cnt=0,ans=null;const ino=n=>{if(!n||ans!==null)return;ino(n.l);cnt++;if(cnt===k){ans=n.v;return;}ino(n.r);};ino(root);console.log(ans);`
  }),
  P({
    code: 'BST-03', title: 'Lowest Common Ancestor in BST', slug: 'lca-in-bst',
    topic: 'Binary Search Trees', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given P, Q and level-order tokens of a valid BST, find LCA(P, Q) exploiting BST ordering.',
    inputFormat: 'Line 1: P Q. Line 2: level-order tokens.',
    outputFormat: 'LCA value.',
    constraints: ['2 <= nodes <= 10^4'],
    examples: [{ input: '2 8\n6 2 8 0 4 7 9', output: '6', explanation: '2 < 6 < 8 so 6 is split point.' }],
    testCases: [
      { input: '2 8\n6 2 8 0 4 7 9', expectedOutput: '6', isHidden: false },
      { input: '2 4\n6 2 8 0 4 7 9', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Walk left if both P,Q < node; walk right if both > node.'],
    editorial: 'O(H) iterative walk with O(1) space.',
    time: 'O(H)',
    companyTags: ['TCS', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const all=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const p=Number(all[0]),qv=Number(all[1]),tok=all.slice(2);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let cur=root;while(cur){if(p<cur.v&&qv<cur.v)cur=cur.l;else if(p>cur.v&&qv>cur.v)cur=cur.r;else break;}console.log(cur.v);`
  }),
  P({
    code: 'BST-04', title: 'Range Sum of BST', slug: 'range-sum-bst',
    topic: 'Binary Search Trees', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Given L, R and level-order BST tokens, compute the sum of all node values in [L, R].',
    inputFormat: 'Line 1: L R. Line 2: level-order tokens.',
    outputFormat: 'Integer sum.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '7 15\n10 5 15 3 7 null 18', output: '32', explanation: '7 + 10 + 15 = 32.' }],
    testCases: [
      { input: '7 15\n10 5 15 3 7 null 18', expectedOutput: '32', isHidden: false },
      { input: '6 10\n10 5 15 3 7 13 18 1 null 6', expectedOutput: '23', isHidden: true }
    ],
    hints: ['Prune left branch when node.v <= L and right branch when node.v >= R.'],
    editorial: 'BST pruning skips out-of-range subtrees.',
    space: 'O(H)',
    companyTags: ['Google', 'Accenture'],
    jsSolution: `const fs=require('fs');const all=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const L=Number(all[0]),R=Number(all[1]),tok=all.slice(2);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}const dfs=n=>{if(!n)return 0;let s=(n.v>=L&&n.v<=R)?n.v:0;if(n.v>L)s+=dfs(n.l);if(n.v<R)s+=dfs(n.r);return s;};console.log(dfs(root));`
  }),
  P({
    code: 'BST-05', title: 'Floor and Ceil in BST', slug: 'floor-ceil-bst',
    topic: 'Binary Search Trees', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given key X and level-order BST tokens, print floor(X) (largest <= X) and ceil(X) (smallest >= X), using -1 if missing.',
    inputFormat: 'Line 1: X. Line 2: level-order tokens.',
    outputFormat: 'floor ceil.',
    constraints: ['1 <= nodes <= 10^4'],
    examples: [{ input: '5\n8 4 12 2 6 10 14', output: '4 6', explanation: '4 <= 5 <= 6.' }],
    testCases: [
      { input: '5\n8 4 12 2 6 10 14', expectedOutput: '4 6', isHidden: false },
      { input: '1\n8 4 12', expectedOutput: '-1 4', isHidden: true }
    ],
    hints: ['Walk down iteratively updating floor when cur.v <= X and ceil when cur.v >= X.'],
    editorial: 'O(H) search without extra array.',
    time: 'O(H)',
    companyTags: ['Infosys', 'Amazon'],
    jsSolution: `const fs=require('fs');const all=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const x=Number(all[0]),tok=all.slice(1);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let fl=-1,ce=-1,cur=root;while(cur){if(cur.v===x){fl=ce=x;break;}if(cur.v<x){fl=cur.v;cur=cur.r;}else{ce=cur.v;cur=cur.l;}}console.log(fl+' '+ce);`
  }),
  P({
    code: 'BST-06', title: 'Recover BST Two Swapped Nodes Count/Values', slug: 'recover-bst-swapped',
    topic: 'Binary Search Trees', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Two nodes of a BST were swapped by mistake. Print the sorted pair of swapped values (smaller larger).',
    inputFormat: 'Level-order tokens.',
    outputFormat: 'smaller larger.',
    constraints: ['2 <= nodes <= 10^4'],
    examples: [{ input: '1 3 null null 2', output: '1 3', explanation: 'Inorder 3,2,1 has swapped 1 and 3.' }],
    testCases: [
      { input: '1 3 null null 2', expectedOutput: '1 3', isHidden: false },
      { input: '3 1 4 null null 2', expectedOutput: '2 3', isHidden: true }
    ],
    hints: ['Find inversions in inorder traversal (first and second anomalies).'],
    editorial: 'Morris or standard inorder locates the 1 or 2 descending pairs in O(N).',
    space: 'O(H)',
    companyTags: ['Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const tok=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const root={v:Number(tok[0]),l:null,r:null},q=[root];let i=1;for(let h=0;h<q.length&&i<tok.length;h++){const c=q[h];if(tok[i]&&tok[i]!=='null'){c.l={v:Number(tok[i]),l:null,r:null};q.push(c.l);}i++;if(tok[i]&&tok[i]!=='null'){c.r={v:Number(tok[i]),l:null,r:null};q.push(c.r);}i++;}let prev=null,f=null,s=null;const ino=n=>{if(!n)return;ino(n.l);if(prev&&n.v<prev.v){if(!f)f=prev;s=n;}prev=n;ino(n.r);};ino(root);console.log(Math.min(f.v,s.v)+' '+Math.max(f.v,s.v));`
  })
];
