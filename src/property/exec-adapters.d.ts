declare module '*.mjs' {
  const adapters: Record<string, import('./types').ExecAdapter>;
  export default adapters;
}
