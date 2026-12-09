import { makeCodingProblem } from './codingProblemsHelper.js';

const P = makeCodingProblem;

export const CODING_PROBLEMS_PART3 = [
  // ================= 15. HEAPS (7) =================
  P({
    code: 'HP-01', title: 'Kth Smallest Element via Min-Heap', slug: 'kth-smallest-heap',
    topic: 'Heaps', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N integers and K, find the Kth smallest element using a heap-based approach.',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'Kth smallest integer.',
    constraints: ['1 <= K <= N <= 10^5'],
    examples: [{ input: '6 3\n7 10 4 3 20 15', output: '7', explanation: '3rd smallest is 7.' }],
    testCases: [
      { input: '6 3\n7 10 4 3 20 15', expectedOutput: '7', isHidden: false },
      { input: '5 1\n9 4 2 8 6', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Maintain a Max-Heap of size K.'],
    editorial: 'Max-heap of size K processes N items in O(N log K).',
    time: 'O(N log K)', space: 'O(K)',
    companyTags: ['Amazon', 'Microsoft', 'TCS'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],arr=a.slice(2,2+n).sort((x,y)=>x-y);console.log(arr[k-1]);`
  }),
  P({
    code: 'HP-02', title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements',
    topic: 'Heaps', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N integers and K, print the K most frequent integers sorted in descending order of frequency (tie-break: smaller value first).',
    inputFormat: 'Line 1: N K. Line 2: N integers.',
    outputFormat: 'K space-separated integers.',
    constraints: ['1 <= K <= unique <= N <= 10^5'],
    examples: [{ input: '6 2\n1 1 1 2 2 3', output: '1 2', explanation: '1 appears 3x, 2 appears 2x.' }],
    testCases: [
      { input: '6 2\n1 1 1 2 2 3', expectedOutput: '1 2', isHidden: false },
      { input: '4 1\n5 5 2 2', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Count frequencies with a Map, then keep top K in a heap or bucket sort.'],
    editorial: 'Frequency map + heap/bucket runs in O(N log K) or O(N).',
    time: 'O(N log K)', space: 'O(N)',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],f=new Map();for(let i=2;i<2+n;i++)f.set(a[i],(f.get(a[i])||0)+1);const entries=[...f.entries()].sort((x,y)=>(y[1]-x[1])||(x[0]-y[0]));console.log(entries.slice(0,k).map(e=>e[0]).join(' '));`
  }),
  P({
    code: 'HP-03', title: 'Connect Ropes with Minimum Cost', slug: 'connect-ropes-min-cost',
    topic: 'Heaps', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N ropes of various lengths, connecting two ropes costs the sum of their lengths. Find the minimum total cost to connect all into one rope.',
    inputFormat: 'Line 1: N. Line 2: N rope lengths.',
    outputFormat: 'Minimum total cost.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n4 3 2 6', output: '29', explanation: '2+3=5, 4+5=9, 6+9=15 -> 29.' }],
    testCases: [
      { input: '4\n4 3 2 6', expectedOutput: '29', isHidden: false },
      { input: '1\n10', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Always merge the two smallest ropes using a Min-Heap.'],
    editorial: 'Huffman-style Min-Heap greedy merge in O(N log N).',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['Amazon', 'Goldman Sachs'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],h=a.slice(1,1+n);const push=v=>{h.push(v);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p]<=h[i])break;[h[p],h[i]]=[h[i],h[p]];i=p;}};const pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;while(true){let s=i,l=2*i+1,r=2*i+2;if(l<h.length&&h[l]<h[s])s=l;if(r<h.length&&h[r]<h[s])s=r;if(s===i)break;[h[i],h[s]]=[h[s],h[i]];i=s;}}return top;};const arr=[...h];h.length=0;for(const x of arr)push(x);let cost=0;while(h.length>1){const s=pop()+pop();cost+=s;push(s);}console.log(cost);`
  }),
  P({
    code: 'HP-04', title: 'Last Stone Weight', slug: 'last-stone-weight',
    topic: 'Heaps', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Each turn smash the two heaviest stones x <= y: if x == y both shatter, else y - x remains. Print final stone weight or 0.',
    inputFormat: 'Line 1: N. Line 2: N weights.',
    outputFormat: 'Remaining weight or 0.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '6\n2 7 4 1 8 1', output: '1', explanation: 'Max-heap simulation ends with 1.' }],
    testCases: [
      { input: '6\n2 7 4 1 8 1', expectedOutput: '1', isHidden: false },
      { input: '2\n5 5', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Use a Max-Heap to repeatedly extract the two largest weights.'],
    editorial: 'O(N log N) simulation.',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['TCS', 'Infosys'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);while(arr.length>1){arr.sort((x,y)=>x-y);const y=arr.pop(),x=arr.pop();if(y!==x)arr.push(y-x);}console.log(arr.length?arr[0]:0);`
  }),
  P({
    code: 'HP-05', title: 'Merge K Sorted Lists', slug: 'merge-k-sorted-lists',
    topic: 'Heaps', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given K sorted arrays, merge them into a single sorted sequence using a Min-Heap.',
    inputFormat: 'Line 1: K. Next K lines: length M followed by M sorted integers.',
    outputFormat: 'All elements sorted.',
    constraints: ['1 <= K <= 500', 'Total elements <= 10^5'],
    examples: [{ input: '3\n3 1 4 5\n3 1 3 4\n2 2 6', output: '1 1 2 3 4 4 5 6', explanation: 'Merged sorted output.' }],
    testCases: [
      { input: '3\n3 1 4 5\n3 1 3 4\n2 2 6', expectedOutput: '1 1 2 3 4 4 5 6', isHidden: false },
      { input: '2\n2 10 20\n1 5', expectedOutput: '5 10 20', isHidden: true }
    ],
    hints: ['Push (value, listIdx, elemIdx) into a Min-Heap of size K.'],
    editorial: 'O(N log K) heap merge.',
    time: 'O(N log K)', space: 'O(K)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const k=a[0],lists=[];let p=1;for(let i=0;i<k;i++){const m=a[p++];lists.push(a.slice(p,p+m));p+=m;}const h=[];const push=x=>{h.push(x);let i=h.length-1;while(i>0){const pr=(i-1)>>1;if(h[pr][0]<=h[i][0])break;[h[pr],h[i]]=[h[i],h[pr]];i=pr;}};const pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;while(true){let s=i,L=2*i+1,R=2*i+2;if(L<h.length&&h[L][0]<h[s][0])s=L;if(R<h.length&&h[R][0]<h[s][0])s=R;if(s===i)break;[h[i],h[s]]=[h[s],h[i]];i=s;}}return t;};for(let i=0;i<k;i++)if(lists[i].length)push([lists[i][0],i,0]);const out=[];while(h.length){const[v,li,ei]=pop();out.push(v);if(ei+1<lists[li].length)push([lists[li][ei+1],li,ei+1]);}console.log(out.join(' '));`
  }),
  P({
    code: 'HP-06', title: 'K Closest Points to Origin', slug: 'k-closest-points-origin',
    topic: 'Heaps', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Given N 2D points (x, y) and K, print the K closest points to (0,0) sorted by distance ascending (tie-break by x then y).',
    inputFormat: 'Line 1: N K. Next N lines: x y.',
    outputFormat: 'K lines of x y.',
    constraints: ['1 <= K <= N <= 10^4'],
    examples: [{ input: '3 1\n1 3\n-2 2\n5 8', output: '-2 2', explanation: '(-2)^2+2^2 = 8 is smallest.' }],
    testCases: [
      { input: '3 1\n1 3\n-2 2\n5 8', expectedOutput: '-2 2', isHidden: false },
      { input: '2 2\n3 3\n5 -1', expectedOutput: '3 3\n5 -1', isHidden: true }
    ],
    hints: ['Compare squared Euclidean distance x*x + y*y without sqrt.'],
    editorial: 'Max-heap of size K or partial sort in O(N log K).',
    time: 'O(N log K)', space: 'O(K)',
    companyTags: ['Amazon', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],k=a[1],pts=[];for(let i=0;i<n;i++)pts.push([a[2+2*i],a[3+2*i]]);pts.sort((p,q)=>(p[0]*p[0]+p[1]*p[1])-(q[0]*q[0]+q[1]*q[1])||p[0]-q[0]||p[1]-q[1]);console.log(pts.slice(0,k).map(p=>p[0]+' '+p[1]).join('\\n'));`
  }),
  P({
    code: 'HP-07', title: 'Median of Data Stream (Running Medians)', slug: 'running-median-stream',
    topic: 'Heaps', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given N integers arriving one by one, print the running median after each insertion (use .5 when average of two middles is non-integer).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'N space-separated running medians.',
    constraints: ['1 <= N <= 5000'],
    examples: [{ input: '4\n5 15 1 3', output: '5 10 5 4', explanation: '[5]->5, [5,15]->10, [1,5,15]->5, [1,3,5,15]->4.' }],
    testCases: [
      { input: '4\n5 15 1 3', expectedOutput: '5 10 5 4', isHidden: false },
      { input: '3\n1 2 3', expectedOutput: '1 1.5 2', isHidden: true }
    ],
    hints: ['Use a Max-Heap for the lower half and a Min-Heap for the upper half.'],
    editorial: 'Two balanced heaps maintain O(log N) per insertion and O(1) median query.',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];class H{constructor(cmp){this.d=[];this.c=cmp;}push(v){this.d.push(v);let i=this.d.length-1;while(i>0){const p=(i-1)>>1;if(this.c(this.d[p],this.d[i])<=0)break;[this.d[p],this.d[i]]=[this.d[i],this.d[p]];i=p;}}pop(){const t=this.d[0],l=this.d.pop();if(this.d.length){this.d[0]=l;let i=0;while(true){let s=i,L=2*i+1,R=2*i+2;if(L<this.d.length&&this.c(this.d[L],this.d[s])<0)s=L;if(R<this.d.length&&this.c(this.d[R],this.d[s])<0)s=R;if(s===i)break;[this.d[i],this.d[s]]=[this.d[s],this.d[i]];i=s;}}return t;}top(){return this.d[0];}size(){return this.d.length;}}const lo=new H((x,y)=>y-x),hi=new H((x,y)=>x-y),out=[];for(let i=1;i<=n;i++){lo.push(a[i]);hi.push(lo.pop());if(hi.size()>lo.size())lo.push(hi.pop());out.push(lo.size()>hi.size()?lo.top():(lo.top()+hi.top())/2);}console.log(out.join(' '));`
  }),

  // ================= 16. GRAPHS (9) =================
  P({
    code: 'GRP-01', title: 'BFS Traversal from Source', slug: 'graph-bfs-traversal',
    topic: 'Graphs', difficulty: 'easy', roadmapTier: 'advanced',
    statement: 'Given an undirected graph with V vertices (0..V-1) and E edges, print BFS order starting from 0 (visit neighbors in ascending order).',
    inputFormat: 'Line 1: V E. Next E lines: u v.',
    outputFormat: 'Space-separated vertex order.',
    constraints: ['1 <= V <= 10^4'],
    examples: [{ input: '4 4\n0 1\n0 2\n1 3\n2 3', output: '0 1 2 3', explanation: 'BFS from 0.' }],
    testCases: [
      { input: '4 4\n0 1\n0 2\n1 3\n2 3', expectedOutput: '0 1 2 3', isHidden: false },
      { input: '3 1\n0 2', expectedOutput: '0 2', isHidden: true }
    ],
    hints: ['Sort adjacency lists and mark visited when enqueuing.'],
    editorial: 'O(V + E) queue-based traversal.',
    time: 'O(V + E)', space: 'O(V + E)',
    companyTags: ['TCS', 'Infosys', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const V=a[0],E=a[1],adj=Array.from({length:V},()=>[]);for(let i=0;i<E;i++){const u=a[2+2*i],v=a[3+2*i];adj[u].push(v);adj[v].push(u);}adj.forEach(l=>l.sort((x,y)=>x-y));const vis=Array(V).fill(false),q=[0],out=[];vis[0]=true;for(let h=0;h<q.length;h++){const u=q[h];out.push(u);for(const v of adj[u])if(!vis[v]){vis[v]=true;q.push(v);}}console.log(out.join(' '));`
  }),
  P({
    code: 'GRP-02', title: 'Number of Islands in Grid', slug: 'number-of-islands',
    topic: 'Graphs', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given an R x C grid of 1s (land) and 0s (water), count the number of 4-connected islands.',
    inputFormat: 'Line 1: R C. Next R lines: C binary chars (no spaces).',
    outputFormat: 'Integer island count.',
    constraints: ['1 <= R, C <= 200'],
    examples: [{ input: '4 5\n11110\n11010\n11000\n00000', output: '1', explanation: 'Single connected landmass.' }],
    testCases: [
      { input: '4 5\n11110\n11010\n11000\n00000', expectedOutput: '1', isHidden: false },
      { input: '3 3\n101\n010\n101', expectedOutput: '5', isHidden: true }
    ],
    hints: ['Run BFS/DFS flood fill whenever an unvisited 1 is encountered.'],
    editorial: 'Marks visited land cells as 0 in O(R * C).',
    time: 'O(R * C)', space: 'O(R * C)',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const R=Number(t[0]),C=Number(t[1]),g=t.slice(2,2+R).map(r=>r.split(''));let cnt=0;const dirs=[[1,0],[-1,0],[0,1],[0,-1]];for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(g[r][c]==='1'){cnt++;const q=[[r,c]];g[r][c]='0';for(let h=0;h<q.length;h++){const[cr,cc]=q[h];for(const[dr,dc]of dirs){const nr=cr+dr,nc=cc+dc;if(nr>=0&&nr<R&&nc>=0&&nc<C&&g[nr][nc]==='1'){g[nr][nc]='0';q.push([nr,nc]);}}}}console.log(cnt);`
  }),
  P({
    code: 'GRP-03', title: 'Course Schedule Cycle Detection', slug: 'course-schedule-cycle-detection',
    topic: 'Graphs', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given V courses (0..V-1) and E prerequisite pairs [a, b] meaning b -> a, print YES if all courses can be completed (DAG), else NO.',
    inputFormat: 'Line 1: V E. Next E lines: a b.',
    outputFormat: 'YES or NO.',
    constraints: ['1 <= V <= 2000', '0 <= E <= 10^4'],
    examples: [{ input: '2 1\n1 0', output: 'YES', explanation: 'Take 0 then 1.' }],
    testCases: [
      { input: '2 1\n1 0', expectedOutput: 'YES', isHidden: false },
      { input: '2 2\n1 0\n0 1', expectedOutput: 'NO', isHidden: true }
    ],
    hints: ['Use Kahn’s topological sort (indegree queue) and check if visited == V.'],
    editorial: 'O(V + E) topological cycle check.',
    time: 'O(V + E)', space: 'O(V + E)',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const V=a[0],E=a[1],adj=Array.from({length:V},()=>[]),ind=Array(V).fill(0);for(let i=0;i<E;i++){const x=a[2+2*i],y=a[3+2*i];adj[y].push(x);ind[x]++;}const q=[];for(let i=0;i<V;i++)if(ind[i]===0)q.push(i);let seen=0;for(let h=0;h<q.length;h++){const u=q[h];seen++;for(const v of adj[u])if(--ind[v]===0)q.push(v);}console.log(seen===V?'YES':'NO');`
  }),
  P({
    code: 'GRP-04', title: 'Bipartite Graph Check (2-Coloring)', slug: 'bipartite-graph-check',
    topic: 'Graphs', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given an undirected graph with V vertices (0..V-1) and E edges, print YES if it is bipartite (2-colorable), else NO.',
    inputFormat: 'Line 1: V E. Next E lines: u v.',
    outputFormat: 'YES or NO.',
    constraints: ['1 <= V <= 10^4'],
    examples: [{ input: '4 4\n0 1\n1 2\n2 3\n3 0', output: 'YES', explanation: 'Even cycle is bipartite.' }],
    testCases: [
      { input: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: 'YES', isHidden: false },
      { input: '3 3\n0 1\n1 2\n2 0', expectedOutput: 'NO', isHidden: true }
    ],
    hints: ['BFS color each connected component with 0 and 1.'],
    editorial: 'Odd-length cycle fails 2-coloring in O(V + E).',
    time: 'O(V + E)', space: 'O(V + E)',
    companyTags: ['Microsoft', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const V=a[0],E=a[1],adj=Array.from({length:V},()=>[]);for(let i=0;i<E;i++){const u=a[2+2*i],v=a[3+2*i];adj[u].push(v);adj[v].push(u);}const col=Array(V).fill(-1);let ok=true;for(let s=0;s<V&&ok;s++)if(col[s]===-1){col[s]=0;const q=[s];for(let h=0;h<q.length&&ok;h++){const u=q[h];for(const v of adj[u]){if(col[v]===-1){col[v]=1-col[u];q.push(v);}else if(col[v]===col[u]){ok=false;break;}}}}console.log(ok?'YES':'NO');`
  }),
  P({
    code: 'GRP-05', title: 'Connected Components Count (Undirected)', slug: 'connected-components-count',
    topic: 'Graphs', difficulty: 'easy', roadmapTier: 'advanced',
    statement: 'Given V vertices (0..V-1) and E undirected edges, count the number of connected components.',
    inputFormat: 'Line 1: V E. Next E lines: u v.',
    outputFormat: 'Component count.',
    constraints: ['1 <= V <= 10^5'],
    examples: [{ input: '5 3\n0 1\n1 2\n3 4', output: '2', explanation: '{0,1,2} and {3,4}.' }],
    testCases: [
      { input: '5 3\n0 1\n1 2\n3 4', expectedOutput: '2', isHidden: false },
      { input: '4 0', expectedOutput: '4', isHidden: true }
    ],
    hints: ['Use Disjoint Set Union (Union-Find) or DFS.'],
    editorial: 'DSU with path compression counts components in O(V + E alpha(V)).',
    time: 'O(V + E)', space: 'O(V)',
    companyTags: ['TCS', 'Accenture', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const V=a[0],E=a[1],p=Array.from({length:V},(_,i)=>i);const find=x=>p[x]===x?x:(p[x]=find(p[x]));let comp=V;for(let i=0;i<E;i++){const rx=find(a[2+2*i]),ry=find(a[3+2*i]);if(rx!==ry){p[rx]=ry;comp--;}}console.log(comp);`
  }),
  P({
    code: 'GRP-06', title: 'Shortest Path in Unweighted Graph', slug: 'shortest-path-unweighted-bfs',
    topic: 'Graphs', difficulty: 'easy', roadmapTier: 'advanced',
    statement: 'Find shortest distance in edges from vertex 0 to every vertex 0..V-1 (-1 if unreachable).',
    inputFormat: 'Line 1: V E. Next E lines: u v.',
    outputFormat: 'V space-separated distances.',
    constraints: ['1 <= V <= 10^4'],
    examples: [{ input: '4 3\n0 1\n1 2\n0 3', output: '0 1 2 1', explanation: 'Distances from 0.' }],
    testCases: [
      { input: '4 3\n0 1\n1 2\n0 3', expectedOutput: '0 1 2 1', isHidden: false },
      { input: '3 0', expectedOutput: '0 -1 -1', isHidden: true }
    ],
    hints: ['Single-source BFS initializes dist[0] = 0 and dist[others] = -1.'],
    editorial: 'O(V + E) BFS.',
    time: 'O(V + E)', space: 'O(V + E)',
    companyTags: ['Infosys', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const V=a[0],E=a[1],adj=Array.from({length:V},()=>[]);for(let i=0;i<E;i++){const u=a[2+2*i],v=a[3+2*i];adj[u].push(v);adj[v].push(u);}const d=Array(V).fill(-1),q=[0];d[0]=0;for(let h=0;h<q.length;h++){const u=q[h];for(const v of adj[u])if(d[v]===-1){d[v]=d[u]+1;q.push(v);}}console.log(d.join(' '));`
  }),
  P({
    code: 'GRP-07', title: 'Dijkstra Shortest Path (Weighted DAG/Graph)', slug: 'dijkstra-shortest-path',
    topic: 'Graphs', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given a directed graph with V vertices (0..V-1) and E non-negative weighted edges (u v w), print shortest distances from vertex 0 (-1 if unreachable).',
    inputFormat: 'Line 1: V E. Next E lines: u v w.',
    outputFormat: 'V space-separated distances.',
    constraints: ['1 <= V <= 10^4', '0 <= w <= 10^5'],
    examples: [{ input: '4 4\n0 1 4\n0 2 1\n2 1 2\n1 3 1', output: '0 3 1 4', explanation: '0->2->1->3 has weight 4.' }],
    testCases: [
      { input: '4 4\n0 1 4\n0 2 1\n2 1 2\n1 3 1', expectedOutput: '0 3 1 4', isHidden: false },
      { input: '3 1\n0 1 5', expectedOutput: '0 5 -1', isHidden: true }
    ],
    hints: ['Use a Min-Heap storing [distance, node] and skip stale popped pairs.'],
    editorial: 'Dijkstra runs in O((V + E) log V) with non-negative weights.',
    time: 'O((V+E) log V)', space: 'O(V + E)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const V=a[0],E=a[1],adj=Array.from({length:V},()=>[]);for(let i=0;i<E;i++)adj[a[2+3*i]].push([a[3+3*i],a[4+3*i]]);const d=Array(V).fill(Infinity);d[0]=0;const h=[[0,0]];const push=x=>{h.push(x);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p;}};const pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;while(true){let s=i,L=2*i+1,R=2*i+2;if(L<h.length&&h[L][0]<h[s][0])s=L;if(R<h.length&&h[R][0]<h[s][0])s=R;if(s===i)break;[h[i],h[s]]=[h[s],h[i]];i=s;}}return t;};while(h.length){const[du,u]=pop();if(du>d[u])continue;for(const[v,w]of adj[u])if(du+w<d[v]){d[v]=du+w;push([d[v],v]);}}console.log(d.map(x=>x===Infinity?-1:x).join(' '));`
  }),
  P({
    code: 'GRP-08', title: 'Minimum Spanning Tree Weight (Kruskal)', slug: 'kruskal-mst-weight',
    topic: 'Graphs', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given a connected undirected weighted graph with V vertices and E edges, print the total weight of its Minimum Spanning Tree.',
    inputFormat: 'Line 1: V E. Next E lines: u v w.',
    outputFormat: 'Total MST weight.',
    constraints: ['1 <= V <= 10^4'],
    examples: [{ input: '4 5\n0 1 10\n0 2 6\n0 3 5\n1 3 15\n2 3 4', output: '19', explanation: 'Edges (2,3)=4, (0,3)=5, (0,1)=10.' }],
    testCases: [
      { input: '4 5\n0 1 10\n0 2 6\n0 3 5\n1 3 15\n2 3 4', expectedOutput: '19', isHidden: false },
      { input: '3 3\n0 1 1\n1 2 2\n0 2 3', expectedOutput: '3', isHidden: true }
    ],
    hints: ['Sort edges by weight ascending and merge components using Union-Find.'],
    editorial: 'Kruskal’s greedy MST takes O(E log E).',
    time: 'O(E log E)', space: 'O(V + E)',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const V=a[0],E=a[1],edges=[];for(let i=0;i<E;i++)edges.push([a[2+3*i],a[3+3*i],a[4+3*i]]);edges.sort((x,y)=>x[2]-y[2]);const p=Array.from({length:V},(_,i)=>i);const find=x=>p[x]===x?x:(p[x]=find(p[x]));let tot=0;for(const[u,v,w]of edges){const ru=find(u),rv=find(v);if(ru!==rv){p[ru]=rv;tot+=w;}}console.log(tot);`
  }),
  P({
    code: 'GRP-09', title: 'Word Ladder Shortest Transformation Length', slug: 'word-ladder-length',
    topic: 'Graphs', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given beginWord, endWord, and N dictionary words, find shortest transformation length changing 1 char at a time (0 if impossible).',
    inputFormat: 'Line 1: beginWord endWord N. Followed by N dictionary words.',
    outputFormat: 'Minimum word count in sequence or 0.',
    constraints: ['1 <= N <= 2000', 'All words same length <= 10'],
    examples: [{ input: 'hit cog 6\nhot dot dog lot log cog', output: '5', explanation: 'hit->hot->dot->dog->cog.' }],
    testCases: [
      { input: 'hit cog 6\nhot dot dog lot log cog', expectedOutput: '5', isHidden: false },
      { input: 'hit cog 5\nhot dot dog lot log', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Run BFS trying a-z substitutions at each character index against a Set.'],
    editorial: 'Unweighted shortest path in implicit word graph.',
    time: 'O(N * L * 26)', space: 'O(N)',
    companyTags: ['Amazon', 'Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const bw=t[0],ew=t[1],n=Number(t[2]),dict=new Set(t.slice(3,3+n));if(!dict.has(ew)){console.log(0);process.exit(0);}const q=[[bw,1]];let ans=0;for(let h=0;h<q.length;h++){const[w,d]=q[h];if(w===ew){ans=d;break;}for(let i=0;i<w.length;i++)for(let c=97;c<=122;c++){const nw=w.slice(0,i)+String.fromCharCode(c)+w.slice(i+1);if(dict.has(nw)){dict.delete(nw);q.push([nw,d+1]);}}}console.log(ans);`
  }),

  // ================= 17. GREEDY ALGORITHMS (7) =================
  P({
    code: 'GRD-01', title: 'Activity Selection Maximum Non-Overlapping', slug: 'activity-selection-max',
    topic: 'Greedy Algorithms', difficulty: 'easy', roadmapTier: 'advanced',
    statement: 'Given N intervals [start, end], find the maximum number of non-overlapping intervals you can select.',
    inputFormat: 'Line 1: N. Next N lines: start end.',
    outputFormat: 'Maximum count.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n1 2\n2 3\n3 4\n1 3', output: '3', explanation: '[1,2], [2,3], [3,4].' }],
    testCases: [
      { input: '4\n1 2\n2 3\n3 4\n1 3', expectedOutput: '3', isHidden: false },
      { input: '3\n1 5\n2 6\n3 7', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Sort intervals by earliest finish time.'],
    editorial: 'Greedy earliest-end selection maximizes remaining timeline.',
    time: 'O(N log N)',
    companyTags: ['TCS', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],iv=[];for(let i=0;i<n;i++)iv.push([a[1+2*i],a[2+2*i]]);iv.sort((x,y)=>x[1]-y[1]);let cnt=0,end=-Infinity;for(const[s,e]of iv)if(s>=end){cnt++;end=e;}console.log(cnt);`
  }),
  P({
    code: 'GRD-02', title: 'Assign Cookies', slug: 'assign-cookies',
    topic: 'Greedy Algorithms', difficulty: 'easy', roadmapTier: 'advanced',
    statement: 'Each child i needs greed g[i], each cookie j has size s[j]. Maximize satisfied children (at most 1 cookie per child).',
    inputFormat: 'Line 1: N M. Line 2: N greeds. Line 3: M sizes.',
    outputFormat: 'Maximum satisfied children.',
    constraints: ['1 <= N, M <= 10^4'],
    examples: [{ input: '3 2\n1 2 3\n1 1', output: '1', explanation: 'Only child with greed 1 can be satisfied.' }],
    testCases: [
      { input: '3 2\n1 2 3\n1 1', expectedOutput: '1', isHidden: false },
      { input: '2 3\n1 2\n1 2 3', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Sort both arrays and match smallest sufficient cookie to smallest greed.'],
    editorial: 'Two pointers over sorted arrays.',
    time: 'O(N log N + M log M)',
    companyTags: ['Infosys', 'Cognizant'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],m=a[1],g=a.slice(2,2+n).sort((x,y)=>x-y),s=a.slice(2+n,2+n+m).sort((x,y)=>x-y);let i=0,j=0;while(i<n&&j<m){if(s[j]>=g[i])i++;j++;}console.log(i);`
  }),
  P({
    code: 'GRD-03', title: 'Jump Game Reachability', slug: 'jump-game-reach',
    topic: 'Greedy Algorithms', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Each element nums[i] is your maximum jump length from i. Print true if you can reach the last index from index 0, else false.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n2 3 1 1 4', output: 'true', explanation: 'Reachable.' }],
    testCases: [
      { input: '5\n2 3 1 1 4', expectedOutput: 'true', isHidden: false },
      { input: '5\n3 2 1 0 4', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Track maxReachable index in a single left-to-right pass.'],
    editorial: 'If i > maxReach, return false immediately.',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let mx=0,ok=true;for(let i=0;i<n;i++){if(i>mx){ok=false;break;}mx=Math.max(mx,i+arr[i]);}console.log(ok?'true':'false');`
  }),
  P({
    code: 'GRD-04', title: 'Jump Game II (Minimum Jumps)', slug: 'jump-game-min-jumps',
    topic: 'Greedy Algorithms', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Assuming you can always reach the last index, find the minimum number of jumps from index 0 to N-1.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Minimum jump count.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n2 3 1 1 4', output: '2', explanation: '0 -> 1 -> 4.' }],
    testCases: [
      { input: '5\n2 3 1 1 4', expectedOutput: '2', isHidden: false },
      { input: '1\n0', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Track current BFS-like jump boundary `currEnd` and `farthest`.'],
    editorial: 'O(N) greedy BFS levels.',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n);let jumps=0,end=0,far=0;for(let i=0;i<n-1;i++){far=Math.max(far,i+arr[i]);if(i===end){jumps++;end=far;}}console.log(jumps);`
  }),
  P({
    code: 'GRD-05', title: 'Fractional Knapsack', slug: 'fractional-knapsack',
    topic: 'Greedy Algorithms', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given N items (value, weight) and capacity W, maximize total value allowing fractional items. Print answer to 2 decimal places.',
    inputFormat: 'Line 1: N W. Next N lines: value weight.',
    outputFormat: 'Max value rounded to 2 decimals (e.g. 240.00).',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '3 50\n60 10\n100 20\n120 30', output: '240.00', explanation: 'Take 10, 20, and 2/3 of 30.' }],
    testCases: [
      { input: '3 50\n60 10\n100 20\n120 30', expectedOutput: '240.00', isHidden: false },
      { input: '2 10\n500 30\n100 10', expectedOutput: '166.67', isHidden: true }
    ],
    hints: ['Sort items by value/weight ratio descending.'],
    editorial: 'Greedy ratio ordering is optimal when fractions are permitted.',
    time: 'O(N log N)',
    companyTags: ['TCS', 'Wipro', 'Deloitte'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let cap=a[1];const items=[];for(let i=0;i<n;i++)items.push([a[2+2*i],a[3+2*i]]);items.sort((x,y)=>(y[0]/y[1])-(x[0]/x[1]));let tot=0;for(const[v,w]of items){if(cap===0)break;const take=Math.min(cap,w);tot+=(v/w)*take;cap-=take;}console.log(tot.toFixed(2));`
  }),
  P({
    code: 'GRD-06', title: 'Job Sequencing Maximum Profit', slug: 'job-sequencing-profit',
    topic: 'Greedy Algorithms', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Each job takes 1 unit time with (deadline, profit). Maximize total profit completing at most one job per time slot [1..deadline].',
    inputFormat: 'Line 1: N. Next N lines: deadline profit.',
    outputFormat: 'Maximum total profit.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '4\n4 20\n1 10\n1 40\n1 30', output: '60', explanation: 'Pick profit 40 at t=1 and 20 at t=4.' }],
    testCases: [
      { input: '4\n4 20\n1 10\n1 40\n1 30', expectedOutput: '60', isHidden: false },
      { input: '3\n2 100\n1 19\n2 27', expectedOutput: '127', isHidden: true }
    ],
    hints: ['Sort jobs by profit descending and schedule in latest free slot <= deadline.'],
    editorial: 'Greedy scheduling leaving earlier slots open for tighter deadlines.',
    time: 'O(N log N + N*D)', space: 'O(D)',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],jobs=[];let maxD=0;for(let i=0;i<n;i++){const d=a[1+2*i],p=a[2+2*i];jobs.push([d,p]);maxD=Math.max(maxD,d);}jobs.sort((x,y)=>y[1]-x[1]);const slot=Array(maxD+1).fill(false);let prof=0;for(const[d,p]of jobs)for(let t=d;t>=1;t--)if(!slot[t]){slot[t]=true;prof+=p;break;}console.log(prof);`
  }),
  P({
    code: 'GRD-07', title: 'Minimum Arrows to Burst Balloons', slug: 'min-arrows-balloons',
    topic: 'Greedy Algorithms', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Balloons are horizontal intervals [xStart, xEnd]. Find the minimum arrows shot vertically needed to burst all balloons.',
    inputFormat: 'Line 1: N. Next N lines: xStart xEnd.',
    outputFormat: 'Minimum arrow count.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n10 16\n2 8\n1 6\n7 12', output: '2', explanation: 'Arrows at x=6 and x=11.' }],
    testCases: [
      { input: '4\n10 16\n2 8\n1 6\n7 12', expectedOutput: '2', isHidden: false },
      { input: '2\n1 2\n3 4', expectedOutput: '2', isHidden: true }
    ],
    hints: ['Sort by xEnd ascending and shoot at current end until next.start > arrowPos.'],
    editorial: 'Identical to minimum points stabbing all intervals.',
    time: 'O(N log N)',
    companyTags: ['Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],iv=[];for(let i=0;i<n;i++)iv.push([a[1+2*i],a[2+2*i]]);iv.sort((x,y)=>x[1]-y[1]);let arrows=1,pos=iv[0][1];for(let i=1;i<n;i++)if(iv[i][0]>pos){arrows++;pos=iv[i][1];}console.log(arrows);`
  }),

  // ================= 18. DYNAMIC PROGRAMMING (9) =================
  P({
    code: 'DP-01', title: 'House Robber Maximum Loot', slug: 'house-robber-dp',
    topic: 'Dynamic Programming', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given N houses with money amounts, maximize stolen money without robbing two adjacent houses.',
    inputFormat: 'Line 1: N. Line 2: N non-negative integers.',
    outputFormat: 'Maximum loot.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '4\n1 2 3 1', output: '4', explanation: 'Rob house 0 (1) + house 2 (3) = 4.' }],
    testCases: [
      { input: '4\n1 2 3 1', expectedOutput: '4', isHidden: false },
      { input: '5\n2 7 9 3 1', expectedOutput: '12', isHidden: true }
    ],
    hints: ['dp[i] = max(dp[i-1], dp[i-2] + nums[i]).'],
    editorial: 'Space-optimized O(N) time and O(1) space DP.',
    companyTags: ['Amazon', 'Microsoft', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let p2=0,p1=0;for(let i=1;i<=n;i++){const cur=Math.max(p1,p2+a[i]);p2=p1;p1=cur;}console.log(p1);`
  }),
  P({
    code: 'DP-02', title: 'Coin Change Minimum Coins', slug: 'coin-change-min-coins',
    topic: 'Dynamic Programming', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given N coin denominations and target amount A, find the fewest coins needed to make A (-1 if impossible).',
    inputFormat: 'Line 1: N A. Line 2: N coin values.',
    outputFormat: 'Minimum coin count or -1.',
    constraints: ['1 <= N <= 20', '0 <= A <= 10^4'],
    examples: [{ input: '3 11\n1 2 5', output: '3', explanation: '5 + 5 + 1 = 11.' }],
    testCases: [
      { input: '3 11\n1 2 5', expectedOutput: '3', isHidden: false },
      { input: '1 3\n2', expectedOutput: '-1', isHidden: true }
    ],
    hints: ['dp[x] = min(dp[x], dp[x - coin] + 1).'],
    editorial: 'Unbounded knapsack bottom-up DP in O(N * A).',
    time: 'O(N * A)', space: 'O(A)',
    companyTags: ['Amazon', 'Google', 'TCS'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],amt=a[1],coins=a.slice(2,2+n),dp=Array(amt+1).fill(Infinity);dp[0]=0;for(let x=1;x<=amt;x++)for(const c of coins)if(x>=c)dp[x]=Math.min(dp[x],dp[x-c]+1);console.log(dp[amt]===Infinity?-1:dp[amt]);`
  }),
  P({
    code: 'DP-03', title: 'Longest Common Subsequence (LCS)', slug: 'longest-common-subsequence',
    topic: 'Dynamic Programming', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given two strings A and B, compute the length of their Longest Common Subsequence.',
    inputFormat: 'Two strings A and B.',
    outputFormat: 'LCS length.',
    constraints: ['1 <= |A|, |B| <= 1000'],
    examples: [{ input: 'abcde ace', output: '3', explanation: 'ace.' }],
    testCases: [
      { input: 'abcde ace', expectedOutput: '3', isHidden: false },
      { input: 'abc def', expectedOutput: '0', isHidden: true }
    ],
    hints: ['If A[i] === B[j], 1 + dp[i-1][j-1]; else max(dp[i-1][j], dp[i][j-1]).'],
    editorial: '2D DP compressed to 1D row of length |B|+1.',
    time: 'O(N * M)', space: 'O(M)',
    companyTags: ['Amazon', 'Microsoft', 'Infosys'],
    jsSolution: `const fs=require('fs');const[A,B]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const m=B.length;let prev=Array(m+1).fill(0);for(let i=1;i<=A.length;i++){const cur=Array(m+1).fill(0);for(let j=1;j<=m;j++)cur[j]=A[i-1]===B[j-1]?prev[j-1]+1:Math.max(prev[j],cur[j-1]);prev=cur;}console.log(prev[m]);`
  }),
  P({
    code: 'DP-04', title: '0/1 Knapsack Maximum Value', slug: 'zero-one-knapsack',
    topic: 'Dynamic Programming', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given N items (weight, value) and capacity W, maximize total value choosing each item at most once.',
    inputFormat: 'Line 1: N W. Line 2: N weights. Line 3: N values.',
    outputFormat: 'Maximum value.',
    constraints: ['1 <= N <= 500', '1 <= W <= 10^4'],
    examples: [{ input: '3 4\n4 5 1\n1 2 3', output: '3', explanation: 'Pick item with weight 1, value 3.' }],
    testCases: [
      { input: '3 4\n4 5 1\n1 2 3', expectedOutput: '3', isHidden: false },
      { input: '3 50\n10 20 30\n60 100 120', expectedOutput: '220', isHidden: true }
    ],
    hints: ['Iterate capacity W downward in 1D DP to avoid reusing the same item.'],
    editorial: 'O(N * W) time, O(W) space.',
    time: 'O(N * W)', space: 'O(W)',
    companyTags: ['Amazon', 'TCS', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],W=a[1],wt=a.slice(2,2+n),val=a.slice(2+n,2+2*n),dp=Array(W+1).fill(0);for(let i=0;i<n;i++)for(let w=W;w>=wt[i];w--)dp[w]=Math.max(dp[w],dp[w-wt[i]]+val[i]);console.log(dp[W]);`
  }),
  P({
    code: 'DP-05', title: 'Longest Increasing Subsequence (O(N log N))', slug: 'longest-increasing-subsequence',
    topic: 'Dynamic Programming', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Find the length of the longest strictly increasing subsequence in an array of N integers.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'LIS length.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '8\n10 9 2 5 3 7 101 18', output: '4', explanation: '2, 3, 7, 101.' }],
    testCases: [
      { input: '8\n10 9 2 5 3 7 101 18', expectedOutput: '4', isHidden: false },
      { input: '4\n7 7 7 7', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Maintain `tails` array and binary search replacement position.'],
    editorial: 'Patience sorting binary search gives O(N log N).',
    time: 'O(N log N)', space: 'O(N)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],tails=[];for(let i=1;i<=n;i++){const x=a[i];let l=0,r=tails.length;while(l<r){const m=(l+r)>>1;if(tails[m]<x)l=m+1;else r=m;}tails[l]=x;}console.log(tails.length);`
  }),
  P({
    code: 'DP-06', title: 'Unique Paths in Grid', slug: 'unique-paths-grid',
    topic: 'Dynamic Programming', difficulty: 'easy', roadmapTier: 'advanced',
    statement: 'A robot starts at top-left (0,0) of an R x C grid and can only move right or down. Count unique paths to (R-1, C-1).',
    inputFormat: 'Two integers R C.',
    outputFormat: 'Total unique paths.',
    constraints: ['1 <= R, C <= 20'],
    examples: [{ input: '3 7', output: '28', explanation: 'C(8, 2) = 28.' }],
    testCases: [
      { input: '3 7', expectedOutput: '28', isHidden: false },
      { input: '3 2', expectedOutput: '3', isHidden: true }
    ],
    hints: ['dp[c] += dp[c-1] rolling across R rows.'],
    editorial: '1D DP in O(R * C) time and O(C) space.',
    time: 'O(R * C)', space: 'O(C)',
    companyTags: ['TCS', 'Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const[R,C]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const dp=Array(C).fill(1);for(let r=1;r<R;r++)for(let c=1;c<C;c++)dp[c]+=dp[c-1];console.log(dp[C-1]);`
  }),
  P({
    code: 'DP-07', title: 'Partition Equal Subset Sum', slug: 'partition-equal-subset',
    topic: 'Dynamic Programming', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Determine if an array of positive integers can be partitioned into two subsets with equal sum (true/false).',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'true or false.',
    constraints: ['1 <= N <= 200', 'Sum <= 20000'],
    examples: [{ input: '4\n1 5 11 5', output: 'true', explanation: '[1,5,5] and [11].' }],
    testCases: [
      { input: '4\n1 5 11 5', expectedOutput: 'true', isHidden: false },
      { input: '4\n1 2 3 5', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Check if subset sum of totalSum / 2 is reachable when totalSum is even.'],
    editorial: 'Boolean 1D subset sum DP.',
    time: 'O(N * Sum)', space: 'O(Sum)',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n),tot=arr.reduce((x,y)=>x+y,0);if(tot%2!==0){console.log('false');process.exit(0);}const T=tot/2,dp=Array(T+1).fill(false);dp[0]=true;for(const x of arr)for(let s=T;s>=x;s--)if(dp[s-x])dp[s]=true;console.log(dp[T]?'true':'false');`
  }),
  P({
    code: 'DP-08', title: 'Edit Distance (Levenshtein)', slug: 'edit-distance-dp',
    topic: 'Dynamic Programming', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given two strings A and B, find minimum operations (insert, delete, replace) to convert A into B.',
    inputFormat: 'Two strings A B.',
    outputFormat: 'Minimum edit operations.',
    constraints: ['0 <= |A|, |B| <= 500'],
    examples: [{ input: 'horse ros', output: '3', explanation: 'horse -> rorse -> rose -> ros.' }],
    testCases: [
      { input: 'horse ros', expectedOutput: '3', isHidden: false },
      { input: 'intention execution', expectedOutput: '5', isHidden: true }
    ],
    hints: ['dp[i][j] transitions from dp[i-1][j-1], dp[i-1][j], and dp[i][j-1].'],
    editorial: 'Classic 2D DP in O(|A| * |B|).',
    time: 'O(N * M)', space: 'O(M)',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const[A,B]=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=A.length,m=B.length;let dp=Array.from({length:m+1},(_,j)=>j);for(let i=1;i<=n;i++){const cur=Array(m+1).fill(0);cur[0]=i;for(let j=1;j<=m;j++)cur[j]=A[i-1]===B[j-1]?dp[j-1]:1+Math.min(dp[j-1],dp[j],cur[j-1]);dp=cur;}console.log(dp[m]);`
  }),
  P({
    code: 'DP-09', title: 'Minimum Path Sum in Matrix', slug: 'min-path-sum-matrix',
    topic: 'Dynamic Programming', difficulty: 'medium', roadmapTier: 'advanced',
    statement: 'Given an R x C grid of non-negative numbers, find a path from top-left to bottom-right (moving right or down) minimizing sum.',
    inputFormat: 'Line 1: R C. Next R lines: C integers.',
    outputFormat: 'Minimum path sum.',
    constraints: ['1 <= R, C <= 200'],
    examples: [{ input: '3 3\n1 3 1\n1 5 1\n4 2 1', output: '7', explanation: '1->3->1->1->1 = 7.' }],
    testCases: [
      { input: '3 3\n1 3 1\n1 5 1\n4 2 1', expectedOutput: '7', isHidden: false },
      { input: '2 3\n1 2 3\n4 5 6', expectedOutput: '12', isHidden: true }
    ],
    hints: ['dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1]).'],
    editorial: 'Rolling 1D row DP.',
    time: 'O(R * C)', space: 'O(C)',
    companyTags: ['Amazon', 'Goldman Sachs'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const R=a[0],C=a[1];let p=2;const dp=Array(C).fill(Infinity);dp[0]=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const v=a[p++];dp[c]=v+(c===0?dp[c]:Math.min(dp[c],dp[c-1]));}console.log(dp[C-1]);`
  }),

  // ================= 19. BIT MANIPULATION (7) =================
  P({
    code: 'BIT-01', title: 'Single Unique Number (XOR)', slug: 'single-unique-number-xor',
    topic: 'Bit Manipulation', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Every element in the array appears twice except one. Find that single one in O(1) space.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Unique integer.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '5\n4 1 2 1 2', output: '4', explanation: '4 ^ 1 ^ 2 ^ 1 ^ 2 = 4.' }],
    testCases: [
      { input: '5\n4 1 2 1 2', expectedOutput: '4', isHidden: false },
      { input: '1\n99', expectedOutput: '99', isHidden: true }
    ],
    hints: ['XOR all elements together.'],
    editorial: 'x ^ x = 0.',
    companyTags: ['TCS', 'Wipro', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);let x=0;for(let i=1;i<=a[0];i++)x^=a[i];console.log(x);`
  }),
  P({
    code: 'BIT-02', title: 'Count Set Bits (Hamming Weight)', slug: 'count-set-bits',
    topic: 'Bit Manipulation', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given a non-negative integer N, count the number of 1 bits in its binary representation.',
    inputFormat: 'Single integer N.',
    outputFormat: 'Set bit count.',
    constraints: ['0 <= N <= 2^31 - 1'],
    examples: [{ input: '11', output: '3', explanation: '11 = 1011 in binary.' }],
    testCases: [
      { input: '11', expectedOutput: '3', isHidden: false },
      { input: '0', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Use Brian Kernighan’s trick: n &= (n - 1) clears lowest set bit.'],
    editorial: 'Loops exactly K times where K is the number of 1 bits.',
    time: 'O(popcount(N))',
    companyTags: ['Infosys', 'Cognizant'],
    jsSolution: `const fs=require('fs');let n=Number(fs.readFileSync(0,'utf8').trim()),c=0;while(n>0){n&=n-1;c++;}console.log(c);`
  }),
  P({
    code: 'BIT-03', title: 'Power of Two Check', slug: 'power-of-two-check',
    topic: 'Bit Manipulation', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given integer N, print true if N is a power of 2, else false.',
    inputFormat: 'Single integer N.',
    outputFormat: 'true or false.',
    constraints: ['-2^31 <= N <= 2^31 - 1'],
    examples: [{ input: '16', output: 'true', explanation: '2^4 = 16.' }],
    testCases: [
      { input: '16', expectedOutput: 'true', isHidden: false },
      { input: '0', expectedOutput: 'false', isHidden: false },
      { input: '18', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Check n > 0 && (n & (n - 1)) === 0.'],
    editorial: 'Powers of 2 have exactly one bit set.',
    time: 'O(1)',
    companyTags: ['TCS', 'Accenture'],
    jsSolution: `const fs=require('fs');const n=Number(fs.readFileSync(0,'utf8').trim());console.log(n>0&&(n&(n-1))===0?'true':'false');`
  }),
  P({
    code: 'BIT-04', title: 'Missing Number in 0..N', slug: 'missing-number-xor',
    topic: 'Bit Manipulation', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given N distinct numbers from [0..N], find the single missing number.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Missing integer.',
    constraints: ['1 <= N <= 10^5'],
    examples: [{ input: '3\n3 0 1', output: '2', explanation: '2 is missing from [0,1,2,3].' }],
    testCases: [
      { input: '3\n3 0 1', expectedOutput: '2', isHidden: false },
      { input: '2\n0 1', expectedOutput: '2', isHidden: true }
    ],
    hints: ['XOR all indices 0..N with all array values.'],
    editorial: 'Avoids overflow completely.',
    companyTags: ['Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let x=n;for(let i=0;i<n;i++)x^=i^a[i+1];console.log(x);`
  }),
  P({
    code: 'BIT-05', title: 'Counting Bits 0..N', slug: 'counting-bits-array',
    topic: 'Bit Manipulation', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'For every integer i in [0..N], print the count of 1 bits in i.',
    inputFormat: 'Single integer N.',
    outputFormat: 'N+1 space-separated counts.',
    constraints: ['0 <= N <= 10^5'],
    examples: [{ input: '5', output: '0 1 1 2 1 2', explanation: 'Popcounts of 0..5.' }],
    testCases: [
      { input: '5', expectedOutput: '0 1 1 2 1 2', isHidden: false },
      { input: '2', expectedOutput: '0 1 1', isHidden: true }
    ],
    hints: ['dp[i] = dp[i >> 1] + (i & 1).'],
    editorial: 'O(N) DP relation.',
    space: 'O(N)',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const n=Number(fs.readFileSync(0,'utf8').trim()),dp=Array(n+1).fill(0);for(let i=1;i<=n;i++)dp[i]=dp[i>>1]+(i&1);console.log(dp.join(' '));`
  }),
  P({
    code: 'BIT-06', title: 'Single Number III (Two Unique Elements)', slug: 'two-unique-numbers-xor',
    topic: 'Bit Manipulation', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Every element appears twice except two distinct numbers. Print those two numbers in ascending order.',
    inputFormat: 'Line 1: N. Line 2: N integers.',
    outputFormat: 'Two sorted integers.',
    constraints: ['2 <= N <= 10^5'],
    examples: [{ input: '6\n1 2 1 3 2 5', output: '3 5', explanation: '3 and 5 appear once.' }],
    testCases: [
      { input: '6\n1 2 1 3 2 5', expectedOutput: '3 5', isHidden: false },
      { input: '4\n-1 0 -1 4', expectedOutput: '0 4', isHidden: true }
    ],
    hints: ['Find rightmost set bit of total XOR (`diff = x & -x`) to partition elements into two groups.'],
    editorial: 'XORing each group yields the two unique integers in O(N) time and O(1) space.',
    companyTags: ['Google', 'Microsoft'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0];let xy=0;for(let i=1;i<=n;i++)xy^=a[i];const bit=xy&-xy;let p=0,q=0;for(let i=1;i<=n;i++){if(a[i]&bit)p^=a[i];else q^=a[i];}console.log(Math.min(p,q)+' '+Math.max(p,q));`
  }),
  P({
    code: 'BIT-07', title: 'Bitwise AND of Numbers Range', slug: 'bitwise-and-range',
    topic: 'Bit Manipulation', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given two non-negative integers L and R, compute the bitwise AND of all integers in [L, R].',
    inputFormat: 'Two integers L R.',
    outputFormat: 'Single integer.',
    constraints: ['0 <= L <= R <= 2^31 - 1'],
    examples: [{ input: '5 7', output: '4', explanation: '5 & 6 & 7 = 4.' }],
    testCases: [
      { input: '5 7', expectedOutput: '4', isHidden: false },
      { input: '1 2147483647', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Find the common binary prefix of L and R by right-shifting until L === R.'],
    editorial: 'O(32) = O(1) time.',
    time: 'O(1)',
    companyTags: ['Amazon', 'Google'],
    jsSolution: `const fs=require('fs');let[l,r]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);let s=0;while(l<r){l>>=1;r>>=1;s++;}console.log(l<<s);`
  }),

  // ================= 20. MATHEMATICS (8) =================
  P({
    code: 'MTH-01', title: 'GCD and LCM of Two Numbers', slug: 'gcd-and-lcm',
    topic: 'Mathematics', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Given two positive integers A and B, print their GCD and LCM separated by a space.',
    inputFormat: 'Two integers A B.',
    outputFormat: 'GCD LCM.',
    constraints: ['1 <= A, B <= 10^9'],
    examples: [{ input: '12 18', output: '6 36', explanation: 'GCD=6, LCM=36.' }],
    testCases: [
      { input: '12 18', expectedOutput: '6 36', isHidden: false },
      { input: '7 13', expectedOutput: '1 91', isHidden: true }
    ],
    hints: ['Use Euclidean algorithm and LCM = (A / GCD) * B.'],
    editorial: 'O(log min(A, B)) Euclidean GCD.',
    time: 'O(log min(A,B))',
    companyTags: ['TCS', 'Infosys', 'Wipro'],
    jsSolution: `const fs=require('fs');const[A,B]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(BigInt);const gcd=(x,y)=>y===0n?x:gcd(y,x%y);const g=gcd(A,B);console.log(g.toString()+' '+((A/g)*B).toString());`
  }),
  P({
    code: 'MTH-02', title: 'Sieve of Eratosthenes Prime Count', slug: 'sieve-count-primes',
    topic: 'Mathematics', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Count the number of prime numbers strictly less than N.',
    inputFormat: 'Integer N.',
    outputFormat: 'Prime count.',
    constraints: ['0 <= N <= 10^6'],
    examples: [{ input: '10', output: '4', explanation: 'Primes < 10: 2, 3, 5, 7.' }],
    testCases: [
      { input: '10', expectedOutput: '4', isHidden: false },
      { input: '2', expectedOutput: '0', isHidden: true }
    ],
    hints: ['Mark multiples starting from i * i for each prime i <= sqrt(N).'],
    editorial: 'Sieve runs in O(N log log N) time.',
    time: 'O(N log log N)', space: 'O(N)',
    companyTags: ['TCS', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const n=Number(fs.readFileSync(0,'utf8').trim());if(n<=2){console.log(0);process.exit(0);}const p=new Uint8Array(n).fill(1);p[0]=p[1]=0;for(let i=2;i*i<n;i++)if(p[i])for(let j=i*i;j<n;j+=i)p[j]=0;let c=0;for(let i=2;i<n;i++)c+=p[i];console.log(c);`
  }),
  P({
    code: 'MTH-03', title: 'Palindrome Integer Without String', slug: 'palindrome-integer',
    topic: 'Mathematics', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Check whether integer X is a palindrome (negative integers are false).',
    inputFormat: 'Single integer X.',
    outputFormat: 'true or false.',
    constraints: ['-10^9 <= X <= 10^9'],
    examples: [{ input: '121', output: 'true', explanation: '121 reads 121.' }],
    testCases: [
      { input: '121', expectedOutput: 'true', isHidden: false },
      { input: '-121', expectedOutput: 'false', isHidden: true }
    ],
    hints: ['Reverse half the digits numerically.'],
    editorial: 'O(log10 X) time, O(1) space.',
    time: 'O(log10 X)',
    companyTags: ['TCS', 'Capgemini'],
    jsSolution: `const fs=require('fs');let x=Number(fs.readFileSync(0,'utf8').trim());if(x<0||(x%10===0&&x!==0)){console.log('false');process.exit(0);}let rev=0;while(x>rev){rev=rev*10+(x%10);x=Math.floor(x/10);}console.log(x===rev||x===Math.floor(rev/10)?'true':'false');`
  }),
  P({
    code: 'MTH-04', title: 'Factorial Trailing Zeroes', slug: 'factorial-trailing-zeroes',
    topic: 'Mathematics', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given integer N, count the number of trailing zeroes in N!.',
    inputFormat: 'Non-negative integer N.',
    outputFormat: 'Trailing zeroes count.',
    constraints: ['0 <= N <= 10^9'],
    examples: [{ input: '25', output: '6', explanation: '25/5 + 25/25 = 5 + 1 = 6.' }],
    testCases: [
      { input: '25', expectedOutput: '6', isHidden: false },
      { input: '5', expectedOutput: '1', isHidden: true }
    ],
    hints: ['Count factors of 5: floor(N/5) + floor(N/25) + ...'],
    editorial: 'O(log5 N) time.',
    time: 'O(log N)',
    companyTags: ['Infosys', 'Deloitte', 'Amazon'],
    jsSolution: `const fs=require('fs');let n=Number(fs.readFileSync(0,'utf8').trim()),c=0;while(n>=5){n=Math.floor(n/5);c+=n;}console.log(c);`
  }),
  P({
    code: 'MTH-05', title: 'nCr Modulo 10^9+7', slug: 'ncr-modulo',
    topic: 'Mathematics', difficulty: 'hard', roadmapTier: 'intermediate',
    statement: 'Compute binomial coefficient C(N, R) mod 1000000007.',
    inputFormat: 'Two integers N R.',
    outputFormat: 'C(N, R) mod 1000000007.',
    constraints: ['0 <= R <= N <= 10^5'],
    examples: [{ input: '5 2', output: '10', explanation: '5! / (2! 3!) = 10.' }],
    testCases: [
      { input: '5 2', expectedOutput: '10', isHidden: false },
      { input: '10 3', expectedOutput: '120', isHidden: true }
    ],
    hints: ['Precompute factorials mod M and use Fermat’s Little Theorem a^(M-2) mod M for modular inverse.'],
    editorial: 'O(N + log M) exact modular arithmetic.',
    time: 'O(N)', space: 'O(N)',
    companyTags: ['Google', 'Amazon'],
    jsSolution: `const fs=require('fs');const[n,r]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const M=1000000007n;const mp=(a,b)=>{let res=1n;a%=M;while(b>0n){if(b&1n)res=(res*a)%M;a=(a*a)%M;b>>=1n;}return res;};const f=Array(n+1).fill(1n);for(let i=2;i<=n;i++)f[i]=(f[i-1]*BigInt(i))%M;const den=(f[r]*f[n-r])%M;console.log(((f[n]*mp(den,M-2n))%M).toString());`
  }),
  P({
    code: 'MTH-06', title: 'Excel Column Title to Number', slug: 'excel-column-number',
    topic: 'Mathematics', difficulty: 'easy', roadmapTier: 'beginner',
    statement: 'Convert Excel column title (A=1, Z=26, AA=27) to its integer column number.',
    inputFormat: 'Uppercase string S.',
    outputFormat: 'Column number.',
    constraints: ['1 <= |S| <= 7'],
    examples: [{ input: 'AB', output: '28', explanation: '1*26 + 2 = 28.' }],
    testCases: [
      { input: 'AB', expectedOutput: '28', isHidden: false },
      { input: 'ZY', expectedOutput: '701', isHidden: true }
    ],
    hints: ['Base-26 accumulation: res = res * 26 + (char - "A" + 1).'],
    editorial: 'Linear O(|S|) conversion.',
    companyTags: ['Microsoft', 'TCS'],
    jsSolution: `const fs=require('fs');const s=fs.readFileSync(0,'utf8').trim();let ans=0;for(const c of s)ans=ans*26+(c.charCodeAt(0)-64);console.log(ans);`
  }),
  P({
    code: 'MTH-07', title: 'Prime Factorization Sorted', slug: 'prime-factorization',
    topic: 'Mathematics', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Given N >= 2, print all prime factors of N (with multiplicity) in non-decreasing order.',
    inputFormat: 'Integer N.',
    outputFormat: 'Space-separated prime factors.',
    constraints: ['2 <= N <= 10^12'],
    examples: [{ input: '60', output: '2 2 3 5', explanation: '2*2*3*5 = 60.' }],
    testCases: [
      { input: '60', expectedOutput: '2 2 3 5', isHidden: false },
      { input: '13', expectedOutput: '13', isHidden: true }
    ],
    hints: ['Trial divide up to sqrt(N); if remaining N > 1, it is prime.'],
    editorial: 'O(sqrt(N)) trial division.',
    time: 'O(sqrt(N))',
    companyTags: ['TCS', 'Infosys'],
    jsSolution: `const fs=require('fs');let n=Number(fs.readFileSync(0,'utf8').trim()),out=[];for(let d=2;d*d<=n;d++)while(n%d===0){out.push(d);n/=d;}if(n>1)out.push(n);console.log(out.join(' '));`
  }),
  P({
    code: 'MTH-08', title: 'Josephus / Pow(x, n) Binary Power', slug: 'pow-x-n',
    topic: 'Mathematics', difficulty: 'medium', roadmapTier: 'beginner',
    statement: 'Compute x^n formatted to 4 decimal places where x is a float and n can be negative.',
    inputFormat: 'Float x and integer n.',
    outputFormat: 'Result with 4 decimal digits.',
    constraints: ['-100 <= x <= 100', '-10^5 <= n <= 10^5'],
    examples: [{ input: '2.0 10', output: '1024.0000', explanation: '2^10 = 1024.' }],
    testCases: [
      { input: '2.0 10', expectedOutput: '1024.0000', isHidden: false },
      { input: '2.0 -2', expectedOutput: '0.2500', isHidden: true }
    ],
    hints: ['If n < 0 invert x = 1/x and n = -n, then binary exponentiate.'],
    editorial: 'O(log |n|) fast power.',
    time: 'O(log N)',
    companyTags: ['Amazon', 'Google'],
    jsSolution: `const fs=require('fs');let[x,n]=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);if(n<0){x=1/x;n=-n;}let res=1;while(n>0){if(n%2===1)res*=x;x*=x;n=Math.floor(n/2);}console.log(res.toFixed(4));`
  }),

  // ================= 21. SQL PROBLEMS (7) =================
  // Tabular relational query challenges modeled with runnable stdin rows + SQL reference query in editorial
  P({
    code: 'SQL-01', title: 'SQL Pattern: Second Highest Salary', slug: 'sql-second-highest-salary',
    topic: 'SQL Problems', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Table Employee(id, salary): Given N employee salaries, output the second highest distinct salary, or NULL if absent.\n\nEquivalent SQL:\nSELECT MAX(salary) AS SecondHighestSalary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
    inputFormat: 'Line 1: N. Next N lines: id salary.',
    outputFormat: 'Second highest distinct salary or NULL.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '3\n1 100\n2 200\n3 300', output: '200', explanation: 'Distinct salaries: 300, 200, 100.' }],
    testCases: [
      { input: '3\n1 100\n2 200\n3 300', expectedOutput: '200', isHidden: false },
      { input: '2\n1 500\n2 500', expectedOutput: 'NULL', isHidden: true }
    ],
    hints: ['Deduplicate salaries first before picking index 1 in descending order.'],
    editorial: 'SQL: SELECT (SELECT DISTINCT salary FROM Employee ORDER BY salary DESC LIMIT 1 OFFSET 1) AS SecondHighestSalary;',
    companyTags: ['TCS', 'Infosys', 'Deloitte', 'Amazon'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],s=new Set();for(let i=0;i<n;i++)s.add(a[2+2*i]);const sorted=[...s].sort((x,y)=>y-x);console.log(sorted.length>=2?sorted[1]:'NULL');`
  }),
  P({
    code: 'SQL-02', title: 'SQL Pattern: Duplicate Emails Finder', slug: 'sql-duplicate-emails',
    topic: 'SQL Problems', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Table Person(id, email): Print all duplicate emails appearing more than once, sorted alphabetically (or NONE).\n\nEquivalent SQL:\nSELECT email FROM Person GROUP BY email HAVING COUNT(*) > 1;',
    inputFormat: 'Line 1: N. Next N lines: id email.',
    outputFormat: 'Duplicate emails one per line or NONE.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '3\n1 a@b.com\n2 c@d.com\n3 a@b.com', output: 'a@b.com', explanation: 'a@b.com appears twice.' }],
    testCases: [
      { input: '3\n1 a@b.com\n2 c@d.com\n3 a@b.com', expectedOutput: 'a@b.com', isHidden: false },
      { input: '2\n1 x@y.com\n2 z@w.com', expectedOutput: 'NONE', isHidden: true }
    ],
    hints: ['Group by email and filter COUNT > 1 (HAVING clause).'],
    editorial: 'SQL GROUP BY email HAVING COUNT(email) > 1.',
    companyTags: ['TCS', 'Capgemini', 'Accenture'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(t[0]),m=new Map();for(let i=0;i<n;i++){const em=t[2+2*i];m.set(em,(m.get(em)||0)+1);}const dups=[...m.entries()].filter(e=>e[1]>1).map(e=>e[0]).sort();console.log(dups.length?dups.join('\\n'):'NONE');`
  }),
  P({
    code: 'SQL-03', title: 'SQL Pattern: Employees Earning More Than Managers', slug: 'sql-employees-earning-more-manager',
    topic: 'SQL Problems', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Table Employee(id, name, salary, managerId): Print names of employees earning strictly more than their manager (in input order, or NONE).\n\nEquivalent SQL:\nSELECT e.name FROM Employee e JOIN Employee m ON e.managerId = m.id WHERE e.salary > m.salary;',
    inputFormat: 'Line 1: N. Next N lines: id name salary managerId (0 if null).',
    outputFormat: 'Matching employee names one per line or NONE.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '4\n1 Joe 70000 3\n2 Henry 80000 4\n3 Sam 60000 0\n4 Max 90000 0', output: 'Joe', explanation: 'Joe (70k) > Sam (60k).' }],
    testCases: [
      { input: '4\n1 Joe 70000 3\n2 Henry 80000 4\n3 Sam 60000 0\n4 Max 90000 0', expectedOutput: 'Joe', isHidden: false },
      { input: '2\n1 A 50 2\n2 B 100 0', expectedOutput: 'NONE', isHidden: true }
    ],
    hints: ['Self-join on e.managerId = m.id.'],
    editorial: 'SQL self-join compares employee salary against manager salary.',
    companyTags: ['Infosys', 'Cognizant', 'Amazon'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(t[0]),rows=[],byId=new Map();let p=1;for(let i=0;i<n;i++){const row={id:Number(t[p++]),name:t[p++],sal:Number(t[p++]),mgr:Number(t[p++])};rows.push(row);byId.set(row.id,row);}const out=rows.filter(r=>r.mgr&&byId.has(r.mgr)&&r.sal>byId.get(r.mgr).sal).map(r=>r.name);console.log(out.length?out.join('\\n'):'NONE');`
  }),
  P({
    code: 'SQL-04', title: 'SQL Pattern: Customers Who Never Ordered', slug: 'sql-customers-never-ordered',
    topic: 'SQL Problems', difficulty: 'easy', roadmapTier: 'intermediate',
    statement: 'Tables Customers(id, name) and Orders(id, customerId): Print names of customers with zero orders.\n\nEquivalent SQL:\nSELECT c.name FROM Customers c LEFT JOIN Orders o ON c.id = o.customerId WHERE o.id IS NULL;',
    inputFormat: 'Line 1: N M. Next N lines: custId name. Next M lines: orderId custId.',
    outputFormat: 'Customer names one per line or NONE.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '3 2\n1 Joe\n2 Henry\n3 Sam\n1 3\n2 1', output: 'Henry', explanation: 'Henry has no orders.' }],
    testCases: [
      { input: '3 2\n1 Joe\n2 Henry\n3 Sam\n1 3\n2 1', expectedOutput: 'Henry', isHidden: false },
      { input: '1 1\n1 Ann\n10 1', expectedOutput: 'NONE', isHidden: true }
    ],
    hints: ['LEFT JOIN and filter where right side key IS NULL.'],
    editorial: 'Anti-join pattern using LEFT JOIN ... WHERE o.id IS NULL.',
    companyTags: ['TCS', 'Deloitte', 'Wipro'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(t[0]),m=Number(t[1]);let p=2;const cust=[];for(let i=0;i<n;i++)cust.push([Number(t[p++]),t[p++]]);const ordered=new Set();for(let i=0;i<m;i++){p++;ordered.add(Number(t[p++]));}const out=cust.filter(c=>!ordered.has(c[0])).map(c=>c[1]);console.log(out.length?out.join('\\n'):'NONE');`
  }),
  P({
    code: 'SQL-05', title: 'SQL Pattern: Department Highest Salary', slug: 'sql-department-highest-salary',
    topic: 'SQL Problems', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Tables Employee(name, salary, dept) -> Print "dept name salary" for employees earning the maximum salary in each department (sorted by dept then name).\n\nEquivalent SQL:\nWITH r AS (SELECT *, RANK() OVER (PARTITION BY dept ORDER BY salary DESC) rk FROM Employee) SELECT dept, name, salary FROM r WHERE rk = 1;',
    inputFormat: 'Line 1: N. Next N lines: name salary dept.',
    outputFormat: 'dept name salary per line.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '4\nJoe 70000 IT\nJim 90000 IT\nHenry 80000 Sales\nSam 60000 Sales', output: 'IT Jim 90000\nSales Henry 80000', explanation: 'Top earner per department.' }],
    testCases: [
      { input: '4\nJoe 70000 IT\nJim 90000 IT\nHenry 80000 Sales\nSam 60000 Sales', expectedOutput: 'IT Jim 90000\nSales Henry 80000', isHidden: false },
      { input: '2\nA 100 HR\nB 100 HR', expectedOutput: 'HR A 100\nHR B 100', isHidden: true }
    ],
    hints: ['Use RANK() OVER (PARTITION BY dept ORDER BY salary DESC) and keep ties with rank 1.'],
    editorial: 'Window function handles ties cleanly.',
    companyTags: ['Amazon', 'Microsoft', 'Deloitte'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(t[0]),rows=[],mx=new Map();let p=1;for(let i=0;i<n;i++){const name=t[p++],sal=Number(t[p++]),dept=t[p++];rows.push({dept,name,sal});mx.set(dept,Math.max(mx.get(dept)||-Infinity,sal));}const res=rows.filter(r=>r.sal===mx.get(r.dept)).sort((a,b)=>a.dept.localeCompare(b.dept)||a.name.localeCompare(b.name));console.log(res.map(r=>r.dept+' '+r.name+' '+r.sal).join('\\n'));`
  }),
  P({
    code: 'SQL-06', title: 'SQL Pattern: Consecutive Numbers >= 3 Times', slug: 'sql-consecutive-numbers',
    topic: 'SQL Problems', difficulty: 'medium', roadmapTier: 'intermediate',
    statement: 'Table Logs(id, num): Print all distinct numbers appearing at least 3 times consecutively by id, sorted ascending (or NONE).\n\nEquivalent SQL:\nSELECT DISTINCT num FROM (SELECT num, LAG(num,1) OVER(ORDER BY id) p1, LAG(num,2) OVER(ORDER BY id) p2 FROM Logs) t WHERE num=p1 AND num=p2;',
    inputFormat: 'Line 1: N. Line 2: N integers in id order.',
    outputFormat: 'Space-separated distinct nums or NONE.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '7\n1 1 1 2 1 2 2', output: '1', explanation: '1 appears 3 times consecutively.' }],
    testCases: [
      { input: '7\n1 1 1 2 1 2 2', expectedOutput: '1', isHidden: false },
      { input: '4\n1 2 1 2', expectedOutput: 'NONE', isHidden: true }
    ],
    hints: ['Use LAG(num, 1) and LAG(num, 2) window functions.'],
    editorial: 'Window LAG avoids expensive 3-way self-joins.',
    companyTags: ['Amazon', 'Google'],
    jsSolution: `const fs=require('fs');const a=fs.readFileSync(0,'utf8').trim().split(/\\s+/).map(Number);const n=a[0],arr=a.slice(1,1+n),s=new Set();for(let i=2;i<n;i++)if(arr[i]===arr[i-1]&&arr[i]===arr[i-2])s.add(arr[i]);const res=[...s].sort((x,y)=>x-y);console.log(res.length?res.join(' '):'NONE');`
  }),
  P({
    code: 'SQL-07', title: 'SQL Pattern: Department Top 3 Salaries', slug: 'sql-department-top-3-salaries',
    topic: 'SQL Problems', difficulty: 'hard', roadmapTier: 'advanced',
    statement: 'Given N employees (name, salary, dept), print employees whose salary is in the top 3 unique salaries of their department (sorted by dept, salary desc, name asc).\n\nEquivalent SQL:\nWITH r AS (SELECT *, DENSE_RANK() OVER(PARTITION BY dept ORDER BY salary DESC) dr FROM Employee) SELECT dept, name, salary FROM r WHERE dr <= 3;',
    inputFormat: 'Line 1: N. Next N lines: name salary dept.',
    outputFormat: 'dept name salary per line.',
    constraints: ['1 <= N <= 10^4'],
    examples: [{ input: '5\nMax 90000 IT\nJoe 85000 IT\nRandy 85000 IT\nWill 70000 IT\nJanet 69000 IT', output: 'IT Max 90000\nIT Joe 85000\nIT Randy 85000\nIT Will 70000', explanation: 'Top 3 unique salaries: 90k, 85k, 70k.' }],
    testCases: [
      { input: '5\nMax 90000 IT\nJoe 85000 IT\nRandy 85000 IT\nWill 70000 IT\nJanet 69000 IT', expectedOutput: 'IT Max 90000\nIT Joe 85000\nIT Randy 85000\nIT Will 70000', isHidden: false },
      { input: '2\nA 50 Sales\nB 40 Sales', expectedOutput: 'Sales A 50\nSales B 40', isHidden: true }
    ],
    hints: ['DENSE_RANK() preserves ties without skipping ranks.'],
    editorial: 'DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) <= 3.',
    companyTags: ['Google', 'Amazon', 'Microsoft'],
    jsSolution: `const fs=require('fs');const t=fs.readFileSync(0,'utf8').trim().split(/\\s+/);const n=Number(t[0]),byDept=new Map();let p=1;for(let i=0;i<n;i++){const name=t[p++],sal=Number(t[p++]),dept=t[p++];if(!byDept.has(dept))byDept.set(dept,[]);byDept.get(dept).push({dept,name,sal});}const out=[];for(const[dept,list]of [...byDept.entries()].sort((a,b)=>a[0].localeCompare(b[0]))){const uniq=[...new Set(list.map(r=>r.sal))].sort((x,y)=>y-x).slice(0,3);const topSet=new Set(uniq);const kept=list.filter(r=>topSet.has(r.sal)).sort((a,b)=>(b.sal-a.sal)||a.name.localeCompare(b.name));out.push(...kept.map(r=>r.dept+' '+r.name+' '+r.sal));}console.log(out.join('\\n'));`
  })
];
