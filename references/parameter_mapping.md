# Parameter Mapping
## Mapping Table
| Parameter ID | Config Path | Implemented Value | Source Paper ID | Evidence (quote/figure/table) | Decision Type | Notes |
|---|---|---|---|---|---|---|
| formal cues | task.formal_conditions |10 fixed, alternating positive/negative | W2005 | author manual p55 | direct | No randomization |
| retrieval | timing.retrieval_duration |60s maximum | W2005 | p55 | direct | readiness key adaptation |
| entry | timing.entry_duration |60s maximum | J2009 | oral procedure distinguishes response onset | adapted | added separate writing interval, no verbal equivalence |
| practices | task.practice_conditions |car, tree translated | W2005 | pp55-56 neutral practices | adapted | two generic self-checks; no experimenter certification |
| response | task.submit_key/skip_key |F2/F8 | WB1986 | privacy/mode adaptation | inferred | F8 deletes buffer; no penalty |
| translations | task.cue_words | original Chinese translations | W2005 | original English cue set p55 | adapted | no Chinese norms |
| multiline entry | task.entry_multiline | true; Return inserts line breaks, F2 submits | WB1986 | typed-mode interface adaptation | inferred | native TextBox2 and opt-in web textarea; no change to retrieval rules |
| display | window/stimuli |1280x800, SimHei, explicit line breaks | WB1986 | visual adaptation | inferred | software screenshot QA only |
| coding | scripts/coding.py |5 human categories plus pending/missing/skip | W2005 | pp56-57 classification | adapted | final text, no clarifying interview |
| RT | src/utils.py |self-declared readiness, typing submit separate | J2009 | first verbal response timing | adapted | not spoken retrieval latency |
| acknowledgement | timing.saved_duration |0.6s | WB1986 | interface-only | inferred | no correctness feedback |

Source access: Oxford1986 full text unavailable; primary author manual and later empirical report provide methods. This is not an exact replication. No evidence for diagnostic norms or psychometric validity is claimed.
