import type { LessonTranslation } from '../lessons.en'

export const translation: LessonTranslation = {
  title: "Multiply Strings",
  summary:
    "Take two non-negative integers as strings and multiply digit by digit like long multiplication, adding into position-indexed slots. Build the product with a digit array without relying on BigInt.",
  pattern: "Long multiplication (digit-by-digit multiplication)",
  problem:
    "You are given two non-negative integer strings num1 and num2. Return their product as a string. You must not directly convert the inputs to integer types for computation (and do not use built-in BigInteger either).",
  inputSpec:
    "Enter two non-negative integers on two lines, or as one comma-separated line (e.g., \"123, 456\" or line 1 \"123\" and line 2 \"456\").",
  outputSpec: "Return the product as a base-10 string.",
  constraints: [
    "0 <= num1.length, num2.length <= 200 (visualization input is up to 4 digits each)",
    "num1 and num2 contain digits only",
    "No unnecessary leading zeros (except \"0\" itself)",
  ],
  applicability: [
    "When you want to handle large integers as strings and build the result with digit-by-digit operations.",
    "When you can map long-multiplication positional alignment (i+j, i+j+1) to array indices.",
  ],
  counterexamples: [
    "If the language provides arbitrary-precision integers and constraints are small, direct multiplication is simpler.",
    "Handling negative numbers or decimals requires separate sign/decimal-point logic.",
  ],
  insight:
    "The product of num1[i] and num2[j] affects positions i+j (carry destination) and i+j+1 (ones side). Initialize an array of length m+n with zeros and add from the lower digits to handle carries naturally.",
  pitfalls: [
    "p2 = i+j+1 already contains an existing carry, so use sum = mul + res[p2], not just mul.",
    "If either input is \"0\", return \"0\" (to avoid leading zeros like \"000\").",
    "Strip leading zeros from the final result, but keep \"0\" if everything is zero.",
  ],
  tags: ["string", "math", "simulation"],
  presets: ["Basic", "Many carries", "Contains zero"],
  cases: ["Basic", "Small numbers", "Contains zero", "Carries"],
  complexityNote:
    "m,n are the lengths of the two strings. Each digit pair is multiplied once.",
  bruteForceName: "",
  bruteForce: "",
  steps: {
    "num1=\"123\", num2=\"45\"。どちらかが \"0\" なら \"0\" を返す。":
      "num1=\"123\", num2=\"45\". If either is \"0\", return \"0\".",
    "長さ 5 の結果配列 res を 0 で初期化する。":
      "Initialize a result array res of length 5 with zeros.",
    "num1[2]='3' × num2[1]='5' = 15。sum = 15 + res[4](0) = 15。":
      "num1[2]='3' × num2[1]='5' = 15. sum = 15 + res[4](0) = 15.",
    "num1[2]='3' × num2[0]='4' = 12。sum = 12 + res[3](1) = 13。":
      "num1[2]='3' × num2[0]='4' = 12. sum = 12 + res[3](1) = 13.",
    "num1[1]='2' × num2[1]='5' = 10。sum = 10 + res[3](3) = 13。":
      "num1[1]='2' × num2[1]='5' = 10. sum = 10 + res[3](3) = 13.",
    "num1[0]='1' × num2[1]='5' = 5。sum = 5 + res[2](0) = 5。":
      "num1[0]='1' × num2[1]='5' = 5. sum = 5 + res[2](0) = 5.",
    "num1[0]='1' × num2[0]='4' = 4。sum = 4 + res[1](1) = 5。":
      "num1[0]='1' × num2[0]='4' = 4. sum = 4 + res[1](1) = 5.",
    "全ての桁ペアの掛け算と繰り上がり反映が終わった。":
      "All digit-pair multiplications and carry propagations are done.",
    "先頭の 0 を飛ばして文字列にする。結果は \"5535\"。":
      "Skip leading zeros and build the string. The result is \"5535\".",
    "num1=\"99\", num2=\"99\"。どちらかが \"0\" なら \"0\" を返す。":
      "num1=\"99\", num2=\"99\". If either is \"0\", return \"0\".",
    "長さ 4 の結果配列 res を 0 で初期化する。":
      "Initialize a result array res of length 4 with zeros.",
    "num1[1]='9' × num2[1]='9' = 81。sum = 81 + res[3](0) = 81。":
      "num1[1]='9' × num2[1]='9' = 81. sum = 81 + res[3](0) = 81.",
    "num1[1]='9' × num2[0]='9' = 81。sum = 81 + res[2](8) = 89。":
      "num1[1]='9' × num2[0]='9' = 81. sum = 81 + res[2](8) = 89.",
    "num1[0]='9' × num2[1]='9' = 81。sum = 81 + res[2](9) = 90。":
      "num1[0]='9' × num2[1]='9' = 81. sum = 81 + res[2](9) = 90.",
    "num1[0]='9' × num2[0]='9' = 81。sum = 81 + res[1](17) = 98。":
      "num1[0]='9' × num2[0]='9' = 81. sum = 81 + res[1](17) = 98.",
    "先頭の 0 を飛ばして文字列にする。結果は \"9801\"。":
      "Skip leading zeros and build the string. The result is \"9801\".",
    "num1=\"9133\", num2=\"0\"。どちらかが \"0\" なら \"0\" を返す。":
      "num1=\"9133\", num2=\"0\". If either is \"0\", return \"0\".",
    "0 が含まれるので積は \"0\"。":
      "Since a zero is included, the product is \"0\".",
    "num1=\"123\", num2=\"456\"。どちらかが \"0\" なら \"0\" を返す。":
      "num1=\"123\", num2=\"456\". If either is \"0\", return \"0\".",
    "長さ 6 の結果配列 res を 0 で初期化する。":
      "Initialize a result array res of length 6 with zeros.",
    "num1[2]='3' × num2[2]='6' = 18。sum = 18 + res[5](0) = 18。":
      "num1[2]='3' × num2[2]='6' = 18. sum = 18 + res[5](0) = 18.",
    "num1[2]='3' × num2[1]='5' = 15。sum = 15 + res[4](1) = 16。":
      "num1[2]='3' × num2[1]='5' = 15. sum = 15 + res[4](1) = 16.",
    "num1[1]='2' × num2[2]='6' = 12。sum = 12 + res[4](6) = 18。":
      "num1[1]='2' × num2[2]='6' = 12. sum = 12 + res[4](6) = 18.",
    "num1[0]='1' × num2[2]='6' = 6。sum = 6 + res[3](4) = 10。":
      "num1[0]='1' × num2[2]='6' = 6. sum = 6 + res[3](4) = 10.",
    "先頭の 0 を飛ばして文字列にする。結果は \"56088\"。":
      "Skip leading zeros and build the string. The result is \"56088\".",
    "num1=\"2\", num2=\"3\"。どちらかが \"0\" なら \"0\" を返す。":
      "num1=\"2\", num2=\"3\". If either is \"0\", return \"0\".",
    "長さ 2 の結果配列 res を 0 で初期化する。":
      "Initialize a result array res of length 2 with zeros.",
    "num1[0]='2' × num2[0]='3' = 6。sum = 6 + res[1](0) = 6。":
      "num1[0]='2' × num2[0]='3' = 6. sum = 6 + res[1](0) = 6.",
    "先頭の 0 を飛ばして文字列にする。結果は \"6\"。":
      "Skip leading zeros and build the string. The result is \"6\".",
  },
  details: {
    "res[4] = 5, res[3] = 0 + 1 = 1": "res[4] = 5, res[3] = 0 + 1 = 1",
    "res[3] = 3, res[2] = 0 + 1 = 1": "res[3] = 3, res[2] = 0 + 1 = 1",
    "res[3] = 3, res[2] = 1 + 1 = 2": "res[3] = 3, res[2] = 1 + 1 = 2",
    "res[2] = 5, res[1] = 1 + 0 = 1": "res[2] = 5, res[1] = 1 + 0 = 1",
    "res[1] = 5, res[0] = 0 + 0 = 0": "res[1] = 5, res[0] = 0 + 0 = 0",
    "res[3] = 1, res[2] = 0 + 8 = 8": "res[3] = 1, res[2] = 0 + 8 = 8",
    "res[2] = 9, res[1] = 0 + 8 = 8": "res[2] = 9, res[1] = 0 + 8 = 8",
    "res[2] = 0, res[1] = 8 + 9 = 17": "res[2] = 0, res[1] = 8 + 9 = 17",
    "res[1] = 8, res[0] = 0 + 9 = 9": "res[1] = 8, res[0] = 0 + 9 = 9",
    "res[5] = 8, res[4] = 0 + 1 = 1": "res[5] = 8, res[4] = 0 + 1 = 1",
    "res[4] = 6, res[3] = 0 + 1 = 1": "res[4] = 6, res[3] = 0 + 1 = 1",
    "res[4] = 8, res[3] = 3 + 1 = 4": "res[4] = 8, res[3] = 3 + 1 = 4",
    "res[3] = 0, res[2] = 0 + 1 = 1": "res[3] = 0, res[2] = 0 + 1 = 1",
    "res[1] = 6, res[0] = 0 + 0 = 0": "res[1] = 6, res[0] = 0 + 0 = 0",
  },
};


