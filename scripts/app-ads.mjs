/** What is wrong with the bytes of an app-ads.txt file. Empty when AdMob can read it. */
export function sellerProblems(bytes) {
  const out = [];
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf)
    out.push("starts with a byte order mark");
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return [...out, "is not UTF-8"];
  }
  if (!text.endsWith("\n")) out.push("has no newline at the end");
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*/, "").trim())
    .filter(Boolean);
  if (lines.length === 0) out.push("names no seller");
  const seen = new Set();
  for (const line of lines) {
    const fields = line.split(",").map((f) => f.trim());
    if (
      fields.length < 3 ||
      fields.length > 4 ||
      !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(fields[0]) ||
      !fields[1] ||
      !/^(DIRECT|RESELLER)$/.test(fields[2])
    )
      out.push(`cannot read "${line}"`);
    if (fields[0] === "google.com" && !/^pub-\d{16}$/.test(fields[1] ?? ""))
      out.push("the Google publisher ID is not pub- and 16 digits");
    const key = fields.join(",").toLowerCase();
    if (seen.has(key)) out.push(`repeats "${line}"`);
    seen.add(key);
  }
  return out;
}
