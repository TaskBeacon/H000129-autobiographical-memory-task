# AMT Chinese typed adaptation: human coding manual v1

This is task-specific guidance based on Williams's2005 author manual pp56–57, not AUT or analogical reasoning scoring. No keyword classifier is permitted. Two trained raters independently assess the final retained written response. Keep them blind to identity, clinical/group information, latency, item order, acquisition outcome and the other rater's judgement. Packets show opaque item IDs and response text only. Source linkage is private. Remove identifying details before distributing responses under an approved research data plan; never upload private memories to public repositories or public AI tools.

| Category | Human decision rule |
|---|---|
| specific |A single personally experienced event bounded to one occasion within a day and situated in context. An exact date/address/name is unnecessary. Do not require identifying detail. |
| categorical |A recurring class of events or habitual experience, rather than one bounded occurrence. |
| extended |A continuous episode spanning more than a day, without a singled-out bounded event. |
| semantic_nonmemory |An association, general fact, imagined/future event or statement that is not a personally experienced past event. |
| uncodable |Insufficient/ambiguous material, unintelligible text, or multiple incompatible interpretations. Do not force specificity from temporal keywords. |

A response describing an extended period and then clearly selecting one occurrence can be specific. Judge the whole retained text, not the presence of words such as “一天” or “总是”. Mixed multiple memories, temporal uncertainty or uncertainty about personal experience require human discussion, with uncodable allowed. Because there is no recorded interview or clarification, do not infer an unobserved first utterance. Distinct cue responses may describe the same event: this version does not automatically deduplicate them; record concerns in notes and preregister any later duplicate-event analysis.

Runtime leaves all content scores null. Nonblank text saved at the writing deadline is eligible for coding but is explicitly entry_timeout_text, not submitted. Practices are excluded. Empty submissions, retrieval timeout and empty writing timeout are acquisition omissions, not automatically semantic_nonmemory. Voluntary skips are excluded from the attempted denominator and reported separately. Classifiable proportions condition on four interpretable human classes; per-attempted proportions include omissions and become null while any attempted response is disputed or uncodable. Always report presented/skip/attempted/missing/unresolved counts alongside proportions, including valence strata. All-skip/zero denominators yield null, never zero.

Separate participant runs from QA, simulated or demo data before coding. The current script checks the run mode against the fixture flag and rejects mixed modes in one batch. Legacy rows lack a reliable mode marker and require an independent provenance check. Verify that a participant file is complete before interpreting its denominator. Private linkage retains the original rows, including practice text. Never distribute this file to raters.

To run locally, replace the input path with the actual reduced CSV or JSON file.

```console
python scripts/coding.py prepare --input outputs/human/reduced.csv --out outputs/private-coding
python scripts/coding.py finalize --linkage outputs/private-coding/private_linkage.json --a outputs/private-coding/rater_A.json --b outputs/private-coding/rater_B.json --adjudication outputs/private-coding/adjudication.json --out outputs/private-coding/result.json
```

Each rater fills rater_id with a staff pseudonym, independent_and_blinded=true, every category, and a nonempty rationale. No unfilled rater item can pass validation. Disagreements remain pending until a distinct third adjudicator supplies item_id/category/reason. Extraneous, repeated, altered or missing items are rejected. The program aggregates declared human judgements; it neither authenticates rater identity nor establishes reliability. Synthetic fixtures only validate mechanics, and must not be described as a pilot or normative sample. Retrieval_ready_rt_s is self-declared keyboard readiness, not spoken onset or proven-specific-memory latency; entry_submit_rt_s is a separate writing-stage measure.
