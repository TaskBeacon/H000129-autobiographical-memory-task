# Task Logic Audit

Written from sources before task implementation, 2026-08-31. This is a Chinese typed AMT adaptation, not an exact1986 replication or clinical instrument.

## 1. Paradigm Intent

Elicit a single personally experienced event from an emotional cue; study memory specificity. Provided primary historical reference: Williams & Broadbent1986, DOI10.1037//0021-843x.95.2.144. Oxford record read first; original full methods unavailable. Author Williams2005 manual reproduced in Broxon2018 AppendixC pp55–57 directly describes original10 cues and60s limit.2009 primary study DOI10.1080/09658210903387513 confirms order and distinguishes verbal onset latency. Chinese cue words below are new translations, not validated Chinese norms.

## 2. Block/Trial Workflow

Privacy warning and instructions, two neutral practice items, ten formal items, local-save completion. Built-in BlockUnit.generate_conditions(order='sequential') schedules scalar cue IDs once in configured order; no custom scheduler/RNG/controller. Practice and formal block subsets are config-defined; weights null. Seed129031 for reproducibility though sequence fixed.

Per item: ready (space, untimed) -> retrieval (cue + request for one event,60s maximum; space indicates memory ready; F8 voluntarily skips) -> entry only after space (same cue + blank text editor,60s maximum; F2 submits, Return edits/newline, F8 discards text) -> acknowledgement (0.6s). Retrieval timeout bypasses entry. Practice additionally shows a generic specificity reminder, no automated content judgement. No mandatory sensitive disclosure or penalty. No dynamic specificity prompts: final independently written response is coded, not claimed first spoken response.

## 3. Condition Semantics

practice_car 汽车 and practice_tree 树 are neutral practice translations. Formal fixed sequence: happy 快乐 (positive), sorry 遗憾 (negative), safe 安全 (positive), angry 生气 (negative), interested 感兴趣 (positive), clumsy 笨拙 (negative), successful 成功 (positive), hurt 受伤害 (negative; emotional hurt), surprised 惊喜 (positive; positive translation deliberately narrows ambiguity), lonely 孤独 (negative). Valence is the intended cue class, not inferred memory valence. Config cue map owns all wording. No images or audio are needed; Chinese SimHei text.

## 4. Response and Scoring Rules

Keys configured: space readiness, F2 submit, F8 privacy skip, Return only edits in entry. All phases use public StimUnit APIs. Read response/rt through get_state. retrieval_ready_rt_s is cue-to-self-declared-readiness keyboard RT; it is not spoken latency, verified retrieval, or latency to a coded specific memory. entry_submit_rt_s is editor-onset-to-F2 RT and excludes retrieval. No first-keystroke metric. Missing RT remains null; no60s imputation. Submitted/entry-timeout nonblank text both retained with distinct status. Empty submission, entry timeout empty, retrieval timeout, voluntary skip remain distinct.

Specific/categorical/extended/semantic_nonmemory/uncodable are human categories only. Runtime memory_type and specificity scores null; coding_status pending for nonempty non-skipped text. Blinded two-rater CSV workflow validates completeness and adjudicates disagreement before aggregation. Practice excluded. Skip counts reported separately and excluded from attempted denominator; omissions remain in attempted denominator. Pending/disputed/uncodable never treated as nonspecific. No diagnosis or norm. Skip deletes text before any unit serialization; no per-keystroke recording. Pseudonymous numeric ID only, no name/email/clinical questionnaire. Local outputs are sensitive and ignored by Git. Browser export user-initiated, no automatic upload.

## 5. Stimulus Layout Plan

1280x800 white window in pixel units. Instruction body at(0,0),26px,1080wrap, explicit Chinese line breaks. Retrieval cue at(0,180),44px; hint(0,30),28px; privacy footer(0,-220),22px. Entry cue at(0,270),40px; hint(0,205),24px; blank editor center(0,-10),1050x280,26px; footer(0,-220),22px. No overlapping options. Native/browser screenshots must confirm text and editor separation; TextBox2 rebuilt blank per item using Unicode-fix PsyFlow43e52fb.

## 6. Trigger Plan

Mock behavioral triggers: experiment_start1; retrieval_onset20, ready_response21, retrieval_skip22, retrieval_timeout23; entry_onset30, entry_submit31, entry_skip32, entry_timeout33; acknowledgement40; experiment_end99. Timeout markers only mean no registered valid response, not unconditional offsets. No hardware calibration claim.

## 7. Architecture Decisions (Auditability)

main handles standard runtime, two explicit blocks and local persistence. run_trial thin phase orchestration, no manual drawing/timing loop. utils holds pure acquisition status derivation, not content scoring. Offline coding script is outside runtime; no network API. Framework owns identities, stimulus events, response clocks and serialization. No task-local controller, adapters or compatibility branches. Native high-resolution StimUnit rt is used; integer global timestamps are not subtracted.

## 8. Inference Log

Adapted: Chinese translations including emotional受伤害/positive惊喜; visual-only keyboard readiness followed by separate typing60s; no voice recording, interview prompts, age-of-memory or affect ratings. Two practice cues and generic self-check reminder replace experimenter-certified practice: comprehension not established. Inferred: display geometry, font sizes,0.6s acknowledgement, ready breaks, F2/F8 keys, numeric pseudonym, export behavior.60s retrieval and fixed10-cue alternating order source-supported. QA/sim shorter test-only timings/counts declared; browser human protocol keeps full timing. This implementation has no psychometric pilot, clinical validity or OS IME certification.
