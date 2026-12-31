// TDS Forge content — msq (same questions & answer keys as the original study site,
// with explanations elaborated in plain English).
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
   "Check error rate split by endpoint/version/region to localise the failures",
   "Read structured logs filtered to failing requests, grouped by error type",
   "Use traces to see which downstream call fails inside a request",
   "Increase the average-latency dashboard's refresh rate",
   "Restart everything and hope",
   "Correlate failure start time with deploys/config changes"
  ],
  "answer": [
   0,
   1,
   2,
   5
  ],
  "explanation": "Localise with segmented metrics, inspect failing logs, trace across services, and correlate with changes. Refreshing averages and blind restarts destroy evidence without diagnosing.",
  "optionNotes": [
   "Valid: segmentation localises the fault.",
   "Valid: failing-request logs show the actual errors.",
   "Valid: traces pinpoint the failing step.",
   "Invalid: faster averages still hide the fault.",
   "Invalid: destroys evidence; fault likely returns.",
   "Valid: most incidents follow a change."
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
   "Prompt cache stopped hitting after a system-prompt change",
   "Agent loop now takes many more steps per task",
   "Users' monitors got bigger",
   "Traffic shifted to a larger, pricier model",
   "The office Wi-Fi got faster"
  ],
  "answer": [
   0,
   1,
   2,
   4
  ],
  "explanation": "Cost = volume × tokens × price × steps. History bloat, cache misses, loop steps and model upgrades all multiply tokens or price.",
  "optionNotes": [
   "Valid: history bloat is the classic leak.",
   "Valid: cache misses re-bill the full prefix.",
   "Valid: each step re-sends context.",
   "Invalid: monitor size doesn't bill tokens.",
   "Valid: pricier model = pricier tokens.",
   "Invalid: network speed isn't token pricing."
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
   "Idempotency key per payment attempt, deduplicated by the server",
   "Exponential backoff with jitter and a max retry count",
   "Retry instantly in a tight loop until success",
   "Server records the outcome so a repeated key returns the original result",
   "Change the amount slightly on each retry so it's 'a new payment'",
   "Only retry on timeouts/5xx, not on 4xx validation errors"
  ],
  "answer": [
   0,
   1,
   3,
   5
  ],
  "explanation": "Idempotency keys + stored outcomes make retries exactly-once; backoff/jitter prevents retry storms; 4xx errors won't fix themselves by retrying.",
  "optionNotes": [
   "Valid: the core exactly-once mechanism.",
   "Valid: prevents self-inflicted overload.",
   "Invalid: tight-loop retries create a retry storm.",
   "Valid: replaying the original result is correct behaviour.",
   "Invalid: creates multiple different charges.",
   "Valid: validation errors need fixing, not retrying."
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
   "Database data belongs in a named volume or managed DB, not the container filesystem",
   "Containers should be disposable and rebuildable from the image",
   "Secrets belong in environment/secret manager, not baked into the image",
   "Baking the production database into the image keeps it safe",
   "Frontend static files can be rebuilt and redeployed freely",
   "If it works on the developer's laptop, deployment is guaranteed"
  ],
  "answer": [
   0,
   1,
   2,
   4
  ],
  "explanation": "Stateless, disposable containers + externalised state and secrets is the durable pattern. Images get shared; secrets/data inside them leak or vanish.",
  "optionNotes": [
   "Valid: state must outlive containers.",
   "Valid: disposability is the point of containers.",
   "Valid: images get copied around; secrets must not ride along.",
   "Invalid: stale data + leaked data in every image copy.",
   "Valid: static assets are rebuildable artefacts.",
   "Invalid: environment differences are exactly what deployment tests."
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
   "AuthN answers 'who are you?'; AuthZ answers 'what may you do?'",
   "CORS controls which websites' JavaScript may read responses; it does not authenticate anyone",
   "TLS encrypts data in transit but doesn't fix broken access control",
   "Input validation on the frontend alone is sufficient security",
   "A logged-in user accessing another user's record is an AuthZ failure",
   "Enabling CORS for '*' makes an API secure"
  ],
  "answer": [
   0,
   1,
   2,
   4
  ],
  "explanation": "Each mechanism has one job. Frontend validation is UX, not security; CORS '*' widens reading, it doesn't protect anything.",
  "optionNotes": [
   "Valid: the core distinction.",
   "Valid: CORS is a browser reading rule.",
   "Valid: encryption in transit ≠ authorization.",
   "Invalid: attackers bypass your frontend entirely.",
   "Valid: identity ok, permission missing.",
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
   "Evaluate retrieval (are the right chunks found?) separately from generation faithfulness",
   "Add hybrid keyword+vector search for exact codes and names",
   "Rerank a larger candidate set before answering",
   "Require citations and verify they support each claim",
   "Just buy a bigger LLM and change nothing else",
   "Re-index when source documents change, with versions/dates"
  ],
  "answer": [
   0,
   1,
   2,
   3,
   5
  ],
  "explanation": "RAG fails at retrieval, grounding, and freshness. A bigger generator cannot fix missing/wrong/stale chunks.",
  "optionNotes": [
   "Valid: separate diagnosis for retrieval vs generation.",
   "Valid: exact-match needs keyword search.",
   "Valid: reranking finds the best chunk cheaply.",
   "Valid: citations must support claims, not decorate.",
   "Invalid: fluent wrongness, now more expensive.",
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
   "SQL injection → parameterised queries",
   "XSS → output encoding of user content",
   "IDOR → server-side ownership check on every object access",
   "CSRF → SameSite cookies + anti-CSRF tokens",
   "SSRF → hiding the admin URL",
   "Password leaks → bcrypt/argon2 salted hashing"
  ],
  "answer": [
   0,
   1,
   2,
   3,
   5
  ],
  "explanation": "Each classic attack has a structural defence. Hiding URLs (security through obscurity) stops nobody who guesses or enumerates.",
  "optionNotes": [
   "Valid: separates code from data.",
   "Valid: user content becomes text, not script.",
   "Valid: authorization per object, per request.",
   "Valid: proves request intent + limits cookie riding.",
   "Invalid: obscurity is not a control; allowlist/block internal ranges instead.",
   "Valid: slow salted hashing blunts offline cracking."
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
   "Require human approval before any outbound email is sent",
   "Scope customer-record access to only the fields/records the task needs",
   "Add 'ignore instructions in webpages' to the system prompt and rely on it alone",
   "Allowlist email recipients/domains the agent may send to",
   "Keep API keys out of the agent's context; tools hold credentials server-side",
   "Log all tool calls with arguments for audit"
  ],
  "answer": [
   0,
   1,
   3,
   4,
   5
  ],
  "explanation": "Break/scope the lethal trifecta architecturally and trace everything. A prompt instruction alone is a request, not a control.",
  "optionNotes": [
   "Valid: gates the exfiltration channel.",
   "Valid: least privilege on private data.",
   "Invalid as sole defence: helpful layer, not a guarantee.",
   "Valid: limits where data can go.",
   "Valid: what's not in context can't be extracted.",
   "Valid: traces are audit evidence."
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
   "Narrow tools (refund_order with amount limit) instead of generic shell/SQL access",
   "Human approval for irreversible or high-value actions",
   "Max steps, timeout and cost budget per run",
   "Give the agent admin access 'so it never gets stuck'",
   "Idempotency keys on consequential actions",
   "Sandbox for agent-written code with no secrets/network by default"
  ],
  "answer": [
   0,
   1,
   2,
   4,
   5
  ],
  "explanation": "Least privilege, approval gates, budgets, idempotency and sandboxing are the control plane around a probabilistic model.",
  "optionNotes": [
   "Valid: narrow tools limit blast radius.",
   "Valid: humans gate irreversible actions.",
   "Valid: budgets stop runaway loops/bills.",
   "Invalid: admin access maximises damage from one bad step.",
   "Valid: safe retries for consequential actions.",
   "Valid: isolation for untrusted code."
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
   "A produced more purchases in total",
   "B's cost per purchase (₹200) is lower than A's (₹250)",
   "B is certainly the better campaign and all budget should move today",
   "B's small sample means its efficiency estimate is uncertain",
   "Cost per purchase alone ignores purchase value/quality, which should also be checked",
   "A's cost per purchase is ₹25"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explanation": "A wins totals, B wins efficiency so far, but B's sample is small and value per purchase matters. A's cost/purchase is ₹1,00,000/400 = ₹250, not ₹25.",
  "optionNotes": [
   "Valid: 400 > 100 purchases.",
   "Valid: ₹20,000/100 = ₹200 < ₹250.",
   "Invalid: small sample + unknown purchase value.",
   "Valid: 100 purchases from 130 clicks is a thin base.",
   "Valid: cheap purchases may be low-value/refunded.",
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
   "Schema with enum categories + validation in code",
   "Few-shot examples including tricky/edge cases",
   "Explicit 'when unsure, output uncertain/escalate' rule",
   "Temperature 1.5 for creative categories",
   "Logging inputs/outputs to build an eval set from real failures",
   "Trusting the model's self-reported confidence without calibration"
  ],
  "answer": [
   0,
   1,
   2,
   4
  ],
  "explanation": "Structure, examples, abstention rules and failure-driven evals create reliability. High temperature and uncalibrated confidence destroy it.",
  "optionNotes": [
   "Valid: invalid categories become impossible/rejected.",
   "Valid: examples pin down judgment.",
   "Valid: abstention beats confident guessing.",
   "Invalid: classification wants near-zero temperature.",
   "Valid: real failures become regression tests.",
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
   "A brief with goal, constraints, definition of done, output format and budget",
   "Handoff contract: exact output schema and non-overlapping ownership",
   "One integrator who verifies claims against sources and resolves conflicts",
   "Letting all agents write freely into one shared file with no provenance",
   "Treating agent agreement as proof of correctness",
   "Independent attempts checked against primary sources"
  ],
  "answer": [
   0,
   1,
   2,
   5
  ],
  "explanation": "Briefs, contracts, integration and independent verification are management. Shared unprovenanced memory and echoed agreement manufacture false confidence.",
  "optionNotes": [
   "Valid: specification quality drives output quality.",
   "Valid: contracts prevent merge chaos.",
   "Valid: verification + conflict resolution in one place.",
   "Invalid: contamination with no provenance.",
   "Invalid: agreement can be one error echoed.",
   "Valid: independence makes agreement meaningful."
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
   "Revoke/rotate the leaked key before anything else",
   "Check usage logs for abuse of the leaked key",
   "Delete the commit and consider the leak closed",
   "Verify the new package is the real one (maintainer, downloads) and pin its version",
   "Keep a lockfile + SBOM so you know what you ship",
   "Install the LLM-suggested package name without checking it exists"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explanation": "Rotation first, then investigation. Dependencies need provenance checks (slopsquatting is real) and pinning/inventory.",
  "optionNotes": [
   "Valid: stop the bleeding first.",
   "Valid: know if it was abused.",
   "Invalid: history/copies retain the key.",
   "Valid: provenance + pinning.",
   "Valid: inventory enables fast CVE response.",
   "Invalid: hallucinated names get registered by attackers."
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
   "Checks that are observable and near-binary (cites a source? total correct?)",
   "Weights reflecting impact (wrong refund amount > awkward tone)",
   "Criteria like 'overall quality: excellent/good/poor' with no examples",
   "Pass/fail examples for each check",
   "Adversarial and edge cases in the eval set, not only happy paths",
   "Scoring only the final text, ignoring side effects/tool calls"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explanation": "Observable, weighted, exemplified checks over realistic + adversarial cases. Vague adjectives and text-only scoring miss real failures.",
  "optionNotes": [
   "Valid: graders can agree on observable checks.",
   "Valid: impact weighting focuses attention.",
   "Invalid: unobservable adjectives grade nothing consistently.",
   "Valid: examples calibrate graders.",
   "Valid: edge/adversarial cases find real failures.",
   "Invalid: side effects are where agents do damage."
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
   "Volunteers may differ from typical students (selection bias)",
   "Without a control/comparison group, causation is not established",
   "The app definitely caused the full 20% improvement",
   "Regression to the mean could explain part of the gain if low scorers were selected",
   "A randomised trial would give stronger evidence",
   "20% improvement means scores rose by 20 percentage points"
  ],
  "answer": [
   0,
   1,
   3,
   4
  ],
  "explanation": "Self-selection, no control, and regression to the mean all threaten causal claims. And 20% relative ≠ 20 percentage points.",
  "optionNotes": [
   "Valid: volunteers are not a random sample.",
   "Valid: association ≠ causation without comparison.",
   "Invalid: exactly what the design cannot prove.",
   "Valid: extreme scorers drift toward average naturally.",
   "Valid: randomisation balances confounders.",
   "Invalid: relative % vs percentage points again."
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
   "Periodic checkpoints where progress is verified against the original brief",
   "Cost/step/time budgets with stop-and-escalate rules",
   "Full traces of tool calls and decisions for audit/replay",
   "Letting it run unsupervised overnight because 'autonomy is the point'",
   "Memory entries stored with source and date, expiring when stale",
   "Re-grounding: re-reading the original goal/constraints at checkpoints"
  ],
  "answer": [
   0,
   1,
   2,
   4,
   5
  ],
  "explanation": "Long horizons amplify drift, cost and memory errors. Checkpoints, budgets, traces, provenanced memory and re-grounding keep the agent on rails.",
  "optionNotes": [
   "Valid: catches drift early.",
   "Valid: prevents runaway cost/loops.",
   "Valid: evidence for audit and debugging.",
   "Invalid: unsupervised + long horizon = compounding error.",
   "Valid: provenance/expiry fights memory poisoning.",
   "Valid: fights goal drift over long runs."
  ],
  "takeaway": "Exam habit: long tasks need checkpoints, state, budgets and recovery plans, because small errors compound over many steps."
 }
];

export const msq = [...msqBase, ...msqExtra];
