# Canonical alignment

Canonical: T000129-autobiographical-memory-task, stable five native gates and reviewed two-round task plot before port.

| Aspect | Parity |
|---|---|
| Materials |Byte-identical config, two neutral practices, ten original Chinese cue translations |
| Sequence |Ready -> retrieval -> conditional entry -> acknowledgement; practice self-check |
| Conditions |Same fixed alternating cue order; web BlockUnit callback used because runtime has no sequential option |
| Timing |Same60s retrieval, separate60s writing,0.6s acknowledgement; no preview shortening |
| Response |Space readiness; F2 submit; F8 skip removes text before serialized raw/reduced outputs; Return edits |
| RT |Readiness and typing submission measured separately; no verbal-onset or specific-memory latency claim |
| Coding |All content scores null until independent human coding; same scripts/coding.py accepts native/web CSV/JSON |
| Privacy |Numeric pseudonym, no identifying details, local user-clicked exports, no upload endpoint |
| Reduced data |One row per logical practice/formal item; practice explicitly excluded by offline coding |
| Framework |Shared runner owns fullscreen/quit/export; H source-only, no per-task app shell |

Intentional differences: browser timing/platform, no hardware triggers, optional shared fullscreen shell and user-clicked downloads. Native writes localCSV. Native RT and browser performance clocks are software measures, no hardware calibration. Browser font fallback may vary; screenshot review is required. No OS IME claim.

Workflow notify-psyflow-web.yml dispatches html-task-updated to TaskBeacon/psyflow-web. TASKBEACON_ORG_DISPATCH_TOKEN requires target repo Contents: Read and write for fine-grained PAT; Actions permission alone is insufficient and org approval may be needed. Repository publication, dispatch and live deployment are reported separately.

Multiline dependency: shared TextBoxStimSpec.multiline (default false) is enabled only for this editor with StimBank.rebuild. The canonical task setting entry_multiline=true documents native TextBox2 behavior; config files remain identical. Final runtime commit and actual post-fix downloads are recorded in validation receipts. Initial baseline single-line limitation is retained in the audit, not passed off as parity.
