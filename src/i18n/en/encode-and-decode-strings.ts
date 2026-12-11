import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Encode and Decode Strings lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Encode and Decode Strings",
  "summary": "Safely serialize an array of strings into a single string, and restore it unambiguously with length prefixes.",
  "pattern": "Length prefix",
  "problem": "Encode an array of strings into a single string, and decode it back into the original array. Because any character (including delimiters) may appear in the strings, a simple delimiter join breaks.",
  "inputSpec": "Write the string array in JSON-like form such as [\"hello\",\"world\"], or separated by \" | \" such as hello | world. An empty array is [].",
  "outputSpec": "Return \"encoded result => restored array\". Example: 5#hello5#world => [\"hello\", \"world\"]",
  "constraints": [
    "0 <= strs.length <= 200 (visualization input is up to 10 items)",
    "0 <= strs[i].length <= 200",
    "strs[i] may contain any ASCII/Unicode character"
  ],
  "applicability": [
    "When a delimiter character may appear in the data (so a simple join cannot be used).",
    "When you want to pack strings into a single stream and restore the original boundaries later."
  ],
  "counterexamples": [
    "If you can guarantee the strings never contain a specific character (e.g. a comma), a simple join is fine.",
    "If you need a human-readable text format, it may be better to use JSON or CSV escaping rules."
  ],
  "insight": "Prefixing each string with \"length + delimiter symbol\" makes the next boundary uniquely determined no matter what the content contains. The decoder reads the length and slices out exactly that many characters, so it does not depend on interpreting the content.",
  "pitfalls": [
    "Splitting by the delimiter character alone breaks when the same character appears inside a string.",
    "Be consistent about whether the length is in bytes or in characters/code units (this implementation uses JS length).",
    "When decoding, slice out exactly the stated length, then read the next length from the remainder."
  ],
  "tags": [
    "string",
    "encoding",
    "prefix-length"
  ],
  "presets": [
    "Basic",
    "Contains delimiter",
    "Contains empty string"
  ],
  "cases": [
    "Basic",
    "Contains delimiter",
    "Empty array"
  ],
  "complexityNote": "N is the total number of characters across all strings. Each character is processed a constant number of times.",
  "bruteForceName": "",
  "bruteForce": "",
  "steps": {
    "入力は 2 個の文字列。長さプレフィックス方式で連結する。": "The input is 2 strings. Concatenate them using the length-prefix scheme.",
    "i=0: \"hello\" の長さは 5。トークン \"5#hello\" を作る。": "i=0: the length of \"hello\" is 5. Create the token \"5#hello\".",
    "エンコード結果に追加する。encoded = \"5#hello\"": "Append it to the encoded result. encoded = \"5#hello\"",
    "i=1: \"world\" の長さは 5。トークン \"5#world\" を作る。": "i=1: the length of \"world\" is 5. Create the token \"5#world\".",
    "エンコード結果に追加する。encoded = \"5#hello5#world\"": "Append it to the encoded result. encoded = \"5#hello5#world\"",
    "エンコード完了: \"5#hello5#world\"。次にデコードで復元を確認する。": "Encoding complete: \"5#hello5#world\". Next, verify restoration by decoding.",
    "位置 0 から '#' まで読む。長さ = 5。": "Read from position 0 up to '#'. Length = 5.",
    "長さ 5 文字ぶん読むと \"hello\"。decoded に追加する。": "Read 5 characters to get \"hello\". Append it to decoded.",
    "位置 7 から '#' まで読む。長さ = 5。": "Read from position 7 up to '#'. Length = 5.",
    "長さ 5 文字ぶん読むと \"world\"。decoded に追加する。": "Read 5 characters to get \"world\". Append it to decoded.",
    "復元結果は [\"hello\", \"world\"]。元の配列と一致する。": "The restored result is [\"hello\", \"world\"]. It matches the original array.",
    "入力は 3 個の文字列。長さプレフィックス方式で連結する。": "The input is 3 strings. Concatenate them using the length-prefix scheme.",
    "i=0: \"a#b\" の長さは 3。トークン \"3#a#b\" を作る。": "i=0: the length of \"a#b\" is 3. Create the token \"3#a#b\".",
    "エンコード結果に追加する。encoded = \"3#a#b\"": "Append it to the encoded result. encoded = \"3#a#b\"",
    "i=1: \"c|d\" の長さは 3。トークン \"3#c|d\" を作る。": "i=1: the length of \"c|d\" is 3. Create the token \"3#c|d\".",
    "エンコード結果に追加する。encoded = \"3#a#b3#c|d\"": "Append it to the encoded result. encoded = \"3#a#b3#c|d\"",
    "i=2: \"\" の長さは 0。トークン \"0#\" を作る。": "i=2: the length of \"\" is 0. Create the token \"0#\".",
    "エンコード結果に追加する。encoded = \"3#a#b3#c|d0#\"": "Append it to the encoded result. encoded = \"3#a#b3#c|d0#\"",
    "エンコード完了: \"3#a#b3#c|d0#\"。次にデコードで復元を確認する。": "Encoding complete: \"3#a#b3#c|d0#\". Next, verify restoration by decoding.",
    "位置 0 から '#' まで読む。長さ = 3。": "Read from position 0 up to '#'. Length = 3.",
    "長さ 3 文字ぶん読むと \"a#b\"。decoded に追加する。": "Read 3 characters to get \"a#b\". Append it to decoded.",
    "位置 5 から '#' まで読む。長さ = 3。": "Read from position 5 up to '#'. Length = 3.",
    "長さ 3 文字ぶん読むと \"c|d\"。decoded に追加する。": "Read 3 characters to get \"c|d\". Append it to decoded.",
    "位置 10 から '#' まで読む。長さ = 0。": "Read from position 10 up to '#'. Length = 0.",
    "長さ 0 文字ぶん読むと \"\"。decoded に追加する。": "Read 0 characters to get \"\". Append it to decoded.",
    "復元結果は [\"a#b\", \"c|d\", \"\"]。元の配列と一致する。": "The restored result is [\"a#b\", \"c|d\", \"\"]. It matches the original array.",
    "i=0: \"\" の長さは 0。トークン \"0#\" を作る。": "i=0: the length of \"\" is 0. Create the token \"0#\".",
    "エンコード結果に追加する。encoded = \"0#\"": "Append it to the encoded result. encoded = \"0#\"",
    "i=1: \"\" の長さは 0。トークン \"0#\" を作る。": "i=1: the length of \"\" is 0. Create the token \"0#\".",
    "エンコード結果に追加する。encoded = \"0#0#\"": "Append it to the encoded result. encoded = \"0#0#\"",
    "エンコード完了: \"0#0#\"。次にデコードで復元を確認する。": "Encoding complete: \"0#0#\". Next, verify restoration by decoding.",
    "位置 0 から '#' まで読む。長さ = 0。": "Read from position 0 up to '#'. Length = 0.",
    "位置 2 から '#' まで読む。長さ = 0。": "Read from position 2 up to '#'. Length = 0.",
    "復元結果は [\"\", \"\"]。元の配列と一致する。": "The restored result is [\"\", \"\"]. It matches the original array.",
    "入力は 0 個の文字列。長さプレフィックス方式で連結する。": "The input is 0 strings. Concatenate them using the length-prefix scheme.",
    "エンコード完了: \"\"。次にデコードで復元を確認する。": "Encoding complete: \"\". Next, verify restoration by decoding.",
    "復元結果は []。元の配列と一致する。": "The restored result is []. It matches the original array."
  },
  "details": {}
}
