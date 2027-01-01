// TDS Forge content — msq (same questions & answer keys as the original study site,
// with explanations elaborated in plain English).
// Option order and wording were rebalanced (Jan 2027) so no position is always
// correct and length does not predict correctness; answer keys are unchanged.
// Saved attempts are migrated in useProgress.js.
import { msqExtra } from './msq-extra.js'

const msqBase = [
 {
  "id": "msq-01",
  "kind": "msq",
  "topic": "Observability",
  "week": "Week 2",
  "difficulty": "Medium",
  "scenario": "2% of requests are failing and nobody knows which component is at fault. Which actions genuinely help diagnose it? (Select all valid.)",
  "options": [
   "Restart every component at once and hope the failures stop",
   "Check error rate split by endpoint/version/region to localise the failures",
   "Correlate failure start time with deploys/config changes",
   "Use traces to see which downstream call fails inside a request",
   "Increase the average-latency dashboard's refresh rate to every second",
   "Read structured logs for failing requests, grouped by error"
  ],
  "answer": [
   1,
   2,
   3,
   5
  ],
  "explanation": "Localise with segmented metrics, inspect failing logs, trace across services, and correlate with changes. Refreshing averages and blind restarts destroy evidence without diagnosing.",
  "optionNotes": [
   "Invalid: destroys evidence; fault likely returns.",
   "Valid: segmentation localises the fault.",
   "Valid: most incidents follow a change.",
   "Valid: traces pinpoint the failing step.",
   "Invalid: faster averages still hide the fault.",
   "Valid: failing-request logs show the actual errors."
  ],
  "takeaway": "Exam habit: whenever a scenario says 'on average everything looks fine', immediately ask about the tail — percentiles, error rates and segmentation reveal who is actually suffering."
 },
 {
  "id": "msq-02",
  "kind": "msq",
  "topic": "Costs",
  "week": "Week 3",
  "difficulty": "Medium",
  "scenario": "LLM costs rose 10× with flat request volume. Which are plausible causes worth checking in logs? (Select all valid.)",
  "options": [
   "Chat history resent in full every turn, growing tokens per request",
   "The office Wi-Fi got faster, so responses arrive more quickly",
   "Prompt cache stopped hitting after a system-prompt change",
   "Users bought bigger monitors, so pages render more content",
   "Traffic shifted to a larger, pricier model",
   "Agent loop now takes many more steps per task"
  ],
  "answer": [
   0,
   2,
   4,
   5
  ],
  "explanation": "Cost = volume × tokens × price × steps. History bloat, cache misses, loop steps and model upgrades all multiply tokens or price.",
  "optionNotes": [
   "Valid: history bloat is the classic leak.",
   "Invalid: network speed isn't token pricing.",
   "Valid: cache misses re-bill the full prefix.",
   "Invalid: monitor size doesn't bill tokens.",
   "Valid: pricier model = pricier tokens.",
   "Valid: each step re-sends context."
  ],
  "takeaway": "Exam habit: multiply unit cost by volume, retries and context size before approving a design; the 10x bill hides in the multiplication."
 },
 {
  "id": "msq-03",
  "kind": "msq",
  "topic": "Idempotency & retries",
  "week": "Weeks 2/5",
  "difficulty": "Hard",
  "scenario": "A payment API times out sometimes. Which design choices make client retries safe? (Select all valid.)",
  "options": [
   "Change the amount slightly on each retry so it's 'a new payment'",
   "Exponential backoff with jitter and a max retry count",
   "Only retry on timeouts/5xx, not on 4xx validation errors",
   "Idempotency key per payment attempt, deduplicated by the server",
   "Server records the outcome so a repeated key returns the original result",
   "Retry instantly in a tight loop until the payment succeeds"
  ],
  "answer": [
   1,
   2,
   3,
   4
  ],
  "explanation": "Idempotency keys + stored outcomes make retries exactly-once; backoff/jitter prevents retry storms; 4xx errors won't fix themselves by retrying.",
  "optionNotes": [
   "Invalid: creates multiple different charges.",
   "Valid: prevents self-inflicted overload.",
   "Valid: validation errors need fixing, not retrying.",
   "Valid: the core exactly-once mechanism.",
   "Valid: replaying the original result is correct behaviour.",
   "Invalid: tight-loop retries create a retry storm."
  ],
  "takeaway": "Exam habit: retries need backoff, jitter, a limit and idempotency — otherwise a small outage becomes a self-inflicted retry storm."
 },
 {
  "id": "msq-04",
  "kind": "msq",
  "topic": "Docker & deployment",
  "week": "Week 2",
  "difficulty": "Medium",
  "scenario": "A frontend container, backend container and database must survive redeploys with data intact. Which statements are valid? (Select all valid.)",
  "options": [
   "Secrets in env/secret manager, not baked into the image",
   "Database data in a named volume or managed DB, not the container filesystem",
   "Containers should be disposable and rebuildable from the image",
   "If it works on the developer's laptop, deployment is guaranteed",
   "Baking the production database into the image keeps it safe and portable",
   "Frontend static files can be rebuilt and redeployed freely"
  ],
  "answer": [
   0,
   1,
   2,
   5
  ],
  "explanation": "Stateless, disposable containers + externalised state and secrets is the durable pattern. Images get shared; secrets/data inside them leak or vanish.",
  "optionNotes": [
   "Valid: images get copied around; secrets must not ride along.",
   "Valid: state must outlive containers.",
   "Valid: disposability is the point of containers.",
   "Invalid: environment differences are exactly what deployment tests.",
   "Invalid: stale data + leaked data in every image copy.",
   "Valid: static assets are rebuildable artefacts."
  ],
  "takeaway": "Exam habit: if it only works on your machine, the environment is part of the bug; containers and pinned dependencies make it reproducible."
 },
 {
  "id": "msq-05",
  "kind": "msq",
  "topic": "Auth & security basics",
  "week": "Weeks 2/7",
  "difficulty": "Hard",
  "scenario": "Which statements correctly separate AuthN, AuthZ, CORS, validation and TLS? (Select all valid.)",
  "options": [
   "Input validation on the frontend alone is sufficient security",
   "TLS encrypts data in transit but doesn't fix broken access control",
   "Logged-in user accessing another's record = AuthZ failure",
   "AuthN answers 'who are you?'; AuthZ answers 'what may you do?'",
   "CORS controls which sites' JS may read responses; not authentication",
   "Enabling CORS for '*' makes an API secure against browser attacks"
  ],
  "answer": [
   1,
   2,
   3,
   4
  ],
  "explanation": "Each mechanism has one job. Frontend validation is UX, not security; CORS '*' widens reading, it doesn't protect anything.",
  "optionNotes": [
   "Invalid: attackers bypass your frontend entirely.",
   "Valid: encryption in transit ≠ authorization.",
   "Valid: identity ok, permission missing.",
   "Valid: the core distinction.",
   "Valid: CORS is a browser reading rule.",
   "Invalid: '*' allows any site to read responses."
  ],
  "takeaway": "Exam habit: authentication proves identity, authorization grants permission, and confusing the two is the classic distractor."
 },
 {
  "id": "msq-06",
  "kind": "msq",
  "topic": "RAG",
  "week": "Week 4",
  "difficulty": "Hard",
  "scenario": "Your RAG answers are fluent but often wrong. Which interventions address real RAG failure modes? (Select all valid.)",
  "options": [
   "Rerank a larger candidate set before answering",
   "Evaluate retrieval (right chunks found?) separately from generation",
   "Just buy a bigger LLM and change nothing else in the pipeline",
   "Require citations and verify they support each claim",
   "Add hybrid keyword+vector search for exact codes and names",
   "Re-index when source documents change, with versions/dates"
  ],
  "answer": [
   0,
   1,
   3,
   4,
   5
  ],
  "explanation": "RAG fails at retrieval, grounding, and freshness. A bigger generator cannot fix missing/wrong/stale chunks.",
  "optionNotes": [
   "Valid: reranking finds the best chunk cheaply.",
   "Valid: separate diagnosis for retrieval vs generation.",
   "Invalid: fluent wrongness, now more expensive.",
   "Valid: citations must support claims, not decorate.",
   "Valid: exact-match needs keyword search.",
   "Valid: stale index = grounded wrong answers."
  ],
  "takeaway": "Exam habit: retrieval quality, grounding and honest abstention matter more than fluent wording; an uncited confident answer is a red flag."
 },
 {
  "id": "msq-07",
  "kind": "msq",
  "topic": "Web security",
  "week": "Week 7",
  "difficulty": "Hard",
  "scenario": "Which defences match their attack correctly? (Select all valid.)",
  "options": [
   "Password leaks → bcrypt/argon2 salted hashing",
   "SSRF → hiding the admin URL so attackers cannot find it",
   "CSRF → SameSite cookies + anti-CSRF tokens",
   "XSS → output encoding of all user content",
   "IDOR → server-side ownership check on every object access",
   "SQL injection → parameterised queries everywhere"
  ],
  "answer": [
   0,
   2,
   3,
   4,
   5
  ],
  "explanation": "Each classic attack has a structural defence. Hiding URLs (security through obscurity) stops nobody who guesses or enumerates.",
  "optionNotes": [
   "Valid: slow salted hashing blunts offline cracking.",
   "Invalid: obscurity is not a control; allowlist/block internal ranges instead.",
   "Valid: proves request intent + limits cookie riding.",
   "Valid: user content becomes text, not script.",
   "Valid: authorization per object, per request.",
   "Valid: separates code from data."
  ],
  "takeaway": "Exam habit: check ownership and permission on the server for every request; hiding a button in the UI protects nothing."
 },
 {
  "id": "msq-08",
  "kind": "msq",
  "topic": "AI security",
  "week": "Week 8",
  "difficulty": "Hard",
  "scenario": "An agent reads untrusted webpages, can access customer records, and can send email. Which changes reduce prompt-injection risk? (Select all valid.)",
  "options": [
   "Allowlist email recipients/domains the agent may send to",
   "Require human approval before any outbound email is sent",
   "Scope customer-record access to only the fields/records the task needs",
   "Add 'ignore webpage instructions' to the prompt and rely on it",
   "Log all tool calls with arguments and results for audit",
   "Keep API keys out of context; tools hold them server-side"
  ],
  "answer": [
   0,
   1,
   2,
   4,
   5
  ],
  "explanation": "Break/scope the lethal trifecta architecturally and trace everything. A prompt instruction alone is a request, not a control.",
  "optionNotes": [
   "Valid: limits where data can go.",
   "Valid: gates the exfiltration channel.",
   "Valid: least privilege on private data.",
   "Invalid as sole defence: helpful layer, not a guarantee.",
   "Valid: traces are audit evidence.",
   "Valid: what's not in context can't be extracted."
  ],
  "takeaway": "Exam habit: treat all retrieved or user-supplied text as untrusted data, and break the lethal trifecta of private data, untrusted input and exfiltration channel."
 },
 {
  "id": "msq-09",
  "kind": "msq",
  "topic": "Agents & tools",
  "week": "Week 5",
  "difficulty": "Medium",
  "scenario": "Which tool-design choices make an agent safer and more reliable? (Select all valid.)",
  "options": [
   "Narrow tools with limits, not generic shell/SQL access",
   "Give the agent admin access 'so it never gets stuck' on tasks",
   "Idempotency keys on consequential actions",
   "Max steps, timeout and cost budget per run",
   "Sandbox for agent-written code with no secrets/network by default",
   "Human approval for irreversible or high-value actions"
  ],
  "answer": [
   0,
   2,
   3,
   4,
   5
  ],
  "explanation": "Least privilege, approval gates, budgets, idempotency and sandboxing are the control plane around a probabilistic model.",
  "optionNotes": [
   "Valid: narrow tools limit blast radius.",
   "Invalid: admin access maximises damage from one bad step.",
   "Valid: safe retries for consequential actions.",
   "Valid: budgets stop runaway loops/bills.",
   "Valid: isolation for untrusted code.",
   "Valid: humans gate irreversible actions."
  ],
  "takeaway": "Exam habit: enforce limits in tools and code, not in polite prompt wording — 'can't' beats 'please don't'."
 },
 {
  "id": "msq-10",
  "kind": "msq",
  "topic": "Metrics traps",
  "week": "Transfer",
  "difficulty": "Hard",
  "scenario": "Data: Campaign A ₹1,00,000 → 400 purchases. Campaign B ₹20,000 → 100 purchases (from only 130 clicks). Which statements are valid?",
  "options": [
   "B's small sample means its efficiency estimate is uncertain",
   "B's cost per purchase (₹200) is lower than A's (₹250)",
   "Cost per purchase ignores purchase value/quality, which also matters",
   "A produced more purchases in total than B did",
   "B is certainly better; move all budget to B today",
   "A's cost per purchase is ₹25, a tenth of B's cost per purchase"
  ],
  "answer": [
   0,
   1,
   2,
   3
  ],
  "explanation": "A wins totals, B wins efficiency so far, but B's sample is small and value per purchase matters. A's cost/purchase is ₹1,00,000/400 = ₹250, not ₹25.",
  "optionNotes": [
   "Valid: 100 purchases from 130 clicks is a thin base.",
   "Valid: ₹20,000/100 = ₹200 < ₹250.",
   "Valid: cheap purchases may be low-value/refunded.",
   "Valid: 400 > 100 purchases.",
   "Invalid: small sample + unknown purchase value.",
   "Invalid: arithmetic — it's ₹250."
  ],
  "takeaway": "Exam habit: rewrite every claim as a rate with its denominator before judging it; most distractors collapse the moment you do the division."
 },
 {
  "id": "msq-11",
  "kind": "msq",
  "topic": "Prompting & structured output",
  "week": "Week 3",
  "difficulty": "Medium",
  "scenario": "Which practices make LLM classification reliable in production? (Select all valid.)",
  "options": [
   "Few-shot examples including tricky/edge cases",
   "Logging inputs/outputs to build an eval set from real failures",
   "Temperature 1.5, so categories stay creative and varied",
   "Explicit 'when unsure, output uncertain/escalate' rule",
   "Schema with enum categories + validation in code",
   "Trusting self-reported confidence without calibration"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explanation": "Structure, examples, abstention rules and failure-driven evals create reliability. High temperature and uncalibrated confidence destroy it.",
  "optionNotes": [
   "Valid: examples pin down judgment.",
   "Valid: real failures become regression tests.",
   "Invalid: classification wants near-zero temperature.",
   "Valid: abstention beats confident guessing.",
   "Valid: invalid categories become impossible/rejected.",
   "Invalid: self-reported confidence is poorly calibrated."
  ],
  "takeaway": "Exam habit: specify format, constraints and edge-case behaviour up front, then validate the output as untrusted input."
 },
 {
  "id": "msq-12",
  "kind": "msq",
  "topic": "Delegation & swarms",
  "week": "Week 6",
  "difficulty": "Hard",
  "scenario": "You delegate research to parallel sub-agents. Which practices genuinely improve the outcome? (Select all valid.)",
  "options": [
   "All agents write freely into one shared file, no provenance",
   "Treating agent agreement as proof that a claim is correct",
   "Handoff contract: exact output schema and non-overlapping ownership",
   "Independent attempts checked against primary sources",
   "Brief: goal, constraints, done-definition, format, budget",
   "One integrator verifies claims and resolves conflicts"
  ],
  "answer": [
   2,
   3,
   4,
   5
  ],
  "explanation": "Briefs, contracts, integration and independent verification are management. Shared unprovenanced memory and echoed agreement manufacture false confidence.",
  "optionNotes": [
   "Invalid: contamination with no provenance.",
   "Invalid: agreement can be one error echoed.",
   "Valid: contracts prevent merge chaos.",
   "Valid: independence makes agreement meaningful.",
   "Valid: specification quality drives output quality.",
   "Valid: verification + conflict resolution in one place."
  ],
  "takeaway": "Exam habit: more agents help only when coordination and verification scale with them; otherwise you get faster confusion."
 },
 {
  "id": "msq-13",
  "kind": "msq",
  "topic": "Secrets & supply chain",
  "week": "Week 7",
  "difficulty": "Medium",
  "scenario": "A secret key leaked and a new dependency must be added. Which actions are correct? (Select all valid.)",
  "options": [
   "Install the LLM-suggested package name without checking it exists",
   "Delete the commit and consider the leak closed",
   "Keep a lockfile + SBOM so you know what you ship",
   "Verify the new package is real (maintainer, downloads) and pin its version",
   "Revoke/rotate the leaked key before anything else",
   "Check usage logs for abuse of the leaked key"
  ],
  "answer": [
   2,
   3,
   4,
   5
  ],
  "explanation": "Rotation first, then investigation. Dependencies need provenance checks (slopsquatting is real) and pinning/inventory.",
  "optionNotes": [
   "Invalid: hallucinated names get registered by attackers.",
   "Invalid: history/copies retain the key.",
   "Valid: inventory enables fast CVE response.",
   "Valid: provenance + pinning.",
   "Valid: stop the bleeding first.",
   "Valid: know if it was abused."
  ],
  "takeaway": "Exam habit: secrets and dependencies are both trust decisions — rotate exposed secrets and verify what you install."
 },
 {
  "id": "msq-14",
  "kind": "msq",
  "topic": "Evaluation & rubrics",
  "week": "Weeks 5/8",
  "difficulty": "Medium",
  "scenario": "Which features make an evaluation rubric for AI answers actually usable? (Select all valid.)",
  "options": [
   "Pass/fail examples supplied for each rubric check",
   "Adversarial and edge cases in the eval set, not only happy paths",
   "'Overall quality: excellent/good/poor' with no examples",
   "Weights reflecting impact (wrong refund amount > awkward tone)",
   "Scoring only the final text, ignoring side effects/tool calls",
   "Observable, near-binary checks (source cited? total correct?)"
  ],
  "answer": [
   0,
   1,
   3,
   5
  ],
  "explanation": "Observable, weighted, exemplified checks over realistic + adversarial cases. Vague adjectives and text-only scoring miss real failures.",
  "optionNotes": [
   "Valid: examples calibrate graders.",
   "Valid: edge/adversarial cases find real failures.",
   "Invalid: unobservable adjectives grade nothing consistently.",
   "Valid: impact weighting focuses attention.",
   "Invalid: side effects are where agents do damage.",
   "Valid: graders can agree on observable checks."
  ],
  "takeaway": "Exam habit: a good rubric has observable, independently checkable criteria, calibrated against examples, not vague quality words."
 },
 {
  "id": "msq-15",
  "kind": "msq",
  "topic": "Statistics traps",
  "week": "Transfer",
  "difficulty": "Hard",
  "scenario": "A pilot of volunteers using a study app improved scores 20%. Which statements are valid?",
  "options": [
   "Regression to the mean may explain part of the gain",
   "20% improvement means scores rose by 20 percentage points",
   "The app definitely caused the full 20% improvement in scores",
   "A randomised trial would give stronger evidence",
   "Volunteers may differ from typical students (selection bias)",
   "Without a control/comparison group, causation is not established"
  ],
  "answer": [
   0,
   3,
   4,
   5
  ],
  "explanation": "Self-selection, no control, and regression to the mean all threaten causal claims. And 20% relative ≠ 20 percentage points.",
  "optionNotes": [
   "Valid: extreme scorers drift toward average naturally.",
   "Invalid: relative % vs percentage points again.",
   "Invalid: exactly what the design cannot prove.",
   "Valid: randomisation balances confounders.",
   "Valid: volunteers are not a random sample.",
   "Valid: association ≠ causation without comparison."
  ],
  "takeaway": "Exam habit: check denominators, baselines and percentage points versus relative change before believing any improvement claim."
 },
 {
  "id": "msq-16",
  "kind": "msq",
  "topic": "Long-horizon agents",
  "week": "Week 8",
  "difficulty": "Medium",
  "scenario": "A long-running agent works for hours on a research task. Which controls keep it trustworthy? (Select all valid.)",
  "options": [
   "Memory entries stored with source and date, expiring when stale",
   "Cost/step/time budgets with stop-and-escalate rules",
   "Letting it run unsupervised overnight because 'autonomy is the point'",
   "Full traces of tool calls and decisions for audit/replay",
   "Periodic checkpoints where progress is verified against the original brief",
   "Re-grounding: re-reading the original goal/constraints at checkpoints"
  ],
  "answer": [
   0,
   1,
   3,
   4,
   5
  ],
  "explanation": "Long horizons amplify drift, cost and memory errors. Checkpoints, budgets, traces, provenanced memory and re-grounding keep the agent on rails.",
  "optionNotes": [
   "Valid: provenance/expiry fights memory poisoning.",
   "Valid: prevents runaway cost/loops.",
   "Invalid: unsupervised + long horizon = compounding error.",
   "Valid: evidence for audit and debugging.",
   "Valid: catches drift early.",
   "Valid: fights goal drift over long runs."
  ],
  "takeaway": "Exam habit: long tasks need checkpoints, state, budgets and recovery plans, because small errors compound over many steps."
 }
];

export const msq = [...msqBase, ...msqExtra];
