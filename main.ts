// Reverse the lines of a file, byte for byte.
//
// The whole input stays a Buffer from read to write: it is never decoded
// as text, so a BOM, NUL, CR, combining mark, astral character or any
// other byte sequence survives exactly. Only LF (0x0A) ends a line.
//
// One native indexOf scan records where each line starts (a final LF
// ends the last line and starts no extra empty one). The answer is
// then copied line by line, last first, into one preallocated Buffer
// of exactly the right size: input length, plus one LF when the input
// does not end in LF. That is linear time, one output allocation, and
// one synchronous write, however many lines the file holds.
const fs = require("node:fs");
const path = require("node:path");

const LF = 0x0a;

function reverseLines(data) {
  const len = data.length;
  if (len === 0) return Buffer.alloc(0);

  const starts = [0];
  let pos = 0;
  let nl;
  while ((nl = data.indexOf(LF, pos)) !== -1) {
    if (nl + 1 < len) starts.push(nl + 1);
    pos = nl + 1;
  }

  const endsWithLf = data[len - 1] === LF;
  const out = Buffer.allocUnsafe(len + (endsWithLf ? 0 : 1));
  let o = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start = starts[k];
    const end =
      k + 1 < starts.length ? starts[k + 1] - 1 : endsWithLf ? len - 1 : len;
    if (end > start) {
      data.copy(out, o, start, end);
      o += end - start;
    }
    out[o++] = LF;
  }
  return out;
}

const arg = process.argv[2];
if (arg) {
  // Brief mode: input path as first argument, answer to stdout.
  process.stdout.write(reverseLines(fs.readFileSync(arg)));
} else {
  // Grader mode: the only /input/<id>.in becomes /output/<id>.out.
  // MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the directories
  // when the harness sets them (local grading does).
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = fs
    .readdirSync(inDir)
    .filter((n) => n.endsWith(".in"))
    .sort();
  const name = names[0];
  const id = name.slice(0, -3);
  const answer = reverseLines(fs.readFileSync(path.join(inDir, name)));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, id + ".out"), answer);
}
