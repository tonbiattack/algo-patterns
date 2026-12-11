import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Multi-source BFS lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Multi-source BFS (Nearest Water Source)",
  "summary": "Enqueue multiple starting points at distance 0 at the same time and run BFS; the distance from each cell to its nearest start is computed in one pass.",
  "pattern": "Multi-source BFS — distance field",
  "problem": "On a grid there are water sources (1), empty cells (0), and walls (#). For each cell, we want the number of moves up/down/left/right to the nearest water source.\n\nA grid is given. Return a grid with each cell's distance filled in. A water source is 0, a wall is #, and an unreachable empty cell is -1.",
  "inputSpec": "Separate rows by newlines or \"/\". Each row lists 0 (empty, not a source), 1 (water source), or # (wall) separated by spaces. Example: 0 0 1 / 0 # 0 / 1 0 0",
  "outputSpec": "A distance grid (space-separated, rows separated by newlines). Walls are #, unreachable cells are -1.",
  "constraints": [
    "1 ≤ number of rows/columns ≤ 8",
    "Cells are only 0 / 1 / #",
    "There may be multiple water sources",
    "Moves are up/down/left/right"
  ],
  "applicability": [
    "You want the distance to the \"nearest X\" for every cell.",
    "There are multiple starting points, and the spread has the same cost from any start.",
    "Edge costs are uniform on a grid, so BFS applies for shortest distances."
  ],
  "counterexamples": [
    "Running BFS from each start one by one and taking the min is wasteful (multi-source BFS does it in one pass).",
    "If movement cost differs by cell, consider 0-1 BFS or Dijkstra.",
    "If diagonal moves are allowed, the definition of adjacent directions changes."
  ],
  "insight": "Put all water sources into the queue at the beginning with distance 0 and expand them simultaneously. BFS settles cells in increasing order of distance, so the first water source to reach an empty cell is the nearest one. Even with multiple starts, BFS runs only once.",
  "pitfalls": [
    "Running BFS separately for each water source tends to become O(number of sources * number of cells). Multi-source BFS is O(number of cells).",
    "Do not pass through walls. Do not overwrite a wall's distance.",
    "Do not leave unreachable cells as 0; keep them as -1 (be careful with the internal representation to distinguish them from input 0 = empty)."
  ],
  "tags": [
    "BFS",
    "Grid",
    "Shortest path",
    "Multi-source"
  ],
  "presets": [
    "Basic",
    "Split by walls"
  ],
  "cases": [
    "Basic",
    "Split by walls",
    "No water source",
    "All water sources"
  ],
  "complexityNote": "Each cell enters the queue at most once.",
  "bruteForceName": "BFS individually from each empty cell to the nearest water source",
  "bruteForce": "Redoing BFS for each empty cell becomes quadratic. Putting all starts in at once with multi-source BFS finishes in one pass.",
  "steps": {
    "水源（1）を距離 0 として全てキューに入れる。空き（0）は未到達。": "Put all water sources (1) into the queue with distance 0. Empty cells (0) are unreached.",
    "(0,2)（距離 0）から 4 方向へ広げる。": "Expand in 4 directions from (0,2) (distance 0).",
    "(1,2) は未到達の空きマス。距離 1 を確定してキューへ。": "(1,2) is an unreached empty cell. Fix its distance to 1 and enqueue it.",
    "(0,1) は未到達の空きマス。距離 1 を確定してキューへ。": "(0,1) is an unreached empty cell. Fix its distance to 1 and enqueue it.",
    "(2,0)（距離 0）から 4 方向へ広げる。": "Expand in 4 directions from (2,0) (distance 0).",
    "(1,0) は未到達の空きマス。距離 1 を確定してキューへ。": "(1,0) is an unreached empty cell. Fix its distance to 1 and enqueue it.",
    "(2,1) は未到達の空きマス。距離 1 を確定してキューへ。": "(2,1) is an unreached empty cell. Fix its distance to 1 and enqueue it.",
    "(1,2)（距離 1）から 4 方向へ広げる。": "Expand in 4 directions from (1,2) (distance 1).",
    "(2,2) は未到達の空きマス。距離 2 を確定してキューへ。": "(2,2) is an unreached empty cell. Fix its distance to 2 and enqueue it.",
    "(0,1)（距離 1）から 4 方向へ広げる。": "Expand in 4 directions from (0,1) (distance 1).",
    "(0,0) は未到達の空きマス。距離 2 を確定してキューへ。": "(0,0) is an unreached empty cell. Fix its distance to 2 and enqueue it.",
    "(1,0)（距離 1）から 4 方向へ広げる。": "Expand in 4 directions from (1,0) (distance 1).",
    "(2,1)（距離 1）から 4 方向へ広げる。": "Expand in 4 directions from (2,1) (distance 1).",
    "(2,2)（距離 2）から 4 方向へ広げる。": "Expand in 4 directions from (2,2) (distance 2).",
    "(0,0)（距離 2）から 4 方向へ広げる。": "Expand in 4 directions from (0,0) (distance 2).",
    "キューが空になった。全マスへの最短距離が確定した。": "The queue became empty. The shortest distance to every cell is settled.",
    "(0,0)（距離 0）から 4 方向へ広げる。": "Expand in 4 directions from (0,0) (distance 0).",
    "水源が無いので、どの空きマスにも到達できない。": "There is no water source, so no empty cell can be reached.",
    "(0,1)（距離 0）から 4 方向へ広げる。": "Expand in 4 directions from (0,1) (distance 0).",
    "(1,0)（距離 0）から 4 方向へ広げる。": "Expand in 4 directions from (1,0) (distance 0).",
    "(1,1)（距離 0）から 4 方向へ広げる。": "Expand in 4 directions from (1,1) (distance 0)."
  },
  "details": {}
}
