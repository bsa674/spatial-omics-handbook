// The 16-bit, Hamming-weight-4, minimum-distance-4 code used for teaching MERFISH.
// Construction: the weight-4 words of the extended Hamming [16,11,4] code (140 of them).
export const N = 16;
export const popcount = (v) => { let c = 0; while (v) { v &= v - 1; c++; } return c; };

export function mhd4Codebook() {
  const words = [];
  for (let v = 0; v < 1 << N; v++) {
    if (popcount(v) !== 4) continue;
    let syndrome = 0; // XOR of the positions (0..15) that hold a 1
    for (let i = 0; i < N; i++) if (v & (1 << i)) syndrome ^= i;
    if (syndrome === 0) words.push(v);
  }
  return words;
}

export const bitString = (v) => Array.from({ length: N }, (_, i) => (v >> i) & 1).join("");

// Nearest codeword(s) to a measured word.
export function decode(word, book) {
  let best = 99, hits = [];
  book.forEach((c, i) => {
    const d = popcount(c ^ word);
    if (d < best) { best = d; hits = [i]; } else if (d === best) hits.push(i);
  });
  if (best === 0) return { kind: "exact", index: hits[0], distance: 0, hits };
  if (best === 1 && hits.length === 1) return { kind: "corrected", index: hits[0], distance: 1, hits };
  return { kind: "rejected", index: -1, distance: best, hits };
}

// Exact outcome probabilities for one transmitted word under independent bit errors.
// p10: a true 1 read as 0. p01: a true 0 read as 1. Enumerates all 65,536 readouts.
export function outcomes(p10, p01, book) {
  const sent = book[0]; // every word in this code has the same neighbourhood structure
  const isWord = new Set(book);
  const near = new Map(); // readout at distance 1 from a codeword -> that codeword
  for (const c of book) for (let i = 0; i < N; i++) near.set(c ^ (1 << i), c);
  const t = { exact: 0, corrected: 0, rejected: 0, wrong: 0 };
  for (let r = 0; r < 1 << N; r++) {
    const lost = popcount(sent & ~r), gained = popcount(r & ~sent & 0xffff);
    const p = p10 ** lost * (1 - p10) ** (4 - lost) * p01 ** gained * (1 - p01) ** (12 - gained);
    if (r === sent) t.exact += p;
    else if (isWord.has(r)) t.wrong += p;
    else if (near.has(r)) t[near.get(r) === sent ? "corrected" : "wrong"] += p;
    else t.rejected += p;
  }
  return t;
}
