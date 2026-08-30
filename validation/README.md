# Reproduce scoped validation

Clone the matching T000129 and H000129 repositories as siblings. Clone the shared
runtime into a sibling directory named `psyflow-web-task129` and check out
`6a03630aa2bb11e532caa87cba06dc147fb21bde` (or a newer compatible commit). Install
its dependencies with `npm ci`. The canonical T repository supplies the actual
native semantic fixture; it is not replaced with a hand-authored web expectation.

From `psyflow-web-task129`, run:

```console
node node_modules/typescript/bin/tsc -p ../H000129-autobiographical-memory-task/validation/tsconfig.json --noEmit
node node_modules/vitest/vitest.mjs run --config ../H000129-autobiographical-memory-task/validation/vitest.config.mjs
npm run build
```

These archived configs use relative sibling paths, include this task's source and
tests plus the changed shared stage test in TypeScript, and run eight relevant
test files. The external `tmp/at129-vitest-cache` avoids writing dependencies or
caches into H. The runner's manifest generator may discover other sibling tasks;
unrelated workspace failures are classified in `validation_notes.md`, not hidden.

`archived-tsc.log` and `archived-vitest.log` record actual runs of these files.
Original browser downloads and their SHA256 receipts remain byte-preserved by
`.gitattributes`; all narratives are synthetic software-validation content.
