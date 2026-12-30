[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![make.fun rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/rank.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![make.fun reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/reward.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

# Reverse the lines of a file

Entry for the make.fun bounty
[First to pass: reverse the lines of a file](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c):
write the input file's lines in reverse order, byte for byte.

## Approach

The input is never decoded as text. `main.ts` (plain JavaScript, run by
Node 22) reads the whole file as a `Buffer` and works only with bytes,
so a byte-order mark, NUL, CR, combining marks, astral characters and
every other byte sequence survive exactly. Only LF (`0x0A`) ends a line.

One native `Buffer.indexOf` scan records where each line starts; a
final LF ends the last line and starts no extra empty one, while a
last line without an LF still counts. The answer is copied line by
line, last first, into a single preallocated `Buffer` of exactly the
right size (input length, plus one LF when the input does not end in
one) and written with one synchronous `writeFileSync`. Linear time,
one output allocation, no per-line writes: a 1,000,000-line file
reverses in well under a second locally.

Both calling conventions are supported:

- Brief mode: `node main.ts <input-path>` writes the answer to stdout.
- Grader mode: started with no argument, the program reads the only
  `/input/<id>.in` and writes `/output/<id>.out`, honouring
  `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` when the harness sets
  them. An empty input still produces an (empty) output file, and
  nothing is printed to stdout.

## Verification

Checked byte for byte against an independent reference on the edge
cases from the rules (empty file, lone LF, trailing empty lines,
missing final newline, CR before LF, BOM, NUL and control characters,
U+2028/U+2029/U+0085 inside lines, blank-only lines, a 2,000,000-byte
line), on random byte files, on all 16 public examples, and on
1,000,000-line inputs (about 64 MiB and about 10 MB) plus a file with
999,996 empty lines in a row.
