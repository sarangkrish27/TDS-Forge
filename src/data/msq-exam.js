// TDS Forge — MSQ Exam level (May 2026 style: statements that are mostly true
// with one subtle flaw — wrong denominator, absolute word, reversed causality,
// correct fact with wrong conclusion). Variable shape like May: 5, 6 and 8
// options; msq-exam-12 is the designated 3-mark 8-option question used in the
// paper-pattern mock, the rest are 2 marks. Per-position correct counts are
// roughly even for A–F (verified by script).
export const msqExam = [
 {
  "id": "msq-exam-01",
  "kind": "msq",
  "tier": "exam",
  "topic": "Observability",
  "week": "Week 2",
  "difficulty": "Exam level",
  "scenario": "An order request passes through an API, inventory service, payment service and database. About 2% of requests fail and the failing component is unknown. Which telemetry choices genuinely support diagnosis? (Select all valid.)",
  "options": [
   "Monitor request rate, error rate and latency separately for each service and route",
   "Label each metric with the customer email so affected requests can be grouped precisely",
   "Write structured logs with timestamp, service, trace ID, outcome and error context",
   "Propagate trace context so one request can be followed through every component",
   "Record complete authorization headers so failed requests can be replayed exactly later",
   "Correlate the failure start time with deploys and configuration changes that day"
  ],
  "answer": [
   0,
   2,
   3,
   5
  ],
  "explanation": "Segmented metrics localise, structured logs explain, traces connect the hops, and change correlation finds the trigger — most incidents follow a change. Email labels explode metric cardinality and leak personal data into telemetry; stored authorization headers turn logs into a credential database.",
  "optionNotes": [
   "Valid: per-service/route segmentation shows where the 2% concentrates.",
   "Invalid: high-cardinality personal identifiers do not belong in metric labels.",
   "Valid: structured, trace-linked logs are searchable evidence, not prose.",
   "Valid: trace propagation reconstructs one request across services.",
   "Invalid: replay convenience never justifies storing live credentials in logs.",
   "Valid: failure onset versus deploy/config times is prime diagnostic evidence."
  ],
  "takeaway": "Exam habit: telemetry should localise and explain without becoming a privacy or credential leak.",
  "marks": 2
 },
 {
  "id": "msq-exam-02",
  "kind": "msq",
  "tier": "exam",
  "topic": "Costs",
  "week": "Week 3",
  "difficulty": "Exam level",
  "scenario": "An LLM feature’s daily cost rises tenfold while request volume is unchanged. The budget alert arrives hours after the money is spent, and nobody can attribute the rise to a feature, model or request. Which additions identify and contain a recurrence? (Select all valid.)",
  "options": [
   "Raise the monthly alert threshold so fewer, larger alerts distinguish genuine incidents",
   "Record tokens and cost by request, feature, model version and environment",
   "Enforce an application spend ceiling or quota that blocks calls after budget exhaustion",
   "Store complete prompts and credentials so finance can reproduce every billed call",
   "Alert on tokens per request and prompt-cache hit rate, not only on total spend"
  ],
  "answer": [
   1,
   2,
   4
  ],
  "explanation": "Attribution needs per-request token/cost records sliced by feature and model; containment needs a hard ceiling that stops calls, not a later email; and leading indicators (tokens/request, cache hits) move before the bill does. Raising thresholds hides incidents, storing credentials is a security failure dressed as accounting.",
  "optionNotes": [
   "Invalid: quieter alerts mean later discovery, not containment.",
   "Valid: attribution is impossible without request-level cost records.",
   "Valid: a ceiling converts a budget from a report into a control.",
   "Invalid: finance needs amounts, not secrets and full prompt contents.",
   "Valid: token and cache metrics are the early-warning signals."
  ],
  "takeaway": "Exam habit: cost control = attribution + hard ceiling + leading indicators; alerts alone are narration.",
  "marks": 2
 },
 {
  "id": "msq-exam-03",
  "kind": "msq",
  "tier": "exam",
  "topic": "Idempotency & retries",
  "week": "Weeks 2/5",
  "difficulty": "Exam level",
  "scenario": "A payment request times out; the service supports a stable idempotency key and status lookup by that key, but completion is unknown. Which actions form a safe retry policy? (Select all valid.)",
  "options": [
   "Query the original key’s status before deciding whether another payment call is needed",
   "Reuse the original idempotency key whenever the same logical payment is retried",
   "Assign a new idempotency key to each attempt so retries are audited separately",
   "Treat the timeout as a completed payment and never consult the service record",
   "Bound total retries with backoff and jitter so a struggling service is not hammered",
   "Record the key and final outcome so finance can reconcile the transaction later"
  ],
  "answer": [
   0,
   1,
   4,
   5
  ],
  "explanation": "Timeout means unknown: look up the original key, reuse it if retrying, bound the attempts, and keep a reconciliation record. A fresh key per attempt manufactures duplicate payments, and assuming success reports an unverified outcome as fact.",
  "optionNotes": [
   "Valid: status lookup resolves the unknown before any new charge risk.",
   "Valid: same logical payment, same key — retries return the original result.",
   "Invalid: new key = new payment identity = duplicate-charge mechanism.",
   "Invalid: timeout proves neither success nor failure.",
   "Valid: bounded, jittered retries protect both customer and service.",
   "Valid: reconciliation needs the key-to-outcome trail."
  ],
  "takeaway": "Exam habit: idempotency is identity discipline — one logical action keeps one key through every retry.",
  "marks": 2
 },
 {
  "id": "msq-exam-04",
  "kind": "msq",
  "tier": "exam",
  "topic": "RAG",
  "week": "Week 4",
  "difficulty": "Exam level",
  "scenario": "A support assistant answers from policy documents revised monthly; old versions remain in the index. Answers must reflect current published policy with citations. Which design choices support that requirement? (Select all valid.)",
  "options": [
   "Retrieve from all versions together, because more context helps the model resolve conflicts",
   "Fine-tune monthly on the policy set and answer from memory between updates",
   "Filter retrieval to the current published version before ranking chunks by similarity",
   "Cite retrieved passages, and abstain plus escalate when no current passage answers",
   "Trust the highest-similarity chunk regardless of its version date or publication status",
   "Log retrieved chunk IDs and document versions so wrong answers can be audited later"
  ],
  "answer": [
   2,
   3,
   5
  ],
  "explanation": "Currency is enforced by filtering to the current published version before similarity ranking; citations plus abstention/escalation handle the gaps honestly; logging chunk provenance makes failures auditable. Mixing versions invites superseded answers, fine-tuned memory cannot cite and goes stale, and similarity measures wording closeness, not authority.",
  "optionNotes": [
   "Invalid: contradictory versions in context are the failure mode, not the cure.",
   "Invalid: memory cannot cite and is stale the day policy changes.",
   "Valid: exclude stale sources before ranking, not after generation.",
   "Valid: grounded answers or honest abstention with a human path.",
   "Invalid: similarity is not currency or authority.",
   "Valid: provenance logs turn wrong answers into fixable retrieval bugs."
  ],
  "takeaway": "Exam habit: in RAG, filter by authority/date first, rank by similarity second, cite always.",
  "marks": 2
 },
 {
  "id": "msq-exam-05",
  "kind": "msq",
  "tier": "exam",
  "topic": "Web security",
  "week": "Week 7",
  "difficulty": "Exam level",
  "scenario": "Which controls materially reduce the named web-security risks? (Select all valid.)",
  "options": [
   "Parameterized queries, so user input reaches the database as data rather than SQL syntax",
   "Server-side ownership checks on every object fetch, so logged-in users cannot read others’ records",
   "Random UUIDs alone, which prevent IDOR because attackers cannot guess object addresses",
   "Output encoding and allowlist sanitization where user HTML is rendered to other users",
   "Validating resolved IPs and redirect hops when the server fetches user-supplied URLs",
   "A web application firewall alone, which makes parameterized queries unnecessary in practice"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explanation": "Each valid control removes its vulnerability structurally: binding ends SQL injection, ownership checks end IDOR, encoding/sanitization ends stored XSS, and destination validation ends SSRF. UUIDs and WAFs only make attacks harder or slower — the absolute words “prevent” and “unnecessary” are the flaws.",
  "optionNotes": [
   "Valid: code/data separation at the driver level.",
   "Valid: per-object authorization, enforced server-side every time.",
   "Invalid: unguessable is not unauthorized; leaked links still work.",
   "Valid: neutralise payloads at render, in the right context.",
   "Valid: SSRF defence binds to resolved destinations, every hop.",
   "Invalid: WAFs are a supporting layer, never a substitute for binding."
  ],
  "takeaway": "Exam habit: in MSQ, absolute words (“alone”, “prevent”, “unnecessary”) usually mark the flawed statement.",
  "marks": 2
 },
 {
  "id": "msq-exam-06",
  "kind": "msq",
  "tier": "exam",
  "topic": "Auth & security basics",
  "week": "Week 7",
  "difficulty": "Exam level",
  "scenario": "Which statements about sessions, cookies and passkeys are correct? (Select all valid.)",
  "options": [
   "HttpOnly cookies prevent CSRF, because JavaScript cannot read the session cookie value",
   "SameSite=Lax plus a CSRF token on state-changing POSTs defends money-moving requests",
   "A passkey’s private key stays on the user’s device; the server stores the public key",
   "An email-code recovery fallback preserves the phishing resistance passkeys provide",
   "A valid JWT signature proves the session is still authorised and has not been revoked",
   "Short-lived access tokens with a revocable refresh/session check enable immediate cut-off"
  ],
  "answer": [
   1,
   2,
   5
  ],
  "explanation": "Lax-plus-token matches top-level navigation and POST protection; passkeys are asymmetric with on-device private keys; and revocation requires short lifetimes plus a server-side check. HttpOnly fights token theft via XSS, not CSRF (the browser attaches the cookie regardless); email recovery downgrades passkey strength to email strength; and a signature proves issuance, not continued authorisation.",
  "optionNotes": [
   "Invalid: CSRF rides automatic cookie sending; readability is irrelevant.",
   "Valid: cookie scope plus token, defence in depth on POSTs.",
   "Valid: the core passkey model — private key never leaves the device.",
   "Invalid: recovery strength defines real strength; email is phishable.",
   "Invalid: signature ≠ revocation status.",
   "Valid: bounded exposure plus a server-side kill switch."
  ],
  "takeaway": "Exam habit: name the threat each mechanism answers; correct mechanism, wrong threat = invalid statement.",
  "marks": 2
 },
 {
  "id": "msq-exam-07",
  "kind": "msq",
  "tier": "exam",
  "topic": "Agents & tools",
  "week": "Week 5",
  "difficulty": "Exam level",
  "scenario": "A support agent can read orders and issue refunds; refunds above ₹5,000 require recorded human approval. Which controls genuinely enforce the policy? (Select all valid.)",
  "options": [
   "The refund tool/application checks amount and recorded approval before executing any refund",
   "The system prompt states the ₹5,000 rule clearly, so the model will consistently remember it",
   "A detailed, urgent customer message counts as authorisation when the request seems genuine",
   "The agent receives only the tools its task needs, scoped to the customer’s own orders",
   "Aggregate refund limits per order/customer/window stop splitting one refund under the threshold",
   "Tool calls are logged with arguments, approval reference and outcome, with sensitive data redacted"
  ],
  "answer": [
   0,
   3,
   4,
   5
  ],
  "explanation": "Enforcement lives in the tool (amount + approval, aggregate anti-splitting limits), least-privilege scoping limits blast radius, and redacted logs provide audit. Prompt wording is persuasion, and customer urgency is the social-engineering vector the approval rule exists to resist.",
  "optionNotes": [
   "Valid: code-level gate at the point of execution.",
   "Invalid: “please don’t” where “can’t” is required.",
   "Invalid: untrusted customer text cannot authorise policy exceptions.",
   "Valid: least privilege per task and per customer.",
   "Valid: aggregates close the structuring loophole per-call checks miss.",
   "Valid: audit trail without turning logs into a data leak."
  ],
  "takeaway": "Exam habit: policy on irreversible actions is enforced in tools, scoped narrowly, and logged.",
  "marks": 2
 },
 {
  "id": "msq-exam-08",
  "kind": "msq",
  "tier": "exam",
  "topic": "AI security",
  "week": "Week 8",
  "difficulty": "Exam level",
  "scenario": "An assistant reads private email, browses untrusted pages, and can send email externally. Which statements about securing it are valid? (Select all valid.)",
  "options": [
   "A prompt rule to ignore page instructions is sufficient, because the model ranks system text highest",
   "Draft-only output with human approval before any external send breaks the exfiltration channel",
   "Web pages and tool output are untrusted data; they cannot authorise actions or override policy",
   "Scoping the assistant’s data and tool access to the current task reduces what injection can reach",
   "Automatic sending is safe when the recipient domain looks familiar to the assistant or user",
   "Markdown image URLs in answers are safe, because images cannot carry private data anywhere"
  ],
  "answer": [
   1,
   2,
   3
  ],
  "explanation": "Private data + untrusted content + external sending is the lethal trifecta; removing autonomous sending, treating content as data, and scoping access break it structurally. Prompt rules lose to crafted content, familiar-looking recipients are attacker-chosen, and image URLs exfiltrate via automatic fetch on render.",
  "optionNotes": [
   "Invalid: injection is engineered to beat wording-level defences.",
   "Valid: no autonomous exfiltration leg, feature preserved as drafts.",
   "Valid: data/instruction separation is the foundational rule.",
   "Valid: least privilege bounds what a successful injection can touch.",
   "Invalid: “familiar” is spoofable and is what payloads specify.",
   "Invalid: rendering fetches the URL, carrying encoded data with it."
  ],
  "takeaway": "Exam habit: spot the trifecta, then check which statements break a leg structurally.",
  "marks": 2
 },
 {
  "id": "msq-exam-09",
  "kind": "msq",
  "tier": "exam",
  "topic": "Delegation & swarms",
  "week": "Week 6",
  "difficulty": "Exam level",
  "scenario": "You delegate research and coding work to several agents under a deadline. Which practices genuinely improve the outcome? (Select all valid.)",
  "options": [
   "Brief each agent with goal, context, constraints, definition of done, budget and escalation rules",
   "When sources conflict, let the agents vote and accept the majority conclusion as verified",
   "Checkpoint midway through the deadline, while redirecting an agent is still cheap",
   "Merge the longest report, because thoroughness of output signals research quality",
   "Parallelise independent modules in separate branches/worktrees and merge after tests and review",
   "Verify patches with held-out tests and diff size, rejecting any patch that deletes failing tests"
  ],
  "answer": [
   0,
   2,
   4,
   5
  ],
  "explanation": "Delegation quality is brief quality plus verification: clear done-criteria and budgets, midway checkpoints, isolation for parallel work, and outcome checks agents cannot game. Majority voting among correlated agents does not resolve conflicting sources, and length measures verbosity, not correctness.",
  "optionNotes": [
   "Valid: specify clearly — goal, constraints, done, budget, escalation.",
   "Invalid: correlated errors vote together; sources need adjudication.",
   "Valid: early correction beats deadline-day discovery.",
   "Invalid: fluency and length are the cheapest things agents produce.",
   "Valid: independence plus isolation plus gated merge.",
   "Valid: held-out tests and minimal diffs; test deletion disqualifies."
  ],
  "takeaway": "Exam habit: manage agents like interns — brief, checkpoint, verify outcomes, distrust narration.",
  "marks": 2
 },
 {
  "id": "msq-exam-10",
  "kind": "msq",
  "tier": "exam",
  "topic": "Metrics traps",
  "week": "Transfer",
  "difficulty": "Exam level",
  "scenario": "Read the data table, then select every valid statement. The guardrail: ticket rate at most 1.0 percentage point above control. (Select all valid.)",
  "options": [
   "The failure rate fell from 10% to 2%, even though absolute failures doubled",
   "Conversion rose 1 percentage point, which is a 10% relative lift over control",
   "The ticket rise is 1.5%, so it sits comfortably within the 1.0-point guardrail",
   "Tickets rose 1.5 percentage points, breaching the 1.0-point guardrail",
   "Conversion improved by 1% in relative terms, a small lift by any standard",
   "Reliability worsened, because twice as many failures were observed today overall"
  ],
  "answer": [
   0,
   1,
   3
  ],
  "explanation": "Conversion: +1 point = +10% relative. Tickets: +1.5 points, breaching the 1.0-point guardrail. Failures: rate 10% → 2% despite the count doubling. Each invalid statement swaps percentage points for relative percent, or count for rate — the two unit errors this paper loves.",
  "optionNotes": [
   "Valid: rate and count move oppositely when volume grows 10×.",
   "Valid: both framings correct and labelled.",
   "Invalid: 1.5 points is not 1.5%, and it exceeds the guardrail.",
   "Valid: guardrail arithmetic in the units the rule uses.",
   "Invalid: 1 point on a 10% base is a 10% relative lift.",
   "Invalid: count without denominator misjudges reliability."
  ],
  "takeaway": "Exam habit: label every change as points or relative percent before judging it against a rule.",
  "marks": 2,
  "dataTable": "Metric            Control   Variant / today\nConversion          10%        11%\nTicket rate          2%       3.5%\nAPI failures   100/1,000   200/10,000"
 },
 {
  "id": "msq-exam-11",
  "kind": "msq",
  "tier": "exam",
  "topic": "A/B test design",
  "week": "Transfer",
  "difficulty": "Exam level",
  "scenario": "Branches chose their own onboarding variant (not randomised), with large samples. Variant conversion is higher and the ticket guardrail passes on paper. Which statements are valid? (Select all valid.)",
  "options": [
   "Self-selection by branches blocks a causal claim that the variant caused the conversion gain",
   "Large sample sizes remove selection bias, because random noise averages out at scale",
   "Passing the ticket guardrail proves the variant caused the conversion improvement observed",
   "A 1.5-percentage-point ticket rise is the same thing as a 1.5% relative rise in tickets",
   "A randomised pilot is needed before expansion can rest on trustworthy causal evidence"
  ],
  "answer": [
   0,
   4
  ],
  "explanation": "Only two statements survive: self-selection confounds causation regardless of sample size (bias does not average out), and randomisation is the fix. Guardrails check harm, not causation; and points are not percent.",
  "optionNotes": [
   "Valid: better-run branches may explain the whole gap.",
   "Invalid: size shrinks variance, not systematic bias.",
   "Invalid: harm check and causal check are separate gates.",
   "Invalid: unit swap — points versus relative percent again.",
   "Valid: randomisation is what converts correlation into evidence."
  ],
  "takeaway": "Exam habit: sample size fixes noise; only design fixes bias. Check both before expanding.",
  "marks": 2
 },
 {
  "id": "msq-exam-12",
  "kind": "msq",
  "tier": "exam",
  "topic": "Canary & feature flags",
  "week": "Week 2",
  "difficulty": "Exam level",
  "scenario": "A canary release is live on 5% of traffic. Which practices make canary decisions defensible? (Select all valid.)",
  "options": [
   "A noisy revenue gain can outweigh a breached error-rate guardrail if the gain looks large",
   "Stop/expand thresholds for errors and latency are set before the canary starts, not after",
   "Results are segmented by user type and platform, so traffic-mix shifts cannot fake a win",
   "A canary that survives one quiet hour can skip straight to 100% of traffic safely",
   "Canary metrics are compared with the concurrent control group, not only with last week",
   "Cheap, tested rollback lowers the bar for pausing when a guardrail is breached",
   "Conversion is judged alongside error rate and p95 latency as guardrail metrics",
   "The canary cohort is large enough and runs long enough to detect guardrail changes"
  ],
  "answer": [
   1,
   2,
   4,
   5,
   6,
   7
  ],
  "explanation": "Defensible canaries pre-commit thresholds, segment against mix shift, compare with concurrent control, treat cheap rollback as a reason to pause early, and guard conversion with error/latency metrics. The one invalid statement lets an uncertain gain rationalise away a breached guardrail after the fact. The cohort must also be large enough and run long enough to detect the guardrail change, and surviving one quiet hour never justifies skipping straight to 100%.",
  "optionNotes": [
   "Invalid: post-hoc rationalisation is what preset thresholds prevent.",
   "Valid: decisions rules written before results are seen.",
   "Valid: segmentation defeats Simpson’s-paradox mix effects.",
   "Invalid: one quiet hour is not evidence; ramp in steps while guardrails stay healthy.",
   "Valid: concurrent control isolates the release from time effects.",
   "Valid: reversibility should make caution cheaper, not rarer.",
   "Valid: primary metric plus guardrails, never the headline alone.",
   "Valid: an underpowered or too-short canary cannot distinguish harm from noise."
  ],
  "takeaway": "Exam habit: canary discipline = preset thresholds, segmentation, control comparison, easy rollback.",
  "marks": 3
 },
 {
  "id": "msq-exam-13",
  "kind": "msq",
  "tier": "exam",
  "topic": "Prompting & structured output",
  "week": "Week 3",
  "difficulty": "Exam level",
  "scenario": "An AI classifies tickets for a downstream system that parses its output. Which design statements are valid? (Select all valid.)",
  "options": [
   "Validate output against a schema with allowed enum values and numeric ranges before downstream use",
   "One bounded repair retry, then a manual-review queue, keeps cost and error both controlled",
   "Context should be the most decision-useful cards available, not simply the maximum context",
   "Requiring an exact evidence quote from the ticket prevents invented justification in classifications",
   "Newly invented categories should be added automatically so the system adapts without rejections",
   "Longer context always improves classification, because the model can ignore irrelevant material"
  ],
  "answer": [
   0,
   1,
   2,
   3
  ],
  "explanation": "Schema gates, bounded repair with human fallback, decision-useful context selection, and evidence quotes all constrain the model where code depends on it. Auto-adding categories lets the model redefine the taxonomy, and “always” gives away the last statement — irrelevant or contradictory context demonstrably degrades decisions.",
  "optionNotes": [
   "Valid: contracts parsed by code are enforced by code.",
   "Valid: failure path designed with cost and capacity numbers.",
   "Valid: selection under limits beats volume of context.",
   "Valid: quoted evidence is checkable; invented evidence is not.",
   "Invalid: taxonomy changes are human decisions, not model drift.",
   "Invalid: absolute claim; noise and conflicts hurt classification."
  ],
  "takeaway": "Exam habit: constrain output by schema, context by usefulness, and claims by quoted evidence.",
  "marks": 2
 },
 {
  "id": "msq-exam-14",
  "kind": "msq",
  "tier": "exam",
  "topic": "DPDP & privacy",
  "week": "Week 8",
  "difficulty": "Exam level",
  "scenario": "A learning app collected phone numbers with consent for OTP login. Which statements align with DPDP-style purpose limitation and data minimisation? (Select all valid.)",
  "options": [
   "Consent for OTP login also covers promotional campaigns, since students shared numbers willingly",
   "Hashing phone numbers makes them anonymous, so marketing use needs no consent at all",
   "Retaining numbers forever is acceptable if future analytics might find them useful someday",
   "Using the numbers for a new purpose requires fresh, specific consent for that purpose",
   "Collecting only the data the stated purpose needs is part of lawful, defensible design",
   "Deleting or anonymising data when its purpose ends reduces breach and misuse exposure"
  ],
  "answer": [
   3,
   4,
   5
  ],
  "explanation": "Purpose limitation, minimisation and retention limits are the valid trio. OTP consent does not stretch to marketing, hashed phone numbers remain identifiable personal data (tiny input space, still targetable), and speculative future usefulness is not a retention purpose.",
  "optionNotes": [
   "Invalid: consent was purpose-specific, not a blanket grant.",
   "Invalid: pseudonymised is not anonymised, especially for phone numbers.",
   "Invalid: “someday useful” is not a lawful retention purpose.",
   "Valid: new purpose, new consent — the core DPDP move.",
   "Valid: minimisation at collection time, not apology later.",
   "Valid: expired purpose means deletion, shrinking exposure."
  ],
  "takeaway": "Exam habit: consent travels with its purpose; hashing and hope do not extend it.",
  "marks": 2
 },
 {
  "id": "msq-exam-15",
  "kind": "msq",
  "tier": "exam",
  "topic": "Evaluation & rubrics",
  "week": "Weeks 5/8",
  "difficulty": "Exam level",
  "scenario": "A team is designing an evaluation rubric for an AI assistant before wider rollout. Which rubric practices are valid? (Select all valid.)",
  "options": [
   "Checks are observable and binary enough that two graders usually reach the same verdict",
   "Sampling includes real queries, edge cases and adversarial/injection attempts, not only happy paths",
   "Averaging two graders who agree only 60% of the time fixes the rubric’s reliability problem",
   "Tests visible to the agent define quality, because the agent can optimise directly for them",
   "A pass bar combines weighted score with zero tolerance on critical safety/abstention failures",
   "A fluent, confident explanation from the AI counts as evidence its answer is correct"
  ],
  "answer": [
   0,
   1,
   4
  ],
  "explanation": "Observable checks, representative-plus-adversarial sampling, and gate failures for critical checks make a rubric trustworthy. Averaging hides grader disagreement instead of calibrating it, visible tests invite gaming, and fluency is the model’s cheapest output — never evidence.",
  "optionNotes": [
   "Valid: reproducibility across graders is the rubric quality test.",
   "Valid: evals must sample failure modes, not just successes.",
   "Invalid: disagreement signals a broken rubric; averaging conceals it.",
   "Invalid: visible tests measure optimisation against the test, Goodhart-style.",
   "Valid: some failures must veto regardless of total score.",
   "Invalid: confidence and correctness are independent variables."
  ],
  "takeaway": "Exam habit: good rubrics are observable, adversarially sampled, and gated on critical failures.",
  "marks": 2
 },
 {
  "id": "msq-exam-16",
  "kind": "msq",
  "tier": "exam",
  "topic": "CORS & APIs",
  "week": "Weeks 2/7",
  "difficulty": "Exam level",
  "scenario": "Which statements describe API security responsibilities correctly? (Select all valid.)",
  "options": [
   "CORS replaces authentication whenever the caller is JavaScript running in a browser",
   "Returning HTTP 404 with a structured error body lets clients distinguish absence from success",
   "TLS assigns application roles to users after it encrypts traffic between client and server",
   "Frontend JavaScript can safely contain permanent administrator keys when minified before deployment",
   "Authentication establishes identity; authorization decides which resources that identity may use"
  ],
  "answer": [
   1,
   4
  ],
  "explanation": "Only the status-code contract and the authentication/authorization distinction are correct. CORS is a browser reading rule, TLS encrypts transport without assigning roles, and minified frontend keys are public keys.",
  "optionNotes": [
   "Invalid: CORS never proves identity; non-browser clients ignore it.",
   "Valid: status code plus structured body is a machine-readable contract.",
   "Invalid: encryption and role assignment are different layers.",
   "Invalid: anything shipped to browsers is readable by visitors.",
   "Valid: who you are versus what you may do — keep them separate."
  ],
  "takeaway": "Exam habit: each API mechanism answers one question; MSQ traps swap their jobs.",
  "marks": 2
 }
];
