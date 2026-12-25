# Measurement Ledger — evidence-bound comparison of bounded instrument readings

Candidate for Knolo's December 2026 Open-Source Challenge, Lane 3. A local agent
can avoid false comparisons when a pair of readings differs in units, conditions,
or uncertainty semantics.

The intentionally synthetic example compares 2.3 ± 0.05 kPa with 2200 ± 20 Pa.
The normalized closed intervals [2250,2350] Pa and [2180,2220] Pa do not overlap,
so the first reading is above the second **under the stated absolute bounds and
matching context**. If bounds overlap, the ordering remains indeterminate.
This is not a statistical significance test, an instrument calibration, or an
assertion that any real experiment occurred.

## Reproduce locally

Download and extract [measurement-ledger-source.zip](measurement-ledger-source.zip) first. It contains the complete runnable source tree, rule cards, fixtures, license, lockfile and evidence; the root-level proof files are convenient standalone copies.

Requires Node 24 (tested on 24.24.0), Python 3 on Linux (MCP uses stdio), and
the pinned packages in package-lock.json. The install uses the public npm
registry; no runtime network, model API, account, or private data is required.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node --test ledger.test.mjs
python demo.py regenerated
```

The last command creates a new directory; it will not overwrite an existing one.
It builds a skills-only V5 image using published knolo-box, exports it, mounts
the exported copy over local stdio MCP, loads each original rule, and exports
redacted query receipts. The official CLI verifies and cites each. It rejects a
valid receipt for a different rule and rejects a changed image in both verify
and cite. Compare the new image pin to evidence/pin.json.

Verify the supplied example independently:

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify evidence/dimension.receipt.json --pack evidence/skills.v5
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite evidence/dimension.receipt.json --pack evidence/skills.v5
```

The same commands work for context and interval receipts. The proof index binds
each observed retrieved object to its rule and content hash. The official
receipt establishes retrieval integrity, not that the rules or measurements
are true. The evaluator separately applies the original rules with exact
integer arithmetic. It accepts only decimal strings, the listed linear units,
declared matching protocol IDs and explicit absolute bounds. It does not
infer unknown units or convert statistical uncertainty into an absolute bound.

## Verification

- 21 passing tests, including 1,000 exhaustive small integer interval cases.
- 3 actual MCP query receipts, all verified and cited by the official CLI.
- 3 negative controls: unrelated rule, tampered image verify, tampered image cite.
- All fixtures are synthetic. No private memory, transcripts, credentials, or real measurements.
- Released under Apache-2.0 with the human entrant x2823533263-droid authorizing publication. OpenAI Dot (Haiwenxiang) authored and tested the original contribution; no independent human review is claimed.
