export function __convertSource() {
  return `
func __fold(name string) string {
\tbytes := []byte(name)
\tfor i := range bytes {
\t\tif bytes[i] >= 'A' && bytes[i] <= 'Z' {
\t\t\tbytes[i] += 32
\t\t}
\t}
\treturn string(bytes)
}

func __convert(v interface{}, t reflect.Type) reflect.Value {
\tif t.Kind() == reflect.Ptr {
\t\tif v == nil {
\t\t\treturn reflect.Zero(t)
\t\t}
\t\tm, ok := v.(map[string]interface{})
\t\tif !ok {
\t\t\tpanic("unsupported pointer value")
\t\t}
\t\telem := reflect.New(t.Elem())
\t\tfor key, item := range m {
\t\t\tfield := elem.Elem().FieldByNameFunc(func(name string) bool { return __fold(name) == __fold(key) })
\t\t\tif field.IsValid() && field.CanSet() {
\t\t\t\tfield.Set(__convert(item, field.Type()))
\t\t\t}
\t\t}
\t\treturn elem
\t}
\tif t.Kind() == reflect.Slice {
\t\tif text, ok := v.(string); ok && t.Elem().Kind() == reflect.Uint8 {
\t\t\treturn reflect.ValueOf([]byte(text))
\t\t}
\t\titems := v.([]interface{})
\t\tout := reflect.MakeSlice(t, len(items), len(items))
\t\tfor i, item := range items {
\t\t\tout.Index(i).Set(__convert(item, t.Elem()))
\t\t}
\t\treturn out
\t}
\tif t.Kind() == reflect.Array {
\t\titems := v.([]interface{})
\t\tout := reflect.New(t).Elem()
\t\tfor i, item := range items {
\t\t\tout.Index(i).Set(__convert(item, t.Elem()))
\t\t}
\t\treturn out
\t}
\tif t.Kind() == reflect.Interface {
\t\treturn reflect.ValueOf(v)
\t}
\tswitch t.Kind() {
\tcase reflect.Int:
\t\treturn reflect.ValueOf(int(v.(float64))).Convert(t)
\tcase reflect.String:
\t\treturn reflect.ValueOf(v.(string)).Convert(t)
\tcase reflect.Uint8:
\t\treturn reflect.ValueOf([]byte(v.(string))[0]).Convert(t)
\tcase reflect.Uint32, reflect.Int64, reflect.Uint, reflect.Uint64:
\t\treturn reflect.ValueOf(uint64(v.(float64))).Convert(t)
\tcase reflect.Bool:
\t\treturn reflect.ValueOf(v.(bool)).Convert(t)
\tcase reflect.Float64:
\t\treturn reflect.ValueOf(v.(float64))
\t}
\tpanic("unsupported kind: " + t.Kind().String())
}
`;
}


/** TreeNode / ListNode の型定義が無い教材に、LeetCode 互換の型を補う。 */
export function __preludeSource(source) {
  const prelude = [];
  if (/\bTreeNode\b/.test(source) && !/type\s+TreeNode\s+struct/.test(source)) {
    prelude.push('type TreeNode struct {\n\tVal   int\n\tLeft  *TreeNode\n\tRight *TreeNode\n}');
  }
  if (/\bListNode\b/.test(source) && !/type\s+ListNode\s+struct/.test(source)) {
    prelude.push('type ListNode struct {\n\tVal  int\n\tNext *ListNode\n}');
  }
  return prelude.length > 0 ? prelude.join('\n\n') + '\n\n' + source : source;
}
