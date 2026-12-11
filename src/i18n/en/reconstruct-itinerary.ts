import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Reconstruct Itinerary lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Reconstruct Itinerary",
  "summary": "Reconstruct an itinerary that uses every ticket exactly once starting from JFK, in the smallest lexicographic order, using Hierholzer's algorithm.",
  "pattern": "Hierholzer (Eulerian path) + DFS",
  "problem": "You are given a list of airline tickets (from, to). You must depart from \"JFK\" and return an itinerary that uses every ticket exactly once.\n\nIf there are multiple valid answers, return the lexicographically smallest one. The input is guaranteed to have a valid itinerary.",
  "inputSpec": "Line 1 is the departure airport JFK. From line 2 onward, enter one ticket per line in \"from,to\" format (e.g. JFK,SFO).",
  "outputSpec": "Return the airports visited in order from the departure, separated by spaces (e.g. JFK MUC LHR).",
  "constraints": [
    "1 <= tickets.length <= 8 (for visualization)",
    "tickets[i] has 2 elements [from, to]",
    "from and to are 3-letter uppercase strings",
    "A valid itinerary is guaranteed to exist"
  ],
  "applicability": [
    "You want a path that traverses every edge exactly once (an Eulerian path).",
    "When multiple answers exist, you want to pick one by a rule such as lexicographic order.",
    "The graph is directed, and Hierholzer's algorithm can fix dead ends from the back."
  ],
  "counterexamples": [
    "Unlike a problem that visits each vertex once (a Hamiltonian path), this problem uses each \"edge\" once.",
    "This is not a shortest-path or minimum-cost problem; the conditions are using all tickets and lexicographic order.",
    "For the general case where no valid itinerary exists, a separate existence check is needed (this problem guarantees existence)."
  ],
  "insight": "Sort each airport's destinations in reverse lexicographic order, then DFS with a stack. If there is a remaining destination, move forward (pop picks the lexicographically smallest). If none remain, push that airport onto route and backtrack. Fixing dead ends from the back and finally reversing route yields the lexicographically smallest itinerary that uses every edge once (Hierholzer's algorithm).",
  "pitfalls": [
    "A plain DFS can get stuck because an edge chosen early blocks later. Use Hierholzer's algorithm, which fixes dead ends from the back.",
    "To make it lexicographically smallest, sort the adjacency list in reverse lexicographic order and pop from the end (popping from the front is O(n)).",
    "route is built from the back, so forgetting to reverse it at the end gives the reverse order."
  ],
  "tags": [
    "Graph",
    "DFS",
    "Eulerian path",
    "Backtracking"
  ],
  "presets": [
    "Basic",
    "Branch (lexicographic)",
    "Straight line"
  ],
  "cases": [
    "Basic",
    "Choose by lexicographic order",
    "Straight line"
  ],
  "complexityNote": "E is the number of tickets. Sorting each airport's destinations dominates.",
  "bruteForceName": "Try all permutations by backtracking",
  "bruteForce": "Enumerate all orderings of usable tickets and pick the lexicographically smallest, but this explodes with the number of edges.",
  "steps": {
    "航空券から隣接リスト graph を作る。": "Build an adjacency list graph from the tickets.",
    "各航空券の from に to を追加して有向辺を記録する。": "For each ticket, add to to from to record a directed edge.",
    "各出発地の行き先を辞書順の逆に並べる（末尾 pop で辞書順最小を取る）。": "Sort each departure's destinations in reverse lexicographic order (pop from the end to take the lexicographically smallest).",
    "結果用の route を空で用意する。": "Prepare an empty route for the result.",
    "スタックに出発地 JFK を積む。": "Push the departure JFK onto the stack.",
    "スタック top の JFK を見る。": "Look at JFK at the top of the stack.",
    "JFK には未使用チケットがある。辞書順最小の行き先 MUC を選ぶ。": "JFK has an unused ticket. Choose the lexicographically smallest destination MUC.",
    "MUC をスタックに積んで前進する。": "Push MUC onto the stack and move forward.",
    "スタック top の MUC を見る。": "Look at MUC at the top of the stack.",
    "MUC には未使用チケットがある。辞書順最小の行き先 LHR を選ぶ。": "MUC has an unused ticket. Choose the lexicographically smallest destination LHR.",
    "LHR をスタックに積んで前進する。": "Push LHR onto the stack and move forward.",
    "スタック top の LHR を見る。": "Look at LHR at the top of the stack.",
    "LHR には未使用チケットがある。辞書順最小の行き先 SFO を選ぶ。": "LHR has an unused ticket. Choose the lexicographically smallest destination SFO.",
    "SFO をスタックに積んで前進する。": "Push SFO onto the stack and move forward.",
    "スタック top の SFO を見る。": "Look at SFO at the top of the stack.",
    "SFO には未使用チケットがある。辞書順最小の行き先 SJC を選ぶ。": "SFO has an unused ticket. Choose the lexicographically smallest destination SJC.",
    "SJC をスタックに積んで前進する。": "Push SJC onto the stack and move forward.",
    "スタック top の SJC を見る。": "Look at SJC at the top of the stack.",
    "SJC から出る未使用チケットがない。SJC を route に確定して戻る。": "No unused ticket leaves SJC. Fix SJC into route and backtrack.",
    "SFO から出る未使用チケットがない。SFO を route に確定して戻る。": "No unused ticket leaves SFO. Fix SFO into route and backtrack.",
    "LHR から出る未使用チケットがない。LHR を route に確定して戻る。": "No unused ticket leaves LHR. Fix LHR into route and backtrack.",
    "MUC から出る未使用チケットがない。MUC を route に確定して戻る。": "No unused ticket leaves MUC. Fix MUC into route and backtrack.",
    "JFK から出る未使用チケットがない。JFK を route に確定して戻る。": "No unused ticket leaves JFK. Fix JFK into route and backtrack.",
    "スタックが空。route を反転して旅程を得る: JFK MUC LHR SFO SJC": "The stack is empty. Reverse route to get the itinerary: JFK MUC LHR SFO SJC",
    "JFK には未使用チケットがある。辞書順最小の行き先 ATL を選ぶ。": "JFK has an unused ticket. Choose the lexicographically smallest destination ATL.",
    "ATL をスタックに積んで前進する。": "Push ATL onto the stack and move forward.",
    "スタック top の ATL を見る。": "Look at ATL at the top of the stack.",
    "ATL には未使用チケットがある。辞書順最小の行き先 JFK を選ぶ。": "ATL has an unused ticket. Choose the lexicographically smallest destination JFK.",
    "JFK をスタックに積んで前進する。": "Push JFK onto the stack and move forward.",
    "JFK には未使用チケットがある。辞書順最小の行き先 SFO を選ぶ。": "JFK has an unused ticket. Choose the lexicographically smallest destination SFO.",
    "SFO には未使用チケットがある。辞書順最小の行き先 ATL を選ぶ。": "SFO has an unused ticket. Choose the lexicographically smallest destination ATL.",
    "ATL には未使用チケットがある。辞書順最小の行き先 SFO を選ぶ。": "ATL has an unused ticket. Choose the lexicographically smallest destination SFO.",
    "ATL から出る未使用チケットがない。ATL を route に確定して戻る。": "No unused ticket leaves ATL. Fix ATL into route and backtrack.",
    "スタックが空。route を反転して旅程を得る: JFK ATL JFK SFO ATL SFO": "The stack is empty. Reverse route to get the itinerary: JFK ATL JFK SFO ATL SFO",
    "JFK には未使用チケットがある。辞書順最小の行き先 KUL を選ぶ。": "JFK has an unused ticket. Choose the lexicographically smallest destination KUL.",
    "KUL をスタックに積んで前進する。": "Push KUL onto the stack and move forward.",
    "スタック top の KUL を見る。": "Look at KUL at the top of the stack.",
    "KUL には未使用チケットがある。辞書順最小の行き先 NRT を選ぶ。": "KUL has an unused ticket. Choose the lexicographically smallest destination NRT.",
    "NRT をスタックに積んで前進する。": "Push NRT onto the stack and move forward.",
    "スタック top の NRT を見る。": "Look at NRT at the top of the stack.",
    "NRT から出る未使用チケットがない。NRT を route に確定して戻る。": "No unused ticket leaves NRT. Fix NRT into route and backtrack.",
    "KUL から出る未使用チケットがない。KUL を route に確定して戻る。": "No unused ticket leaves KUL. Fix KUL into route and backtrack.",
    "スタックが空。route を反転して旅程を得る: JFK KUL NRT": "The stack is empty. Reverse route to get the itinerary: JFK KUL NRT"
  },
  "details": {}
}
