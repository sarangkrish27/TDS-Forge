// TDS Forge — additional MSQ (thin-coverage topics, Weeks 4–6 & 8 weighted).
export const msqExtra = [
 {
  "id": "msq-17", "kind": "msq", "topic": "WebMCP & tools", "week": "Week 5", "difficulty": "Medium",
  "scenario": "You expose website actions to a browser agent via WebMCP. Which practices genuinely reduce risk? (Select all valid.)",
  "options": [
   "Expose only the tools the signed-in role is allowed to use",
   "Validate arguments and authorisation on the server for every tool call",
   "Write 'only use for good purposes' in each tool description",
   "Require user confirmation in the page UI before irreversible actions like payment or deletion",
   "Give tools broad parameters (e.g. run any SQL) so the agent is flexible",
   "Log tool calls with user, arguments and result for audit"
  ],
  "answer": [0, 1, 3, 5],
  "explanation": "Least-privilege tool surface, server-side validation, confirmation for irreversible actions, and audit logs are real controls. Description text is advice, and broad parameters maximise blast radius.",
  "optionNotes": [
   "Valid: tools a role cannot use should not be offered to its agent.",
   "Valid: the server, not the model, decides what is allowed.",
   "Invalid: a please-don't in a description binds nothing.",
   "Valid: human confirmation gates irreversible, high-impact actions.",
   "Invalid: maximally powerful tools maximise damage from injection or error.",
   "Valid: audit trails make misuse detectable and debuggable."
  ],
  "takeaway": "Exam habit: tool safety = narrow tools + server checks + confirmation gates + logs. Descriptions and flexibility are not controls."
 },
 {
  "id": "msq-18", "kind": "msq", "topic": "Chunking & RAG", "week": "Week 4", "difficulty": "Medium",
  "scenario": "A RAG assistant over lecture slides and PDFs gives fluent answers that are sometimes unsupported. Which changes genuinely improve trustworthiness? (Select all valid.)",
  "options": [
   "Chunk by slide/section with titles attached, so retrieved text keeps its context",
   "Require citations to retrieved chunks and abstain ('not in the material') when retrieval is weak",
   "Increase the model's temperature so answers sound more confident",
   "Evaluate retrieval separately: check whether the right chunk was retrieved for test questions",
   "Stuff the entire corpus into the context window every time",
   "Keep document metadata (source, date, version) on chunks and show it in citations"
  ],
  "answer": [0, 1, 3, 5],
  "explanation": "Structure-aware chunking, grounded citations with abstention, separate retrieval evaluation, and provenance metadata all attack the actual failure. Temperature and context-stuffing do not.",
  "optionNotes": [
   "Valid: context-preserving chunks retrieve and cite better.",
   "Valid: grounding plus honest abstention is the core trust mechanism.",
   "Invalid: confidence of tone is not correctness; higher temperature adds randomness.",
   "Valid: if retrieval fails, generation cannot save you — measure it separately.",
   "Invalid: cost, latency and lost-in-the-middle effects; retrieval exists for a reason.",
   "Valid: provenance lets users judge freshness and authority."
  ],
  "takeaway": "Exam habit: trustworthy RAG = good chunks + citations + abstention + retrieval evals. Fluency is never evidence."
 },
 {
  "id": "msq-19", "kind": "msq", "topic": "Passkeys & cookies", "week": "Week 7", "difficulty": "Hard",
  "scenario": "Which statements about passkeys and session cookies are correct? (Select all valid.)",
  "options": [
   "A passkey's private key never leaves the user's device; the server stores a public key",
   "HttpOnly cookies cannot be read by page JavaScript, limiting XSS cookie theft",
   "SameSite cookies are a complete defence against XSS",
   "A passkey login on a phishing domain produces a signature the real site accepts, if the user approves",
   "Secure cookies are only sent over HTTPS",
   "Passkeys remove the need for any account-recovery process"
  ],
  "answer": [0, 1, 4],
  "explanation": "Passkeys keep private keys on-device and bind signatures to the origin, so phishing signatures are useless. HttpOnly and Secure each block a named theft path. SameSite targets CSRF, not XSS, and recovery still needs design.",
  "optionNotes": [
   "Valid: asymmetric keys — server breach leaks no usable secret.",
   "Valid: HttpOnly blocks JS access to the cookie value.",
   "Invalid: SameSite limits cross-site sending (CSRF); XSS runs same-site.",
   "Invalid: origin binding means the fake site's signature fails on the real site.",
   "Valid: Secure prevents plaintext-HTTP leakage.",
   "Invalid: lost devices still need a recovery path — a classic weak point."
  ],
  "takeaway": "Exam habit: each mechanism covers named threats only. Map flag→threat and passkey→origin binding; reject 'complete defence' claims."
 },
 {
  "id": "msq-20", "kind": "msq", "topic": "A2A & agent skills", "week": "Week 6", "difficulty": "Medium",
  "scenario": "Your agent will use third-party Agent Skills and delegate to external agents via A2A. Which safeguards are sound? (Select all valid.)",
  "options": [
   "Pin skill versions and review changes before upgrading, like dependencies",
   "Run skill scripts sandboxed with only declared file/tool access",
   "Trust a skill because its README says it is safe",
   "Authenticate the remote agent and scope what data the task actually needs",
   "Verify delegate outputs before acting on them, proportionate to impact",
   "Give external agents your full conversation history so they have context"
  ],
  "answer": [0, 1, 3, 4],
  "explanation": "Skills and delegate agents are supply chain: pin and review them, sandbox execution, authenticate and minimise data, and verify outputs. README assurances and full-history sharing are anti-patterns.",
  "optionNotes": [
   "Valid: skills are code dependencies; unreviewed updates are a supply-chain risk.",
   "Valid: sandboxing bounds what a malicious or buggy skill can touch.",
   "Invalid: self-declared safety is not evidence.",
   "Valid: identity plus data minimisation across trust boundaries.",
   "Valid: delegation transfers work, not accountability.",
   "Invalid: oversharing history leaks data the task does not need."
  ],
  "takeaway": "Exam habit: treat skills and other agents as untrusted dependencies — pin, sandbox, minimise, verify."
 },
 {
  "id": "msq-21", "kind": "msq", "topic": "DPDP & privacy", "week": "Week 8", "difficulty": "Medium",
  "scenario": "Which practices align with DPDP-style purpose limitation and data minimisation for an AI feature? (Select all valid.)",
  "options": [
   "Collect only the fields the feature needs, and say why at collection time",
   "Get specific consent before using support chats to train models",
   "Keep all user data forever in case it becomes useful",
   "Let users withdraw consent and delete their data through a clear process",
   "Send full chat histories to a third-party model by default, since it improves answers",
   "Redact direct identifiers before logs are used for debugging/evals"
  ],
  "answer": [0, 1, 3, 5],
  "explanation": "Minimisation, purpose-specific consent, withdrawal/deletion, and redaction are the compliant pattern. Indefinite retention and default oversharing to third parties violate it.",
  "optionNotes": [
   "Valid: minimisation plus a stated purpose at collection.",
   "Valid: training is a new purpose needing its own consent.",
   "Invalid: retention must be justified; 'might be useful' is not a purpose.",
   "Valid: consent withdrawal and erasure are core rights.",
   "Invalid: third-party sharing needs necessity, consent and safeguards — not a default.",
   "Valid: redaction reduces exposure in secondary uses like evals."
  ],
  "takeaway": "Exam habit: privacy answers that minimise, specify purpose, and honour withdrawal win; 'keep everything, share by default' loses."
 },
 {
  "id": "msq-22", "kind": "msq", "topic": "Canary & feature flags", "week": "Week 2", "difficulty": "Medium",
  "scenario": "You are rolling out a risky change with a canary and feature flag. Which practices are sound? (Select all valid.)",
  "options": [
   "Define rollback triggers (error rate, p95) before starting the rollout",
   "Compare canary cohort vs control cohort, not just overall averages",
   "Ramp 5% → 25% → 100% only while guardrail metrics stay healthy",
   "If revenue rises in the canary, ignore a doubling of error rate",
   "Keep the flag as a kill switch even after full rollout, until the change is proven",
   "Roll out to 100% on Friday evening so problems surface over the weekend"
  ],
  "answer": [0, 1, 2, 4],
  "explanation": "Pre-set triggers, cohort comparison, gated ramping and a retained kill switch make canaries work. Guardrails veto goal metrics, and timing rollouts for minimal staffing is reckless.",
  "optionNotes": [
   "Valid: decide the stop rule before optimism biases you.",
   "Valid: cohort comparison isolates the change's effect.",
   "Valid: each ramp step earns the next with healthy guardrails.",
   "Invalid: error guardrails veto revenue during rollout.",
   "Valid: the kill switch is the point of the flag; retire it later.",
   "Invalid: roll out when the team can respond, not when it cannot."
  ],
  "takeaway": "Exam habit: canary = small cohort + cohort comparison + pre-set rollback triggers + kill switch. Guardrails beat goals."
 },
 {
  "id": "msq-23", "kind": "msq", "topic": "A/B test design", "week": "Transfer", "difficulty": "Hard",
  "scenario": "Which statements about designing an A/B test are correct? (Select all valid.)",
  "options": [
   "Randomise at the user level so a user consistently sees one variant",
   "Decide sample size and duration in advance; avoid stopping at the first p < 0.05",
   "A rise from 10% to 11% conversion is a 1% relative improvement",
   "Run long enough to cover weekly cycles if behaviour differs by weekday",
   "Check guardrail metrics (errors, latency, refunds), not only the target metric",
   "If the test is underpowered, just keep extending it until it becomes significant"
  ],
  "answer": [0, 1, 3, 4],
  "explanation": "User-level randomisation, pre-committed size/duration, weekly-cycle coverage and guardrails are sound. 10%→11% is 1 percentage point = 10% relative, and extending until significance is optional stopping.",
  "optionNotes": [
   "Valid: consistent assignment avoids contamination and split-brain users.",
   "Valid: pre-commitment keeps error rates honest.",
   "Invalid: 10%→11% is +1 percentage point, a 10% relative lift.",
   "Valid: weekday/weekend mix can otherwise confound results.",
   "Valid: winning the target metric while breaking guardrails is losing.",
   "Invalid: 'extend until significant' manufactures false positives."
  ],
  "takeaway": "Exam habit: A/B validity = randomise users, pre-commit duration, cover cycles, watch guardrails, and never confuse points with percent."
 },
 {
  "id": "msq-24", "kind": "msq", "topic": "Long-horizon agents", "week": "Week 8", "difficulty": "Hard",
  "scenario": "An agent runs multi-hour research tasks and often drifts: repeating searches, forgetting constraints, and producing confident but unsupported conclusions. Which interventions help? (Select all valid.)",
  "options": [
   "Checkpoint state (plan, findings, open questions) to durable storage and resume from it",
   "Periodically re-inject the original goal and constraints, and summarise progress against them",
   "Let context grow unbounded so nothing is ever forgotten",
   "Add trace-based evals: step counts, repeated actions, unsupported-claim rate",
   "Require citations for factual claims and verify a sample against sources",
   "Remove all step limits so the agent can always finish"
  ],
  "answer": [0, 1, 3, 4],
  "explanation": "Long-horizon reliability comes from checkpointed state, goal re-grounding, trace evals and citation checks. Unbounded context degrades attention and cost; no step limits invites infinite loops.",
  "optionNotes": [
   "Valid: durable checkpoints survive crashes and enable resume/inspection.",
   "Valid: re-grounding fights goal drift over long runs.",
   "Invalid: ever-growing context buries constraints and inflates cost.",
   "Valid: traces reveal loops and drift that outcomes hide.",
   "Valid: citation requirements make unsupported claims visible.",
   "Invalid: budgets (steps, time, cost) are safety controls, not obstacles."
  ],
  "takeaway": "Exam habit: long-horizon agents need checkpoints, re-grounding, budgets and trace evals — not more context and fewer limits."
 }
];
