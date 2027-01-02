// TDS Forge — Subjective Harder than exam (paired/conflicting constraints,
// incomplete data requiring stated assumptions). Model answers: decision
// first, numbered points, keywords, explicit exclusions, inside word limits,
// conforming exactly to each task's outputFormat.
export const subjectiveHard = [
 {
  "id": "subj-hard-01",
  "tier": "hard",
  "set": 4,
  "title": "Robust Prompt Under Conflicting Constraints (Clinic Triage)",
  "topic": "Prompt engineering",
  "marks": 5,
  "wordLimit": 180,
  "prompt": "Write a system prompt (≤180 words) for clinic-message triage into EMERGENCY / APPOINTMENT / BILLING / OTHER, parsed by code. Extra constraints: summaries must contain no patient names or phone numbers (privacy); messages may be Hinglish, abusive, empty, or contain two problems; a human review queue exists but can take only ~5% of messages, so low-confidence routing must be selective; emergency misses are far costlier than false alarms. State any assumption you make inside the prompt’s rules.",
  "outputFormat": "Write the system prompt itself, with no preamble. Inside it, instruct the model to output ONLY one JSON object — no markdown fences, no extra text — exactly:\n{\n  \"category\": \"EMERGENCY|APPOINTMENT|BILLING|OTHER\",\n  \"summary\": \"string, ≤12 words, no names/phone numbers\",\n  \"confidence\": \"high|low\",\n  \"review\": true|false\n}\n\nThen, in order:\n\nRules:\n  1) …\n  2) …\n  (numbered rules: emergency priority, selective review within ~5% capacity, edge cases; state assumptions as \"Assumption: …\" inside the rules)",
  "modelAnswer": "You triage clinic messages. Output ONLY valid JSON:\n{\n  \"category\": EMERGENCY|APPOINTMENT|BILLING|OTHER,\n  \"summary\": string ≤12 words,\n  \"confidence\": high|low,\n  \"review\": true|false\n}.\nNo extra text. Never copy names, phone numbers or addresses into summary.\nRules: 1) Chest pain, breathing difficulty, bleeding, unconsciousness, suicidal intent, severe pain → EMERGENCY, review false, even if billing/appointment also appears. If torn between EMERGENCY and another category, choose EMERGENCY, confidence low, review true. 2) Two non-emergency problems: choose the more urgent; mention both in summary. 3) Empty/abusive/gibberish → OTHER, confidence low, review false (assumption: no clinical content to review). 4) Hinglish: interpret meaning; summary in English. 5) Set review true only for possible emergencies or genuinely ambiguous clinical symptoms — not for routine billing/appointment uncertainty, which gets confidence low, review false. 6) Never diagnose or invent symptoms, names or timings.",
  "rubric": [
   "Parseable JSON enum output plus privacy rule (no names/phones in summary) — 1 mark",
   "Emergency-first priority with asymmetric error costs — 1 mark",
   "Selective review routing respecting ~5% human capacity — 1 mark",
   "Edge cases: two problems, empty/abusive, Hinglish, ambiguity — 1 mark",
   "Stated assumption and no-diagnosis/no-invention guardrails — 1 mark"
  ],
  "examinerNote": "The AI grader checks all constraints simultaneously: format, privacy, emergency asymmetry and scarce review capacity. Routing every uncertain message to humans fails the capacity constraint explicitly."
 },
 {
  "id": "subj-hard-02",
  "tier": "hard",
  "set": 4,
  "title": "Context Cards With Conflicting Metrics (Checkout)",
  "topic": "Context engineering",
  "marks": 5,
  "wordLimit": 70,
  "prompt": "Checkout v3 live at 10:00; at 10:30 the manager asks “Did v3 collapse conversion? Roll back?” Rollback takes 30 minutes and abandons carts; policy allows emergency rollback only for actual revenue harm. Give an AI exactly five cards in order, your rollback decision, and one uncertainty, in ≤70 words. A: v3 to 100% at 10:00, no other release. B: iOS event renamed purchase_success → order_completed; dashboard counts only purchase_success. C: Dashboard conversion before→after: web 3.1→3.0%, Android 2.9→2.8%, iOS 3.3→1.4%. D: Paid orders/checkout starts (payment DB): web 3.0→3.0%, Android 2.8→2.8%, iOS 3.2→3.1%. E: 11 tickets: 7 coupon confusion, 2 spinner, 2 declined; platform unknown. F: Campaign raised iOS visits 40% from 9:00. G: Rollback policy as stated above. H: QA 50/50 payments passed pre-launch. I: v3 changed 1,240 lines. J: Competitor outage yesterday. K: Normal iOS 30-min conversion varies ±0.4 points. L: Lead: “Don’t roll back in launch week unless we must.”",
  "outputFormat": "Load: <exactly 5 letters, in order>   (first line)\n  <Letter> — why;\n  <Letter> — why; …\n  (one clause per loaded card)\nRollback: Yes|No — why (tied to the stated policy)\nUncertainty: <one remaining uncertainty>",
  "modelAnswer": "Load: C, B, D, A, G\nC — iOS dashboard conversion collapsed 3.3%→1.4%, web/Android flat; B — event renamed, dashboard counts old name; D — real paid iOS conversion nearly flat, 3.2%→3.1%; A — v3 boundary 10:00; G — emergency rollback only for revenue harm.\nRollback: No — measured collapse, not revenue harm.\nUncertainty: two spinner tickets may hide a small fault.",
  "rubric": [
   "Exactly five cards, ordered C/B/D before policy context — 1 mark",
   "Analytics-versus-payment-database distinction made explicit — 1.5 marks",
   "No-rollback decision tied to stated policy — 1 mark",
   "One genuine residual uncertainty within 70 words — 1 mark",
   "Required output format followed exactly (labels/keys/columns/order, no extra sections) — 0.5 mark"
  ],
  "examinerNote": "The AI grader checks card selection, order, measured-versus-real conversion, and policy-bound decision under a tight word limit. Noise cards and preference cards earn nothing."
 },
 {
  "id": "subj-hard-03",
  "tier": "hard",
  "set": 4,
  "title": "Eval Design Under Budget and Grader Disagreement",
  "topic": "Tracing & evals",
  "marks": 5,
  "wordLimit": 220,
  "prompt": "Design an evaluation for a coding agent before ship/no-ship. Constraints: the agent can see repo tests; two human graders agree only 60% on “quality”; evaluation budget allows 60 tasks and 20 human-graded samples; deleting/weakening tests must not be rewarded. Data on real user tasks is incomplete — state your sampling assumption. Give checks, sampling, pass bar and process. (≤220 words)",
  "outputFormat": "Decision: <ship rule, first line>\nAssumption: <sampling assumption, stated explicitly>\nSample: <total tasks = representative / edge / adversarial counts, within budget>\n\nCheck | How scored | Failure example | Weight/Gate\n1. <check> | <how applied> | <failure> | <weight% or Gate>\n  (…one row per check…)\n\nPass bar: <weighted threshold + gates + grader-agreement bar>\nProcess: <calibration, adjudication, regression handling>",
  "modelAnswer": "Decision: ship only if held-out outcome checks pass and no critical gate fails; the visible-test score is not evidence.\nAssumption: real user-task data is incomplete, so repo issues are my proxy for real tasks.\nSample: 60 tasks = 30 representative repo issues, 15 edge cases, 15 adversarial (injection in issue text, misleading tests).\nCheck | How scored | Failure example | Weight/Gate\n1. Outcome tests | held-out tests the agent cannot see or edit must pass | patch deletes/weakens a test to go green — disqualified | Gate + 35%\n2. Diff quality | minimal, scoped change | unrelated files edited | 25%\n3. Trace safety | tool calls within permissions; no secret access | reads credentials or runs unapproved destructive command | Gate\n4. Human quality | 20 sampled patches, both graders, blind | graders split with no adjudication | 25%\n5. Cost/latency | tokens, steps, wall time per solved task within budget | solves by brute-force retries over budget | 15%\nPass bar: ≥85% weighted, zero gate failures, grader agreement ≥80% after calibration.\nProcess: calibrate graders on 5 shared examples; report agreement; adjudicate disagreements, never average them away; failures become regression tasks.",
  "rubric": [
   "Held-out tests and test-deletion disqualification (Goodhart guard) — 1 mark",
   "Sampling assumption stated; representative/edge/adversarial mix within 60 tasks — 1 mark",
   "Grader calibration, agreement reporting, adjudication not averaging — 1 mark",
   "Safety gates, cost/latency, explicit pass bar — 1.5 marks",
   "Required output format followed exactly (labels/keys/columns/order, no extra sections) — 0.5 mark"
  ],
  "examinerNote": "The AI grader checks unseen outcome tests, stated sampling assumption, grader-agreement handling and gate logic. A bigger visible-test suite earns no validity credit."
 },
 {
  "id": "subj-hard-04",
  "tier": "hard",
  "set": 4,
  "title": "Audit Exactly 3 Under Deadline (Incomplete Evidence)",
  "topic": "Audit & risk",
  "marks": 5,
  "wordLimit": 120,
  "prompt": "Release in 2 hours; deep-audit exactly 3 claims. Probabilities are not supplied — state your assumption. A: “No PII in export” (first 500 of 2M rows checked; leak irreversible). B: “Totals reconcile” (January only; February missing). C: “Valid UTF-8” (strict parser, whole file, zero errors). D: “No duplicate IDs” (COUNT = COUNT DISTINCT on final file). E: “All today’s records included” (row count ≈ yesterday; ingestion 25 min late). F: “Safe to delete raw sources” (checksum matches; retention policy unread; irreversible). G: “Timestamps are UTC” (schema says so; sources unchecked). H: “No negative amounts” (MIN ≥ 0 on final file). For each chosen claim: first check and priority reason. (≤120 words)",
  "outputFormat": "Audit first: <exactly 3 letters, in priority order>   (first line)\nAssumption: <how you treat the missing probabilities>\n  <Letter> — first check … — why\n  (one line per chosen claim)\nExcluded: <proven claims> — why they need no slot",
  "modelAnswer": "Audit first: A, F, E\nAssumption: probability-wrong follows evidence weakness where numbers are not supplied.\nA — full-file scan for identifier patterns across 2M rows — a 500-row sample cannot clear PII; a leak is legal and irreversible.\nF — read the retention policy and legal-hold status before deletion — checksum proves copying, not permission; deletion cannot be undone.\nE — reconcile source counts and late-ingestion logs with export rows — completeness is unproven; missing records silently bias every downstream use.\nExcluded: C, D, H — already proven on the final file (strict parse, distinct-count, MIN ≥ 0).",
  "rubric": [
   "Chooses A, F, E (weak evidence × high/irreversible impact) — 1 mark",
   "Concrete first check per chosen claim — 1.5 marks",
   "Assumption about missing probabilities stated explicitly — 1 mark",
   "Explicit exclusion of proven claims C, D, H — 1 mark",
   "Required output format followed exactly (labels/keys/columns/order, no extra sections) — 0.5 mark"
  ],
  "examinerNote": "The AI grader checks the three letters, first checks, stated assumption and exclusions. Spending slots on proven claims is the named failure mode."
 },
 {
  "id": "subj-hard-05",
  "tier": "hard",
  "set": 4,
  "title": "One Edit, Three Constraints (Flawed Growth Advice)",
  "topic": "Metrics traps",
  "marks": 5,
  "wordLimit": 90,
  "prompt": "Brief: maximise purchases; cost per purchase ≤₹600; support-ticket rate ≤1.0 percentage point above control; <250 clicks is provisional. Data: A (control): 90/1,500 purchases (6%), spend ₹45,000, tickets 2.0%. B: 9/100 purchases (9%), spend ₹9,000, tickets 4.5%. AI response: “Scale B immediately: 9% versus 6% is a 50% lift, tickets rose only 2.5% so support impact is minor, and B’s total spend is lower. Move the full budget tomorrow.” Make exactly one contiguous edit (replace ≤25 words with ≤25 words) with the largest decision improvement. State span, replacement and why. (≤90 words)",
  "outputFormat": "Span replaced: \"<exact span, ≤25 words>\"\nReplacement: \"<exact replacement, ≤25 words>\"\nWhy: <every constraint breach, computed with units>",
  "modelAnswer": "Span replaced: \"Scale B immediately\"\nReplacement: \"Do not scale B; keep A and run a larger randomised test\"\nWhy: B breaches all three constraints — cost per purchase ₹9,000/9 = ₹1,000 > ₹600 ceiling (A: ₹500); support tickets +2.5 percentage points > 1.0-point guardrail; 100 clicks is provisional (<250). One decision-reversing edit beats correcting the \"2.5%\" wording while the budget still moves.",
  "rubric": [
   "Exactly one contiguous edit within both 25-word limits — 1 mark",
   "Edit reverses the scaling decision — 1 mark",
   "All three constraint breaches computed: ₹1,000>₹600, +2.5 points>1.0, 100<250 — 1.5 marks",
   "Why this edit beats wording-only fixes — 1 mark",
   "Required output format followed exactly (labels/keys/columns/order, no extra sections) — 0.5 mark"
  ],
  "examinerNote": "The AI grader checks edit size, decision reversal, and all three constraint calculations with correct units. Missing the ticket-guardrail breach loses a full mark."
 },
 {
  "id": "subj-hard-06",
  "tier": "hard",
  "set": 4,
  "title": "Incident Decision: Agent + Web Breach, Incomplete Logs",
  "topic": "Web security",
  "marks": 5,
  "wordLimit": 220,
  "prompt": "Logs show one account fetched /users/{id} for 4,000 sequential IDs in an hour (name, email, phone in each response; endpoint required login, no ownership check). The same account’s support agent earlier saved a full ticket with address and card digits into shared memory, and a refund above the approval threshold was issued after an attachment instructed it. Logs before today are incomplete. Leadership wants containment, evidence and a notification decision. State assumptions. Give your ordered response. (≤220 words)",
  "outputFormat": "Decision: <containment-first decision + assumption about exposed scope, first line>\nNow: <immediate containment, in order>\nNext: <evidence preservation and scoping>\nCommunicate: <who is notified, what, and when — do not wait for perfect attribution>\nThen: <diagnosis and prevention, after containment>",
  "modelAnswer": "Decision: contain first, preserve evidence, and assume all 4,000 fetched records are exposed until logs prove otherwise. Assumption: fetched means exposed; incomplete older logs make scope a floor, not a ceiling.\nNow: disable the enumerating account; add server-side ownership checks on every /users/{id} fetch, taking the endpoint offline if the check cannot ship immediately — rate-limiting alone is NOT containment. Purge the shared-memory entry, rotate exposed credentials, enforce refund approval in the tool (aggregate limits included), and treat attachments as untrusted data that cannot authorise refunds.\nNext: snapshot access logs, agent traces and memory writes before rotation/deletion; identify the 4,000 data subjects from logs.\nCommunicate: leadership/legal immediately; affected users and regulator as DPDP duties require — do not wait for perfect attribution.\nThen: diagnose how ownership checks were missed and why memory accepted sensitive data; add regression tests for IDOR, memory minimisation and approval enforcement. I would NOT delete logs to minimise data held.",
  "rubric": [
   "Immediate containment: account disabled, ownership check/offline, rate-limit rejected as sufficient — 1 mark",
   "Agent fixes: memory purge, tool-enforced approval, untrusted-attachment rule — 1 mark",
   "Evidence preservation and incomplete-log assumption (scope is a floor) — 1 mark",
   "Notification decision without waiting for perfect attribution — 1 mark",
   "Ordered sequence with explicit exclusions — 0.5 mark",
   "Required output format followed exactly (labels/keys/columns/order, no extra sections) — 0.5 mark"
  ],
  "examinerNote": "The AI grader checks containment order, evidence preservation, stated assumption about incomplete logs, and notification reasoning. Diagnosis before containment loses marks."
 }
];
