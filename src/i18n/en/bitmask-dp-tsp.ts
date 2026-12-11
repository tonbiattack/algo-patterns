import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Bitmask DP TSP lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Traveling Salesman (Bitmask DP)",
  "summary": "Represent the visited set as a bitmask and find the shortest distance to visit every city exactly once and return.",
  "pattern": "DP (bitmask)",
  "problem": "Starting from city 0, visit every city exactly once and return to city 0. Among such routes, find the one with the minimum total travel distance. The distances between cities are given by a matrix dist.",
  "inputSpec": "A distance matrix (a square matrix of 2-5 cities, each element 0-99, diagonal is 0). Rows are separated by newlines or ;",
  "outputSpec": "The shortest round-trip distance (integer)",
  "constraints": [
    "Number of cities is 2-5",
    "Each distance is 0-99",
    "Start and return are city 0"
  ],
  "applicability": [
    "The visited set can be represented as a bitmask at a small scale (n is small).",
    "The next state is determined by the \"current city\" and the \"visited set\"."
  ],
  "counterexamples": [
    "If the number of cities is large, the number of states 2^n*n explodes and this method cannot be used.",
    "If visiting the same city multiple times is allowed, the state definition changes."
  ],
  "insight": "Let dp[mask][i] be \"the shortest distance when the cities in mask have been visited and we are now at i\". By considering only transitions that extend to an unvisited j, we fill in each subset once and obtain the shortest round trip.",
  "pitfalls": [
    "A state where mask does not contain i cannot be used as a transition source.",
    "Forgetting to add the distance back to city 0 at the end turns it into the shortest one-way path."
  ],
  "tags": [
    "Bitmask DP",
    "TSP",
    "State compression"
  ],
  "presets": [
    "4 cities",
    "3 cities",
    "2 cities"
  ],
  "cases": [
    "2 cities",
    "3 cities",
    "4 cities"
  ],
  "complexityNote": "n is the number of cities. n <= 20 or so is a guideline.",
  "bruteForceName": "Try all permutations",
  "bruteForce": "Try every permutation of visit orders and sum the distances. It becomes drastically slower as n grows.",
  "steps": {
    "都市 0 だけ訪問済み（mask=000...1）、dp[1][0]=0 で開始する。": "Start with only city 0 visited (mask=000...1), dp[1][0]=0.",
    "mask=0001 で都市 0 から未訪問 1 へ。cost=0+10=10。": "From mask=0001, go from city 0 to unvisited 1. cost=0+10=10.",
    "dp[0011][1] を 10 に更新する。": "Update dp[0011][1] to 10.",
    "mask=0001 で都市 0 から未訪問 2 へ。cost=0+15=15。": "From mask=0001, go from city 0 to unvisited 2. cost=0+15=15.",
    "dp[0101][2] を 15 に更新する。": "Update dp[0101][2] to 15.",
    "mask=0001 で都市 0 から未訪問 3 へ。cost=0+20=20。": "From mask=0001, go from city 0 to unvisited 3. cost=0+20=20.",
    "dp[1001][3] を 20 に更新する。": "Update dp[1001][3] to 20.",
    "mask=0011 で都市 1 から未訪問 2 へ。cost=10+35=45。": "From mask=0011, go from city 1 to unvisited 2. cost=10+35=45.",
    "dp[0111][2] を 45 に更新する。": "Update dp[0111][2] to 45.",
    "mask=0011 で都市 1 から未訪問 3 へ。cost=10+25=35。": "From mask=0011, go from city 1 to unvisited 3. cost=10+25=35.",
    "dp[1011][3] を 35 に更新する。": "Update dp[1011][3] to 35.",
    "mask=0101 で都市 2 から未訪問 1 へ。cost=15+35=50。": "From mask=0101, go from city 2 to unvisited 1. cost=15+35=50.",
    "dp[0111][1] を 50 に更新する。": "Update dp[0111][1] to 50.",
    "mask=0101 で都市 2 から未訪問 3 へ。cost=15+30=45。": "From mask=0101, go from city 2 to unvisited 3. cost=15+30=45.",
    "dp[1101][3] を 45 に更新する。": "Update dp[1101][3] to 45.",
    "mask=0111 で都市 1 から未訪問 3 へ。cost=50+25=75。": "From mask=0111, go from city 1 to unvisited 3. cost=50+25=75.",
    "dp[1111][3] を 75 に更新する。": "Update dp[1111][3] to 75.",
    "mask=0111 で都市 2 から未訪問 3 へ。cost=45+30=75。": "From mask=0111, go from city 2 to unvisited 3. cost=45+30=75.",
    "mask=1001 で都市 3 から未訪問 1 へ。cost=20+25=45。": "From mask=1001, go from city 3 to unvisited 1. cost=20+25=45.",
    "dp[1011][1] を 45 に更新する。": "Update dp[1011][1] to 45.",
    "mask=1001 で都市 3 から未訪問 2 へ。cost=20+30=50。": "From mask=1001, go from city 3 to unvisited 2. cost=20+30=50.",
    "dp[1101][2] を 50 に更新する。": "Update dp[1101][2] to 50.",
    "mask=1011 で都市 1 から未訪問 2 へ。cost=45+35=80。": "From mask=1011, go from city 1 to unvisited 2. cost=45+35=80.",
    "dp[1111][2] を 80 に更新する。": "Update dp[1111][2] to 80.",
    "mask=1011 で都市 3 から未訪問 2 へ。cost=35+30=65。": "From mask=1011, go from city 3 to unvisited 2. cost=35+30=65.",
    "dp[1111][2] を 65 に更新する。": "Update dp[1111][2] to 65.",
    "mask=1101 で都市 2 から未訪問 1 へ。cost=50+35=85。": "From mask=1101, go from city 2 to unvisited 1. cost=50+35=85.",
    "dp[1111][1] を 85 に更新する。": "Update dp[1111][1] to 85.",
    "mask=1101 で都市 3 から未訪問 1 へ。cost=45+25=70。": "From mask=1101, go from city 3 to unvisited 1. cost=45+25=70.",
    "dp[1111][1] を 70 に更新する。": "Update dp[1111][1] to 70.",
    "全訪問後に都市 1 から 0 へ戻る: 70+10=80。": "After visiting all, return from city 1 to 0: 70+10=80.",
    "全訪問後に都市 2 から 0 へ戻る: 65+15=80。": "After visiting all, return from city 2 to 0: 65+15=80.",
    "全訪問後に都市 3 から 0 へ戻る: 75+20=95。": "After visiting all, return from city 3 to 0: 75+20=95.",
    "最短周回距離は 80。": "The shortest round-trip distance is 80.",
    "mask=001 で都市 0 から未訪問 1 へ。cost=0+1=1。": "From mask=001, go from city 0 to unvisited 1. cost=0+1=1.",
    "dp[011][1] を 1 に更新する。": "Update dp[011][1] to 1.",
    "mask=001 で都市 0 から未訪問 2 へ。cost=0+2=2。": "From mask=001, go from city 0 to unvisited 2. cost=0+2=2.",
    "dp[101][2] を 2 に更新する。": "Update dp[101][2] to 2.",
    "mask=011 で都市 1 から未訪問 2 へ。cost=1+3=4。": "From mask=011, go from city 1 to unvisited 2. cost=1+3=4.",
    "dp[111][2] を 4 に更新する。": "Update dp[111][2] to 4.",
    "mask=101 で都市 2 から未訪問 1 へ。cost=2+3=5。": "From mask=101, go from city 2 to unvisited 1. cost=2+3=5.",
    "dp[111][1] を 5 に更新する。": "Update dp[111][1] to 5.",
    "全訪問後に都市 1 から 0 へ戻る: 5+1=6。": "After visiting all, return from city 1 to 0: 5+1=6.",
    "全訪問後に都市 2 から 0 へ戻る: 4+2=6。": "After visiting all, return from city 2 to 0: 4+2=6.",
    "最短周回距離は 6。": "The shortest round-trip distance is 6.",
    "mask=01 で都市 0 から未訪問 1 へ。cost=0+5=5。": "From mask=01, go from city 0 to unvisited 1. cost=0+5=5.",
    "dp[11][1] を 5 に更新する。": "Update dp[11][1] to 5.",
    "全訪問後に都市 1 から 0 へ戻る: 5+5=10。": "After visiting all, return from city 1 to 0: 5+5=10.",
    "最短周回距離は 10。": "The shortest round-trip distance is 10."
  },
  "details": {}
}
