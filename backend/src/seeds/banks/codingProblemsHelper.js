export function makeCodingProblem({
  code,
  title,
  slug,
  topic,
  difficulty,
  roadmapTier,
  statement,
  inputFormat,
  outputFormat,
  constraints,
  examples,
  testCases,
  hints,
  editorial,
  time = 'O(N)',
  space = 'O(1)',
  companyTags = ['TCS', 'Infosys'],
  topicTags,
  jsSolution,
  isDailyChallenge = false
}) {
  return {
    problemCode: code,
    title,
    slug,
    topic,
    topicTags: topicTags || [topic],
    difficulty,
    roadmapTier,
    statement,
    inputFormat,
    outputFormat,
    constraints,
    examples,
    testCases,
    hints,
    editorial,
    expectedComplexity: { time, space },
    companyTags,
    supportedLanguages: ['cpp', 'java', 'python', 'javascript'],
    starterCode: {
      javascript: `const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim();\n// Solve: ${title}\n`,
      python: `import sys\ndata = sys.stdin.read().strip()\n# Solve: ${title}\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n  // Solve: ${title}\n  return 0;\n}\n`,
      java: `import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    // Solve: ${title}\n  }\n}\n`
    },
    referenceSolutions: {
      javascript: jsSolution
    },
    isDailyChallenge,
    dailyChallengeDate: isDailyChallenge ? new Date().toISOString().slice(0, 10) : '',
    status: 'active'
  };
}
