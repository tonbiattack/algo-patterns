import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the interval-dp lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Interval DP (Matrix Chain Multiplication)",
  "summary": "Split the multiplication order of matrices by interval and find the minimum number of scalar multiplications.",
  "pattern": "DP (interval)",
  "problem": "A size sequence dims is given. Matrix i has size dims[i] × dims[i+1], and adjacent matrices are multiplied in order into one. The order of multiplication does not change the result, but it does change the number of computations. Find the value that minimizes the total number of scalar multiplications.",
  "inputSpec": "A sequence of matrix sizes dims (2 to 7 elements, each value 1 to 100). For n matrices, there are n+1 elements.",
  "outputSpec": "The minimum number of scalar multiplications (integer)",
  "constraints": [
    "1 to 6 matrices (dims has 2 to 7 elements)",
    "Each dimension is 1 to 100",
    "The order of the matrices is not rearranged"
  ],
  "applicability": [
    "You can cut a sequence into an interval [i, j] and split it at a point k into left and right.",
    "Once the answers for left and right are known, the total cost can be computed.",
    "You can fill intervals in order from shortest to longest."
  ],
  "counterexamples": [
    "If rearranging the matrices is allowed, it becomes a different formulation.",
    "When there are many elements, even O(n^3) is heavy, so visualization is limited to small inputs."
  ],
  "insight": "Try every possible last split point of interval [i, j]. Choose the k that minimizes the sum of left dp[i][k], right dp[k+1][j], and the final multiplication dims[i]*dims[k+1]*dims[j+1].",
  "pitfalls": [
    "An interval of length 1 (a single matrix) needs no multiplication, so it is 0.",
    "The loop must go in order of increasing interval length from 2 (shorter intervals must already be filled)."
  ],
  "tags": [
    "Dynamic Programming",
    "Interval DP",
    "Matrix Chain"
  ],
  "presets": [
    "Basic",
    "1 matrix",
    "4 matrices"
  ],
  "cases": [
    "1 matrix",
    "2 matrices",
    "Basic",
    "4 matrices"
  ],
  "complexityNote": "n is the number of matrices. A triple loop examines all intervals and all split points.",
  "bruteForceName": "Enumerate all parenthesizations",
  "bruteForce": "Try every parenthesization (Catalan number of ways). It explodes with only a small increase in n.",
  "steps": {
    "行列は 3 個。dp[i][i] = 0（1 個だけなら掛け算不要）で初期化する。": "There are 3 matrices. Initialize with dp[i][i] = 0 (no multiplication needed for a single matrix).",
    "区間 [0, 1]（長さ 2）の最小コストを探す。": "Find the minimum cost for interval [0, 1] (length 2).",
    "k=0 で分割: 0 + 0 + 10×20×30 = 6000。": "Split at k=0: 0 + 0 + 10×20×30 = 6000.",
    "best を 6000 に更新する（今の最小値）。": "Update best to 6000 (the current minimum).",
    "dp[0][1] = 6000 が確定する。": "dp[0][1] = 6000 is finalized.",
    "区間 [1, 2]（長さ 2）の最小コストを探す。": "Find the minimum cost for interval [1, 2] (length 2).",
    "k=1 で分割: 0 + 0 + 20×30×40 = 24000。": "Split at k=1: 0 + 0 + 20×30×40 = 24000.",
    "best を 24000 に更新する（今の最小値）。": "Update best to 24000 (the current minimum).",
    "dp[1][2] = 24000 が確定する。": "dp[1][2] = 24000 is finalized.",
    "区間 [0, 2]（長さ 3）の最小コストを探す。": "Find the minimum cost for interval [0, 2] (length 3).",
    "k=0 で分割: 0 + 24000 + 10×20×40 = 32000。": "Split at k=0: 0 + 24000 + 10×20×40 = 32000.",
    "best を 32000 に更新する（今の最小値）。": "Update best to 32000 (the current minimum).",
    "k=1 で分割: 6000 + 0 + 10×30×40 = 18000。": "Split at k=1: 6000 + 0 + 10×30×40 = 18000.",
    "best を 18000 に更新する（今の最小値）。": "Update best to 18000 (the current minimum).",
    "dp[0][2] = 18000 が確定する。": "dp[0][2] = 18000 is finalized.",
    "答えは 18000（全区間を 1 つにまとめる最小コスト）。": "The answer is 18000 (the minimum cost to combine the whole interval into one).",
    "行列は 1 個。dp[i][i] = 0（1 個だけなら掛け算不要）で初期化する。": "There is 1 matrix. Initialize with dp[i][i] = 0 (no multiplication needed for a single matrix).",
    "答えは 0（全区間を 1 つにまとめる最小コスト）。": "The answer is 0 (the minimum cost to combine the whole interval into one).",
    "行列は 4 個。dp[i][i] = 0（1 個だけなら掛け算不要）で初期化する。": "There are 4 matrices. Initialize with dp[i][i] = 0 (no multiplication needed for a single matrix).",
    "k=0 で分割: 0 + 0 + 10×30×5 = 1500。": "Split at k=0: 0 + 0 + 10×30×5 = 1500.",
    "best を 1500 に更新する（今の最小値）。": "Update best to 1500 (the current minimum).",
    "dp[0][1] = 1500 が確定する。": "dp[0][1] = 1500 is finalized.",
    "k=1 で分割: 0 + 0 + 30×5×60 = 9000。": "Split at k=1: 0 + 0 + 30×5×60 = 9000.",
    "best を 9000 に更新する（今の最小値）。": "Update best to 9000 (the current minimum).",
    "dp[1][2] = 9000 が確定する。": "dp[1][2] = 9000 is finalized.",
    "区間 [2, 3]（長さ 2）の最小コストを探す。": "Find the minimum cost for interval [2, 3] (length 2).",
    "k=2 で分割: 0 + 0 + 5×60×20 = 6000。": "Split at k=2: 0 + 0 + 5×60×20 = 6000.",
    "dp[2][3] = 6000 が確定する。": "dp[2][3] = 6000 is finalized.",
    "k=0 で分割: 0 + 9000 + 10×30×60 = 27000。": "Split at k=0: 0 + 9000 + 10×30×60 = 27000.",
    "best を 27000 に更新する（今の最小値）。": "Update best to 27000 (the current minimum).",
    "k=1 で分割: 1500 + 0 + 10×5×60 = 4500。": "Split at k=1: 1500 + 0 + 10×5×60 = 4500.",
    "best を 4500 に更新する（今の最小値）。": "Update best to 4500 (the current minimum).",
    "dp[0][2] = 4500 が確定する。": "dp[0][2] = 4500 is finalized.",
    "区間 [1, 3]（長さ 3）の最小コストを探す。": "Find the minimum cost for interval [1, 3] (length 3).",
    "k=1 で分割: 0 + 6000 + 30×5×20 = 9000。": "Split at k=1: 0 + 6000 + 30×5×20 = 9000.",
    "k=2 で分割: 9000 + 0 + 30×60×20 = 45000。": "Split at k=2: 9000 + 0 + 30×60×20 = 45000.",
    "dp[1][3] = 9000 が確定する。": "dp[1][3] = 9000 is finalized.",
    "区間 [0, 3]（長さ 4）の最小コストを探す。": "Find the minimum cost for interval [0, 3] (length 4).",
    "k=0 で分割: 0 + 9000 + 10×30×20 = 15000。": "Split at k=0: 0 + 9000 + 10×30×20 = 15000.",
    "best を 15000 に更新する（今の最小値）。": "Update best to 15000 (the current minimum).",
    "k=1 で分割: 1500 + 6000 + 10×5×20 = 8500。": "Split at k=1: 1500 + 6000 + 10×5×20 = 8500.",
    "best を 8500 に更新する（今の最小値）。": "Update best to 8500 (the current minimum).",
    "k=2 で分割: 4500 + 0 + 10×60×20 = 16500。": "Split at k=2: 4500 + 0 + 10×60×20 = 16500.",
    "dp[0][3] = 8500 が確定する。": "dp[0][3] = 8500 is finalized.",
    "答えは 8500（全区間を 1 つにまとめる最小コスト）。": "The answer is 8500 (the minimum cost to combine the whole interval into one).",
    "行列は 2 個。dp[i][i] = 0（1 個だけなら掛け算不要）で初期化する。": "There are 2 matrices. Initialize with dp[i][i] = 0 (no multiplication needed for a single matrix).",
    "答えは 6000（全区間を 1 つにまとめる最小コスト）。": "The answer is 6000 (the minimum cost to combine the whole interval into one)."
  },
  "details": {
    "左 [0,0] と右 [1,1] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [0,0] and right [1,1].",
    "左 [1,1] と右 [2,2] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [1,1] and right [2,2].",
    "左 [0,0] と右 [1,2] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [0,0] and right [1,2].",
    "左 [0,1] と右 [2,2] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [0,1] and right [2,2].",
    "左 [2,2] と右 [3,3] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [2,2] and right [3,3].",
    "左 [1,1] と右 [2,3] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [1,1] and right [2,3].",
    "左 [1,2] と右 [3,3] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [1,2] and right [3,3].",
    "左 [0,0] と右 [1,3] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [0,0] and right [1,3].",
    "左 [0,1] と右 [2,3] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [0,1] and right [2,3].",
    "左 [0,2] と右 [3,3] を掛け合わせる最後のコストを足す。": "Add the final cost of multiplying left [0,2] and right [3,3]."
  }
}
