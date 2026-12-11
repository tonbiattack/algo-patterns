import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Merge k Sorted Lists lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Merge k Sorted Lists",
  "summary": "Put the head of each list into a min-heap, then repeatedly pop the minimum and refill with the next element from the same list to merge everything.",
  "pattern": "Min-heap merge",
  "problem": "There are K sorted ascending lists. We want to merge all elements into one ascending list.\n\nNoting that we only need to compare the current head of each list, use a min-heap to return the merged result.",
  "inputSpec": "Enter lists separated by \"|\". Each list is space- or comma-separated integers. Example: 1 4 5 | 1 3 4 | 2 6",
  "outputSpec": "Return the merged integer sequence separated by spaces. Example: 1 1 2 3 4 4 5 6",
  "constraints": [
    "0 ≤ K ≤ 8",
    "Each list length is 0-8",
    "Each list is ascending",
    "Values are integers"
  ],
  "applicability": [
    "You want to combine multiple sorted sequences into one.",
    "Only \"the current head of each sequence\" can ever be the next candidate.",
    "K is large and scanning all elements every time would be wasteful."
  ],
  "counterexamples": [
    "The input is not sorted -> you must sort each sequence first or use a different method.",
    "If only K=2, a normal merge is enough.",
    "If constraints allow collecting all data into one array and sorting, that also works in O(N log N)."
  ],
  "insight": "Because each list is ascending, the only possible next global minimum is \"the current head of each list\". If we keep the K heads in a min-heap, repeating min-pop and refill with the next element produces the whole result in ascending order.",
  "pitfalls": [
    "Forgetting to refill with the next element from the same list after popping causes that list to stop midway.",
    "Do not insert empty lists into the heap at the start.",
    "The heap must hold not just the value but also \"which list and which index\"."
  ],
  "tags": [
    "List",
    "Heap",
    "Merge",
    "Divide and Conquer"
  ],
  "presets": [
    "Basic",
    "With empty list",
    "Only one list"
  ],
  "cases": [
    "Basic",
    "With empty list",
    "Only one list"
  ],
  "complexityNote": "N is the total number of elements. At most 1 element from each list is in the heap at a time.",
  "bruteForceName": "Concatenate everything and sort",
  "bruteForce": "A method that collects all elements into one array and sorts it. Simple, but it does not use the property that each list is already sorted.",
  "steps": {
    "各リストの先頭をヒープに入れる準備をする。": "Prepare to put the head of each list into the heap.",
    "L0 の先頭 1 をヒープへ push。": "Push the head 1 of L0 into the heap.",
    "L1 の先頭 1 をヒープへ push。": "Push the head 1 of L1 into the heap.",
    "L2 の先頭 2 をヒープへ push。": "Push the head 2 of L2 into the heap.",
    "ヒープの最小を取り出して結果に追加し、同じリストの次を入れる。": "Pop the minimum from the heap, append it to the result, and insert the next element from the same list.",
    "最小 1 (L0) を pop して merged に追加。": "Pop the minimum 1 (L0) and append it to merged.",
    "L0 の次 4 をヒープへ push。": "Push the next element 4 of L0 into the heap.",
    "最小 1 (L1) を pop して merged に追加。": "Pop the minimum 1 (L1) and append it to merged.",
    "L1 の次 3 をヒープへ push。": "Push the next element 3 of L1 into the heap.",
    "最小 2 (L2) を pop して merged に追加。": "Pop the minimum 2 (L2) and append it to merged.",
    "L2 の次 6 をヒープへ push。": "Push the next element 6 of L2 into the heap.",
    "最小 3 (L1) を pop して merged に追加。": "Pop the minimum 3 (L1) and append it to merged.",
    "L1 の次 4 をヒープへ push。": "Push the next element 4 of L1 into the heap.",
    "最小 4 (L0) を pop して merged に追加。": "Pop the minimum 4 (L0) and append it to merged.",
    "L0 の次 5 をヒープへ push。": "Push the next element 5 of L0 into the heap.",
    "最小 4 (L1) を pop して merged に追加。": "Pop the minimum 4 (L1) and append it to merged.",
    "L1 はもう要素がない。": "L1 has no more elements.",
    "最小 5 (L0) を pop して merged に追加。": "Pop the minimum 5 (L0) and append it to merged.",
    "L0 はもう要素がない。": "L0 has no more elements.",
    "ヒープが空。併合結果は「1 1 2 3 4 4 5 6」。": "The heap is empty. The merged result is \"1 1 2 3 4 4 5 6\".",
    "L1 の先頭 3 をヒープへ push。": "Push the head 3 of L1 into the heap.",
    "L0 の次 2 をヒープへ push。": "Push the next element 2 of L0 into the heap.",
    "最小 2 (L0) を pop して merged に追加。": "Pop the minimum 2 (L0) and append it to merged.",
    "ヒープが空。併合結果は「1 2 3 4」。": "The heap is empty. The merged result is \"1 2 3 4\".",
    "L0 の先頭 5 をヒープへ push。": "Push the head 5 of L0 into the heap.",
    "L0 の次 6 をヒープへ push。": "Push the next element 6 of L0 into the heap.",
    "最小 6 (L0) を pop して merged に追加。": "Pop the minimum 6 (L0) and append it to merged.",
    "L0 の次 7 をヒープへ push。": "Push the next element 7 of L0 into the heap.",
    "最小 7 (L0) を pop して merged に追加。": "Pop the minimum 7 (L0) and append it to merged.",
    "ヒープが空。併合結果は「5 6 7」。": "The heap is empty. The merged result is \"5 6 7\"."
  },
  "details": {}
}
