/**
 * Serialize a JSON-LD object for embedding inside a <script> tag.
 *
 * Plain JSON.stringify does not escape `<`, `>` or `&`, so user-controlled
 * fields (e.g. a quote containing `</script><script>…`) could break out of the
 * script element and execute. Escaping these to unicode escapes keeps the JSON
 * valid while making `</script>` breakout and U+2028/U+2029 issues impossible.
 */
export function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(new RegExp('\\u2028', 'g'), '\\u2028')
    .replace(new RegExp('\\u2029', 'g'), '\\u2029')
}
