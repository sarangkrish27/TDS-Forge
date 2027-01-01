// TDS Forge — additional MSQ (thin-coverage topics, Weeks 4–6 & 8 weighted).
// Option order/wording rebalanced with msq.js; answer keys unchanged.
export const msqExtra = [
 {
  "id": "msq-17",
  "kind": "msq",
  "topic": "WebMCP & tools",
  "week": "Week 5",
  "difficulty": "Medium",
  "scenario": "You expose website actions to a browser agent via WebMCP. Which practices genuinely reduce risk? (Select all valid.)",
  "options": [
   "Give tools broad parameters (run any SQL) for flexibility",
   "Expose only the tools the signed-in role is allowed to use",
   "Validate arguments and authorisation on the server for every tool call",
   "Write 'only use for good purposes' in each tool description",
   "Log tool calls with user, arguments and result for audit",
   "Confirm in the UI before irreversible actions (pay/delete)"
  ],
  "answer": [
   1,
   2,
   4,
   5
  ],
  "explanation": "Least-privilege tool surface, server-side validation, confirmation for irreversible actions, and audit logs are real controls. Description text is advice, and broad parameters maximise blast radius.",
  "optionNotes": [
   "Invalid: maximally powerful tools maximise damage from injection or error.",
   "Valid: tools a role cannot use should not be offered to its agent.",
   "Valid: the server, not the model, decides what is allowed.",
   "Invalid: a please-don't in a description binds nothing.",
   "Valid: audit trails make misuse detectable and debuggable.",
   "Valid: human confirmation gates irreversible, high-impact actions."
  ],
  "takeaway": "Exam habit: tool safety = narrow tools + server checks + confirmation gates + logs. Descriptions and flexibility are not controls."
 },
 {
  "id": "msq-18",
  "kind": "msq",
  "topic": "Chunking & RAG",
  "week": "Week 4",
  "difficulty": "Medium",
  "scenario": "A RAG assistant over lecture slides and PDFs gives fluent answers that are sometimes unsupported. Which changes genuinely improve trustworthiness? (Select all valid.)",
  "options": [
   "Keep source/date/version metadata on chunks; show in citations",
   "Stuff the entire corpus into the context window every time",
   "Chunk by slide/section with titles attached, keeping retrieved context",
   "Increase temperature so answers sound more confident and fluent",
   "Cite retrieved chunks; abstain when retrieval is weak",
   "Evaluate retrieval separately on test questions"
  ],
  "answer": [
   0,
   2,
   4,
   5
  ],
  "explanation": "Structure-aware chunking, grounded citations with abstention, separate retrieval evaluation, and provenance metadata all attack the actual failure. Temperature and context-stuffing do not.",
  "optionNotes": [
   "Valid: provenance lets users judge freshness and authority.",
   "Invalid: cost, latency and lost-in-the-middle effects; retrieval exists for a reason.",
   "Valid: context-preserving chunks retrieve and cite better.",
   "Invalid: confidence of tone is not correctness; higher temperature adds randomness.",
   "Valid: grounding plus honest abstention is the core trust mechanism.",
   "Valid: if retrieval fails, generation cannot save you — measure it separately."
  ],
  "takeaway": "Exam habit: trustworthy RAG = good chunks + citations + abstention + retrieval evals. Fluency is never evidence."
 },
 {
  "id": "msq-19",
  "kind": "msq",
  "topic": "Passkeys & cookies",
  "week": "Week 7",
  "difficulty": "Hard",
  "scenario": "Which statements about passkeys and session cookies are correct? (Select all valid.)",
  "options": [
   "Passkeys remove the need for any account-recovery process",
   "SameSite cookies are a complete defence against XSS",
   "HttpOnly cookies can't be read by page JavaScript",
   "Passkey private key never leaves the device; server stores public key",
   "Phishing-domain passkey signature is accepted by the real site",
   "Secure cookies are only sent over HTTPS connections"
  ],
  "answer": [
   2,
   3,
   5
  ],
  "explanation": "Passkeys keep private keys on-device and bind signatures to the origin, so phishing signatures are useless. HttpOnly and Secure each block a named theft path. SameSite targets CSRF, not XSS, and recovery still needs design.",
  "optionNotes": [
   "Invalid: lost devices still need a recovery path — a classic weak point.",
   "Invalid: SameSite limits cross-site sending (CSRF); XSS runs same-site.",
   "Valid: HttpOnly blocks JS access to the cookie value.",
   "Valid: asymmetric keys — server breach leaks no usable secret.",
   "Invalid: origin binding means the fake site's signature fails on the real site.",
   "Valid: Secure prevents plaintext-HTTP leakage."
  ],
  "takeaway": "Exam habit: each mechanism covers named threats only. Map flag→threat and passkey→origin binding; reject 'complete defence' claims."
 },
 {
  "id": "msq-20",
  "kind": "msq",
  "topic": "A2A & agent skills",
  "week": "Week 6",
  "difficulty": "Medium",
  "scenario": "Your agent will use third-party Agent Skills and delegate to external agents via A2A. Which safeguards are sound? (Select all valid.)",
  "options": [
   "Verify delegate outputs before acting on them, proportionate to impact",
   "Authenticate remote agent; scope data to the task's needs",
   "Pin skill versions; review changes before upgrading",
   "Run skill scripts sandboxed with only declared file/tool access",
   "Trust a skill because its README says it has been audited",
   "Give external agents your full conversation history for context"
  ],
  "answer": [
   0,
   1,
   2,
   3
  ],
  "explanation": "Skills and delegate agents are supply chain: pin and review them, sandbox execution, authenticate and minimise data, and verify outputs. README assurances and full-history sharing are anti-patterns.",
  "optionNotes": [
   "Valid: delegation transfers work, not accountability.",
   "Valid: identity plus data minimisation across trust boundaries.",
   "Valid: skills are code dependencies; unreviewed updates are a supply-chain risk.",
   "Valid: sandboxing bounds what a malicious or buggy skill can touch.",
   "Invalid: self-declared safety is not evidence.",
   "Invalid: oversharing history leaks data the task does not need."
  ],
  "takeaway": "Exam habit: treat skills and other agents as untrusted dependencies — pin, sandbox, minimise, verify."
 },
 {
  "id": "msq-21",
  "kind": "msq",
  "topic": "DPDP & privacy",
  "week": "Week 8",
  "difficulty": "Medium",
  "scenario": "Which practices align with DPDP-style purpose limitation and data minimisation for an AI feature? (Select all valid.)",
  "options": [
   "Collect only the fields the feature needs, and say why at collection time",
   "Let users withdraw consent and delete data via a clear process",
   "Keep all user data forever in case it becomes useful later on",
   "Send full chat histories to a third-party model by default, for quality",
   "Redact direct identifiers before logs are used for debugging/evals",
   "Get specific consent before using support chats to train models"
  ],
  "answer": [
   0,
   1,
   4,
   5
  ],
  "explanation": "Minimisation, purpose-specific consent, withdrawal/deletion, and redaction are the compliant pattern. Indefinite retention and default oversharing to third parties violate it.",
  "optionNotes": [
   "Valid: minimisation plus a stated purpose at collection.",
   "Valid: consent withdrawal and erasure are core rights.",
   "Invalid: retention must be justified; 'might be useful' is not a purpose.",
   "Invalid: third-party sharing needs necessity, consent and safeguards — not a default.",
   "Valid: redaction reduces exposure in secondary uses like evals.",
   "Valid: training is a new purpose needing its own consent."
  ],
  "takeaway": "Exam habit: privacy answers that minimise, specify purpose, and honour withdrawal win; 'keep everything, share by default' loses."
 },
 {
  "id": "msq-22",
  "kind": "msq",
  "topic": "Canary & feature flags",
  "week": "Week 2",
  "difficulty": "Medium",
  "scenario": "You are rolling out a risky change with a canary and feature flag. Which practices are sound? (Select all valid.)",
  "options": [
   "Define rollback triggers (error rate, p95) before starting the rollout",
   "Compare canary cohort vs control cohort, not just overall averages",
   "If revenue rises in the canary, ignore a doubling of error rate",
   "Ramp 5% → 25% → 100% only while guardrail metrics stay healthy",
   "Roll out to 100% on Friday evening for the weekend",
   "Keep the flag as a kill switch until the change is proven"
  ],
  "answer": [
   0,
   1,
   3,
   5
  ],
  "explanation": "Pre-set triggers, cohort comparison, gated ramping and a retained kill switch make canaries work. Guardrails veto goal metrics, and timing rollouts for minimal staffing is reckless.",
  "optionNotes": [
   "Valid: decide the stop rule before optimism biases you.",
   "Valid: cohort comparison isolates the change's effect.",
   "Invalid: error guardrails veto revenue during rollout.",
   "Valid: each ramp step earns the next with healthy guardrails.",
   "Invalid: roll out when the team can respond, not when it cannot.",
   "Valid: the kill switch is the point of the flag; retire it later."
  ],
  "takeaway": "Exam habit: canary = small cohort + cohort comparison + pre-set rollback triggers + kill switch. Guardrails beat goals."
 },
 {
  "id": "msq-23",
  "kind": "msq",
  "topic": "A/B test design",
  "week": "Transfer",
  "difficulty": "Hard",
  "scenario": "Which statements about designing an A/B test are correct? (Select all valid.)",
  "options": [
   "Check guardrails (errors, latency, refunds), not just target",
   "Randomise at the user level so a user consistently sees one variant",
   "Keep extending an underpowered test until it is significant",
   "Pre-decide sample size/duration; don't stop at first p<0.05",
   "Run long enough to cover weekly cycles if behaviour differs by weekday",
   "A rise from 10% to 11% conversion is a 1% relative improvement"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explanation": "User-level randomisation, pre-committed size/duration, weekly-cycle coverage and guardrails are sound. 10%→11% is 1 percentage point = 10% relative, and extending until significance is optional stopping.",
  "optionNotes": [
   "Valid: winning the target metric while breaking guardrails is losing.",
   "Valid: consistent assignment avoids contamination and split-brain users.",
   "Invalid: 'extend until significant' manufactures false positives.",
   "Valid: pre-commitment keeps error rates honest.",
   "Valid: weekday/weekend mix can otherwise confound results.",
   "Invalid: 10%→11% is +1 percentage point, a 10% relative lift."
  ],
  "takeaway": "Exam habit: A/B validity = randomise users, pre-commit duration, cover cycles, watch guardrails, and never confuse points with percent."
 },
 {
  "id": "msq-24",
  "kind": "msq",
  "topic": "Long-horizon agents",
  "week": "Week 8",
  "difficulty": "Hard",
  "scenario": "An agent runs multi-hour research tasks and often drifts: repeating searches, forgetting constraints, and producing confident but unsupported conclusions. Which interventions help? (Select all valid.)",
  "options": [
   "Checkpoint plan/findings/open questions to durable storage",
   "Trace evals: steps, repeats, unsupported-claim rate",
   "Re-inject original goal/constraints; summarise progress",
   "Let context grow unbounded so nothing is forgotten",
   "Require citations; verify a sample against sources",
   "Remove all step limits so the agent can always finish its task"
  ],
  "answer": [
   0,
   1,
   2,
   4
  ],
  "explanation": "Long-horizon reliability comes from checkpointed state, goal re-grounding, trace evals and citation checks. Unbounded context degrades attention and cost; no step limits invites infinite loops.",
  "optionNotes": [
   "Valid: durable checkpoints survive crashes and enable resume/inspection.",
   "Valid: traces reveal loops and drift that outcomes hide.",
   "Valid: re-grounding fights goal drift over long runs.",
   "Invalid: ever-growing context buries constraints and inflates cost.",
   "Valid: citation requirements make unsupported claims visible.",
   "Invalid: budgets (steps, time, cost) are safety controls, not obstacles."
  ],
  "takeaway": "Exam habit: long-horizon agents need checkpoints, re-grounding, budgets and trace evals — not more context and fewer limits."
 }
];
