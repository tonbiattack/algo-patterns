import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the valid-parentheses lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Checking Bracket Matching with a Stack",
  "summary": "Push opening brackets, and when a closing bracket appears check it against the most recent opening bracket. If the stack is empty at the end, the brackets are properly matched.",
  "pattern": "Stack — last in, first out",
  "problem": "Given a string s consisting only of ()[]{}, determine whether every opening bracket is closed in the correct order. Return true if the matching is valid, otherwise false.",
  "inputSpec": "A string containing only brackets (1–12 characters)",
  "outputSpec": "true if the matching is valid, false if it is broken",
  "constraints": [
    "1 ≤ number of characters ≤ 12",
    "Only the characters ( ) [ ] { } are used",
    "A closing bracket must match the most recent opening bracket in both type and order"
  ],
  "applicability": [
    "A nested structure where things close in the reverse order they were opened (\"most recently opened first\")",
    "When a closing side appears, it is enough to look at only the single most recent one",
    "If it breaks partway through, there is no need to read any further"
  ],
  "counterexamples": [
    "If the order of matching does not matter (only \"does the count per type match?\"), a stack is unnecessary",
    "If there is only one kind of bracket and no nesting at all, a depth counter is enough",
    "If you need to know later \"which opening bracket did this close?\", you must also push positions"
  ],
  "insight": "The opening bracket that corresponds to a closing bracket is the last one among those not yet closed. This is exactly the stack's last-in, first-out order, so you only need to push and compare the top.",
  "pitfalls": [
    "Popping from an empty stack yields undefined. Check whether it is empty before comparing (in this diagram version the comparison becomes a mismatch, so it returns false)",
    "If you forget to check whether the stack is empty at the end, you will return true for a string with leftover opening brackets",
    "When reading characters one by one, be careful of a branching mistake that pushes a closing bracket instead"
  ],
  "tags": [
    "Stack",
    "Matching check",
    "LIFO"
  ],
  "presets": [
    "Correct nesting",
    "Wrong order",
    "Unclosed bracket"
  ],
  "cases": [
    "1 pair",
    "3 types",
    "Type mismatch",
    "Crossed",
    "Unclosed",
    "Nested",
    "Multiple nesting"
  ],
  "complexityNote": "In the worst case, as many opening brackets as there are are pushed onto the stack.",
  "bruteForceName": "Search for the matching closing bracket by brute force",
  "bruteForce": "If you search forward for the matching opening bracket for each closing bracket, you end up rereading the same range every time there is nesting.",
  "steps": {
    "閉じ括弧 → 対応する開き括弧の表を用意する": "Prepare a table mapping closing brackets to their matching opening brackets",
    "スタックは空から始める": "Start with an empty stack",
    "ch = \"(\"": "ch = \"(\"",
    "開き括弧なので、閉じるまで保留する": "It is an opening bracket, so hold it until it is closed",
    "\"(\" を積む": "Push \"(\"",
    "ch = \"[\"": "ch = \"[\"",
    "\"[\" を積む": "Push \"[\"",
    "ch = \"]\"": "ch = \"]\"",
    "\"]\" は \"[\" と対応する": "\"]\" matches \"[\"",
    "ch = \")\"": "ch = \")\"",
    "\")\" は \"(\" と対応する": "\")\" matches \"(\"",
    "スタックが空。すべて対応した": "The stack is empty. Everything matched",
    "ch = \"{\"": "ch = \"{\"",
    "\"{\" を積む": "Push \"{\"",
    "ch = \"}\"": "ch = \"}\"",
    "\"}\" は \"{\" と対応する": "\"}\" matches \"{\"",
    "上は \"[\"。期待は \"(\"": "Top is \"[\". Expected \"(\"",
    "この時点で false を返す": "Return false at this point",
    "スタックに [ が残っている": "[ remains on the stack",
    "上は \"(\"。期待は \"[\"": "Top is \"(\". Expected \"[\""
  },
  "details": {}
}
