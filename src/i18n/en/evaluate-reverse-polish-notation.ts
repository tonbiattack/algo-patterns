import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Evaluate Reverse Polish Notation lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Evaluate Reverse Polish Notation",
  "summary": "Reverse Polish notation can be evaluated by pushing numbers, and when an operator appears, popping the previous two, computing, and pushing the result back.",
  "pattern": "Stack — Postfix notation evaluation",
  "problem": "You are given a list of tokens in Reverse Polish Notation (RPN). Each token is either an integer or one of the arithmetic operators + - * /. Return the result of evaluating the expression. Division truncates toward zero.",
  "inputSpec": "A space- or comma-separated list of tokens. Example: 2, 1, +, 3, *",
  "outputSpec": "The evaluation result as an integer (string)",
  "constraints": [
    "1 ≤ number of tokens ≤ 30",
    "Integer tokens are between -200 and 200",
    "Operators are only + - * /",
    "The given expression is always valid RPN"
  ],
  "applicability": [
    "When an operator appears, the two immediately preceding unprocessed operands are determined.",
    "You want to evaluate infix notation with parentheses and precedence straightforwardly using a stack.",
    "A single left-to-right pass is enough."
  ],
  "counterexamples": [
    "Evaluating infix notation as-is requires separate handling of precedence and parentheses.",
    "If an operator takes a variable number of arguments, the number of values to pop changes.",
    "Inputs where division by zero can occur are outside this lesson's assumptions."
  ],
  "insight": "In RPN, the moment an operator appears, the two operands it needs are on top of the stack. So repeating \"push numbers; for an operator pop twice, compute, and push\" naturally evaluates the whole expression.",
  "pitfalls": [
    "Order matters for subtraction and division. The value popped first is the right operand b, the next is the left operand a.",
    "Division truncates toward zero (Math.trunc / int(a / b)).",
    "If multiple values remain on the stack after evaluation, the input is invalid RPN."
  ],
  "tags": [
    "Stack",
    "Reverse Polish Notation",
    "Expression evaluation"
  ],
  "presets": [
    "Basic",
    "Longer",
    "With negatives"
  ],
  "cases": [
    "Basic",
    "With division",
    "Mixed negatives"
  ],
  "complexityNote": "Each token is processed once, and the stack grows to at most the number of operands.",
  "bruteForceName": "Reduce by rewriting the string",
  "bruteForce": "Searching for and replacing \"number number operator\" patterns repeatedly wastes work on repeated searching and rebuilding.",
  "steps": {
    "空のスタックを用意する。左からトークンを読む。": "Prepare an empty stack. Read tokens from left to right.",
    "「2」は数値。スタックに push する。": "\"2\" is a number. Push it onto the stack.",
    "「1」は数値。スタックに push する。": "\"1\" is a number. Push it onto the stack.",
    "「+」は演算子。2 と 1 を pop して 2 + 1 = 3 を計算する。": "\"+\" is an operator. Pop 2 and 1 and compute 2 + 1 = 3.",
    "計算結果 3 を push する。": "Push the result 3.",
    "「3」は数値。スタックに push する。": "\"3\" is a number. Push it onto the stack.",
    "「*」は演算子。3 と 3 を pop して 3 * 3 = 9 を計算する。": "\"*\" is an operator. Pop 3 and 3 and compute 3 * 3 = 9.",
    "計算結果 9 を push する。": "Push the result 9.",
    "全トークンを処理した。スタックに残った 9 が答え。": "All tokens have been processed. The 9 left on the stack is the answer.",
    "「4」は数値。スタックに push する。": "\"4\" is a number. Push it onto the stack.",
    "「13」は数値。スタックに push する。": "\"13\" is a number. Push it onto the stack.",
    "「5」は数値。スタックに push する。": "\"5\" is a number. Push it onto the stack.",
    "「/」は演算子。13 と 5 を pop して 13 / 5 = 2 を計算する。": "\"/\" is an operator. Pop 13 and 5 and compute 13 / 5 = 2.",
    "計算結果 2 を push する。": "Push the result 2.",
    "「+」は演算子。4 と 2 を pop して 4 + 2 = 6 を計算する。": "\"+\" is an operator. Pop 4 and 2 and compute 4 + 2 = 6.",
    "計算結果 6 を push する。": "Push the result 6.",
    "全トークンを処理した。スタックに残った 6 が答え。": "All tokens have been processed. The 6 left on the stack is the answer.",
    "「10」は数値。スタックに push する。": "\"10\" is a number. Push it onto the stack.",
    "「6」は数値。スタックに push する。": "\"6\" is a number. Push it onto the stack.",
    "「9」は数値。スタックに push する。": "\"9\" is a number. Push it onto the stack.",
    "「+」は演算子。9 と 3 を pop して 9 + 3 = 12 を計算する。": "\"+\" is an operator. Pop 9 and 3 and compute 9 + 3 = 12.",
    "計算結果 12 を push する。": "Push the result 12.",
    "「-11」は数値。スタックに push する。": "\"-11\" is a number. Push it onto the stack.",
    "「*」は演算子。12 と -11 を pop して 12 * -11 = -132 を計算する。": "\"*\" is an operator. Pop 12 and -11 and compute 12 * -11 = -132.",
    "計算結果 -132 を push する。": "Push the result -132.",
    "「/」は演算子。6 と -132 を pop して 6 / -132 = 0 を計算する。": "\"/\" is an operator. Pop 6 and -132 and compute 6 / -132 = 0.",
    "計算結果 0 を push する。": "Push the result 0.",
    "「*」は演算子。10 と 0 を pop して 10 * 0 = 0 を計算する。": "\"*\" is an operator. Pop 10 and 0 and compute 10 * 0 = 0.",
    "「17」は数値。スタックに push する。": "\"17\" is a number. Push it onto the stack.",
    "「+」は演算子。0 と 17 を pop して 0 + 17 = 17 を計算する。": "\"+\" is an operator. Pop 0 and 17 and compute 0 + 17 = 17.",
    "計算結果 17 を push する。": "Push the result 17.",
    "「+」は演算子。17 と 5 を pop して 17 + 5 = 22 を計算する。": "\"+\" is an operator. Pop 17 and 5 and compute 17 + 5 = 22.",
    "計算結果 22 を push する。": "Push the result 22.",
    "全トークンを処理した。スタックに残った 22 が答え。": "All tokens have been processed. The 22 left on the stack is the answer."
  },
  "details": {}
}
