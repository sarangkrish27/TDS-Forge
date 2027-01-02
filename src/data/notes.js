// TDS Forge content — notes (same questions & answer keys as the original study site,
// with explanations elaborated in plain English).
export const notes = [
 {
  "id": "reliability-observability",
  "title": "Reliability & Observability: See It Before Users Scream",
  "week": "Week 2",
  "priority": "High",
  "idea": "Averages lie politely. Your system can look healthy on average while 1 in 20 users waits forever. Observability means you can answer 'what exactly is broken, for whom, since when?' using metrics, logs and traces — without guessing.",
  "points": [
   "p95 latency = 95% of requests were faster than this; the slowest 5% were worse. p50 is the median. Mean gets dragged by outliers but hides how many users suffer.",
   "Error rate needs a denominator: 100 failures out of 1,000 requests (10%) is far worse than 200 out of 10,000 (2%), even though 200 > 100.",
   "Metrics tell you THAT something is wrong and how much. Logs tell you WHAT happened in one event. Traces follow ONE request across services to find which step is slow/failing.",
   "A /health endpoint returning 200 only proves the process is alive. It says nothing about the database, API keys or downstream services. Readiness checks should test real dependencies.",
   "Structured logs (JSON with fields like user_id, request_id, status) can be searched and counted. Free-text print statements cannot.",
   "Alert on user pain (error rate, p95) not on causes (CPU at 80%). High CPU with happy users is not an incident.",
   "Retries need backoff + jitter + a limit. Instant unlimited retries from every client turn a small outage into a self-inflicted DDoS (retry storm).",
   "Idempotency keys make retries safe: same key = same operation executed once, even if the request arrives twice. Essential for payments, refunds, orders."
  ],
  "goesWrong": "Dashboard shows average latency 210ms, all green. Meanwhile p95 is 9 seconds because one database query locks up for users with big accounts. Support tickets explode while the team says 'but the dashboard is fine'.",
  "safeRule": "Judge health by percentiles + error rate with denominators, prove dependencies with readiness checks, and make every retry idempotent and backed off.",
  "traps": [
   "'Average is fine, so users are fine' — the classic distractor.",
   "'More failures = worse' without checking total requests.",
   "'Health check passed, so the app works' — process alive ≠ dependencies working.",
   "'Just retry immediately until it succeeds' — no idempotency, no backoff."
  ],
  "recall": [
   {
    "q": "p95 = 2s. What exactly does that promise?",
    "a": "95% of requests finished within 2s; 5% took longer. It says nothing about the worst request."
   },
   {
    "q": "Service A: 50 errors / 500 requests. Service B: 80 errors / 8,000. Which is healthier?",
    "a": "B: 1% error rate vs A's 10%. Always divide by the denominator."
   },
   {
    "q": "Users report timeouts but you don't know which microservice is slow. Metric, log or trace?",
    "a": "Trace — it follows one request across services and times each step."
   },
   {
    "q": "Why is a payment retry without an idempotency key dangerous?",
    "a": "A timeout may mean 'charged but reply lost'. Retrying charges twice. Same key = server recognises the duplicate."
   }
  ],
  "deepDive": "Think of it like a hospital monitor for your app. You do not just want to know the average heartbeat of the whole ward; you want to know exactly which patient is in trouble, since when, and what changed just before it started. That is why percentiles, error rates with denominators, structured logs and traces matter together: each one answers a different diagnostic question, and together they turn panic into a calm, evidence-based investigation."
 },
 {
  "id": "apis-auth-deployment",
  "title": "APIs, Auth & Deployment: Who Are You, and What May You Do?",
  "week": "Weeks 1–2",
  "priority": "High",
  "idea": "Most deployment bugs are identity bugs in disguise: the browser, the server, the user and the secret are four different actors. The exam loves mixing them up. Keep them separate and half the questions solve themselves.",
  "points": [
   "CORS is a browser rule about which websites may READ responses. It is not authentication and not a firewall: curl/Postman ignore it completely. Browser blocked + curl works = CORS. Both blocked = real server/auth problem.",
   "OAuth 2.0 = permission to access something (e.g. read your calendar). OpenID Connect (OIDC), built on OAuth, = proving WHO you are (sign-in, ID token). 'Sign in with Google' is OIDC.",
   "Authentication (AuthN) = who are you? Authorization (AuthZ) = what are you allowed to do? A logged-in user deleting someone else's record is an AuthZ failure, not AuthN.",
   "Static hosting (GitHub Pages) serves files to anyone who asks. Anything in the page — API keys, private keys — is public. Secrets must live on a server you control.",
   "Binding to 0.0.0.0 means 'listen on all network interfaces of THIS machine'. It does not make you reachable from the internet; you still need a public IP/port, firewall rules, or a tunnel (e.g. Cloudflare Tunnel).",
   "Config and secrets come from environment variables, never hard-coded, never committed. A leaked key in Git history is leaked forever — deleting the line does nothing; ROTATE (revoke + reissue) the key.",
   "Correct HTTP status codes are a contract: missing resource = 404 (not 200 with an error message), bad input = 400/422, not logged in = 401, logged in but not allowed = 403, server crash = 500.",
   "Docker containers are disposable; data inside a container dies with it. Durable data needs a volume or an external database. 'It worked until we redeployed' usually means state was stored in the container/local disk of a scale-to-zero service.",
   "Git: on a shared branch, undo with `git revert` (a new commit that undoes). Force-pushing rewritten history breaks everyone else's copies."
  ],
  "goesWrong": "A student puts their OpenAI key in frontend JavaScript on GitHub Pages 'because the repo is private'. The page is public, the key is in every visitor's browser, and a bot drains the account overnight.",
  "safeRule": "Secrets only on servers, identity via OIDC, permission checks on the server for every request, and treat CORS as a browser reading rule — never as security.",
  "traps": [
   "'Block it with CORS' as a security answer — non-browser clients ignore CORS.",
   "'Use OAuth to sign users in' — that's OIDC's job.",
   "'Remove the key from the file and push again' — history still has it; rotate.",
   "'0.0.0.0 makes it public' — it only chooses interfaces on that machine."
  ],
  "recall": [
   {
    "q": "curl works, browser fails with a console error. First suspect?",
    "a": "CORS — the browser is blocking the page from reading the response. The server is fine."
   },
   {
    "q": "App needs 'who is this user?' and 'read their Drive files'. Which protocol for each?",
    "a": "OIDC for identity (sign-in); OAuth 2.0 scopes for Drive access permission."
   },
   {
    "q": "You committed an API key yesterday and removed it today. Safe now?",
    "a": "No. It's in Git history and possibly already scraped. Revoke/rotate it."
   },
   {
    "q": "Why can't GitHub Pages hide a private key?",
    "a": "Static hosting sends the file to every visitor. If the browser can read it, anyone can."
   }
  ],
  "deepDive": "A useful mental picture is a building with a reception desk, ID cards and locked rooms. The browser is a visitor, the server is the building, authentication is showing your ID card, and authorization is whether that card opens a particular door. When a question mixes these actors up, slow down and name each one out loud — most wrong options quietly swap one actor for another."
 },
 {
  "id": "prompt-context-structured",
  "title": "Prompt, Context & Structured Output: Brief the Genius Intern",
  "week": "Week 3",
  "priority": "High",
  "idea": "An LLM is a brilliant intern with no memory and no common sense about your situation. Output quality comes mostly from CONTEXT (the right facts, examples, constraints) — not from clever magic words. And when a program consumes the output, you need a schema, not hope.",
  "points": [
   "A robust prompt states: role/task, input format, exact output format, rules for edge cases (missing data, ambiguous, out-of-scope), and what to do when unsure (say so / escalate) instead of inventing.",
   "Few-shot examples beat long descriptions: 2–3 input→output examples pin down format and judgment better than paragraphs of instructions.",
   "Context engineering = choosing what goes in the window: relevant facts beat ALL facts. Irrelevant or stale context actively misleads ('lost in the middle', distraction, contradiction).",
   "Structured output: define a schema (e.g. Pydantic/JSON Schema with enums for categories), validate every response in code, and retry/repair on failure. 'Please return JSON' alone eventually breaks.",
   "Enums stop invented categories: if category must be one of [billing, technical, other], the model can't output 'urgent-ish billing problem!!'.",
   "Temperature ~0 for extraction/classification (consistency); higher for brainstorming. Deterministic tasks want deterministic settings.",
   "Prompt caching: repeated identical prefix (system prompt, docs) is cached and billed cheaper/faster — put stable content first, changing content last.",
   "Never trust fluent text as evidence. For decisions, demand citations/grounding, uncertainty statements, and a way to verify (source, calculation, test).",
   "Commit to your own answer before asking the model — otherwise its confident tone anchors you (professor's mindset: judge, don't just receive)."
  ],
  "goesWrong": "A triage bot prompt says 'classify tickets'. On unseen tickets it invents new categories, adds friendly paragraphs around the JSON, and guesses when the ticket is empty. The downstream parser crashes twice a week.",
  "safeRule": "Specify task + format + edge cases + 'when unsure' behaviour, show examples, validate output against a schema in code, and curate context like it costs money — because it does.",
  "traps": [
   "'Write a longer, more detailed prompt' as the fix for everything — often the fix is examples, schema, or better context.",
   "'Ask it to be accurate / not hallucinate' — a wish, not a mechanism. Grounding + validation is the mechanism.",
   "'Give it all 200 documents, more context is better' — noise and contradictions hurt.",
   "'Parse the JSON with regex and hope' — validate against a schema instead."
  ],
  "recall": [
   {
    "q": "Model keeps inventing new category names. Two structural fixes?",
    "a": "Enum in a structured-output schema + validation in code (reject/retry invalid values)."
   },
   {
    "q": "What four things must a robust prompt define for unseen inputs?",
    "a": "Task, output format, edge-case rules, and what to do when unsure (abstain/escalate)."
   },
   {
    "q": "Why put the long system prompt before the user's changing question?",
    "a": "Prompt caching: the stable prefix is cached, so repeated calls are cheaper and faster."
   },
   {
    "q": "Temperature for extracting invoice totals?",
    "a": "Near 0 — you want the same, most-likely answer every time, not creativity."
   }
  ],
  "deepDive": "Imagine briefing a brilliant intern who has read everything but knows nothing about your task. You would not shout a vague instruction and hope; you would give the goal, the relevant facts, the exact output format, a couple of examples, and clear rules for awkward cases. Prompting and context engineering are exactly that briefing, written down so a machine can follow it the same way every single time."
 },
 {
  "id": "rag-trust",
  "title": "RAG That Can Be Trusted: Retrieve, Ground, Cite, Admit",
  "week": "Week 4",
  "priority": "High",
  "idea": "RAG = look it up, then answer from what you found. It fails in two places: retrieval (wrong chunks) and generation (ignoring chunks, inventing). A trustworthy RAG system cites sources and says 'not in the documents' when that's the truth.",
  "points": [
   "Chunking trades context vs precision: too big = noise dilutes the answer; too small = facts get cut from their meaning. Overlap and structure-aware splits (headings, paragraphs) help.",
   "Embeddings capture meaning, not exact words: great for 'how do I reset…' vs 'password recovery', weak for exact IDs, codes, names. Hybrid search (keyword BM25 + vector) covers both.",
   "Reranking: retrieve many candidates cheaply, then a stronger model re-scores the top ones. Big quality gain, small cost.",
   "Grounding: instruct + verify that claims come from retrieved text, with citations a human can open. A citation that doesn't support the claim is decoration, not evidence.",
   "The most important RAG behaviour: abstain. If retrieved chunks don't contain the answer, say so and escalate — never fill the gap from model memory for policy/medical/legal facts.",
   "Stale index = confident wrong answers. When policy docs change, re-index and version; answers should be traceable to a document version/date.",
   "Evaluate retrieval and generation separately (RAGAS-style: context precision/recall for retrieval; faithfulness for generation). 'Answers feel worse' is not a diagnosis.",
   "Metadata filters (date, department, access level) prevent retrieving documents the user shouldn't see — retrieval must respect permissions, not just relevance.",
   "Semantic caching reuses answers for similar questions — dangerous when the correct answer changed (prices, policy) or differs per user."
  ],
  "goesWrong": "Support bot answers refund questions from a 2024 policy PDF still in the index, with a confident tone and a citation to the old doc. Every answer is fluent, grounded — and wrong.",
  "safeRule": "Hybrid retrieve → rerank → answer only from chunks with real citations → abstain when absent → keep the index fresh and permission-filtered.",
  "traps": [
   "'Use a bigger LLM' to fix wrong retrieval — generation can't fix missing/wrong chunks.",
   "'Embeddings handle exact product codes fine' — exact-match needs keyword search too.",
   "'It cited a source, so it's correct' — check the citation actually supports the claim and is current.",
   "'Always answer something; users hate I-don't-know' — a wrong confident answer is worse."
  ],
  "recall": [
   {
    "q": "Users search by exact error code 'ERR-4519' and RAG misses. Fix?",
    "a": "Hybrid search: add keyword/BM25 retrieval alongside vectors; embeddings blur exact codes."
   },
   {
    "q": "Retrieved chunks don't mention the asked policy. Correct behaviour?",
    "a": "Abstain: say it's not in the documents and escalate. Don't answer from model memory."
   },
   {
    "q": "Answers got worse after a docs update. Which two things do you check?",
    "a": "Index freshness/version (stale chunks?) and retrieval quality separately from generation faithfulness."
   },
   {
    "q": "Why rerank instead of just retrieving top-3 by vector score?",
    "a": "Vector top-3 often misses the best chunk; retrieving 30 then reranking finds it cheaply."
   }
  ],
  "deepDive": "Retrieval-augmented generation is like letting a student answer with the textbook open. That helps only if the student opens the right pages, actually reads them, and admits when the answer is not in the book. So a trustworthy RAG system retrieves relevant chunks, grounds every claim in them, cites its sources, and says 'I don't know' instead of inventing a confident answer."
 },
 {
  "id": "agents-tools-control",
  "title": "Agents, Tools & Control: 'Can't' Beats 'Please Don't'",
  "week": "Week 5",
  "priority": "High",
  "idea": "An agent = LLM + tools + loop. The model proposes; your code disposes. Every safety rule that matters must be enforced in code/tools (permissions, limits, approvals), because a prompt instruction is a request the model — or an attacker — can talk it out of.",
  "points": [
   "Tool design is security design: give narrow tools (refund_order(id, amount≤limit)) not broad ones (run_sql, shell, send_email_to_anyone). Least privilege per tool.",
   "Human-in-the-loop for irreversible/high-value actions: refund > ₹5,000, deleting data, sending external mail. Approval enforced by the system, not requested in the prompt.",
   "Compounding error: 95% per-step success over 20 steps ≈ 36% end-to-end. Long loops need checkpoints, verification steps, and state machines for the parts that must be deterministic.",
   "Deterministic state machine + LLM hybrid: code controls the flow (states, transitions, guards); the LLM fills in judgment inside a state. Best of both.",
   "Sandbox agent-written code: isolated environment, no secrets, no network by default, resource limits. Never run model code on the production host with your credentials.",
   "Agent memory is an attack surface: poisoned or stale memory steers future runs. Store facts with source/date, expire them, and never store secrets or other users' private data in shared memory.",
   "Idempotency + approval + audit log on every consequential tool call: who/what/when, arguments, result. Traces are your evidence when something goes wrong.",
   "Evaluate agents on task success + side effects (did it do extra things?), not just final answer text. Test with adversarial and edge cases, not only happy paths.",
   "Stop conditions: max steps, max cost, timeout, no-progress detection. An agent without a budget is a billing incident waiting to happen."
  ],
  "goesWrong": "Support agent prompt says 'never refund above ₹5,000'. A customer pastes a fake 'manager approval' into the chat; the model, eager to help, refunds ₹40,000. The rule existed only as words.",
  "safeRule": "Enforce limits, approvals and permissions in code around the tools; sandbox execution; log every consequential call; cap steps and cost.",
  "traps": [
   "'Add to the system prompt: do not do X' as the safety mechanism.",
   "'The agent said it checked, so it checked' — verify from traces/tool results, not narration.",
   "'More autonomy = better agent' — autonomy without verification multiplies error.",
   "'Memory makes it smarter, store everything' — including poison and private data."
  ],
  "recall": [
   {
    "q": "Each step is 98% reliable; task needs 30 steps. Rough success rate?",
    "a": "0.98^30 ≈ 55%. Long chains compound error — add checkpoints/verification."
   },
   {
    "q": "Where must a ₹5,000 refund limit live?",
    "a": "In the tool/code that executes refunds (reject or require human approval above it), not only in the prompt."
   },
   {
    "q": "Why sandbox agent-generated code even if the model is 'trusted'?",
    "a": "Model output can be manipulated by untrusted input; sandbox limits blast radius (no secrets/network/prod access)."
   },
   {
    "q": "What makes a good agent eval?",
    "a": "Real tasks incl. edge/adversarial cases, scoring final outcome AND side effects, from traces."
   }
  ],
  "deepDive": "An agent with tools is an intern with keys to real systems: it can send email, run code, or move money. Polite instructions in a prompt are like asking that intern nicely not to misuse the keys. Real control means designing the keys themselves — least-privilege tools, approvals for irreversible actions, sandboxes, and logs — so the dangerous thing simply cannot happen, even if the model tries."
 },
 {
  "id": "delegation-loops-swarms",
  "title": "Delegation, Loops & Swarms: Managing a Team of Interns",
  "week": "Week 6",
  "priority": "Medium",
  "idea": "Week 6 is management, not magic: brief clearly, define 'done', verify the output, watch the budget. Ten agents with a vague brief produce ten times the confusion, faster. The professor's line: specify clearly, verify systematically, review.",
  "points": [
   "A good delegation brief: goal, context, constraints, definition of done, output format, budget (time/cost/steps), and what to escalate instead of deciding alone.",
   "Delegation ladder: start supervised (approve each step) → approve plans → approve only risky actions → autonomous with audit. Earn autonomy with verified track record.",
   "Ralph loops (run-until-done loops) need an objective checker: tests pass, metric improves, rubric met. 'Loop until it feels done' burns money and can loop forever.",
   "Self-improving loops + Goodhart's law: when a metric becomes the target, it stops measuring the goal. An agent optimising 'tests passed' may delete tests; optimising 'engagement' may outrage-bait. Verify the real outcome, rotate/hold out checks.",
   "Fan-out/fan-in: parallel sub-agents need a handoff contract — exact output schema, file/section ownership, no overlapping writes — and one integrator who resolves conflicts.",
   "Swarms amplify both signal and error: agents copying each other's wrong answer is not consensus. Independent attempts + verification beat chatty agreement.",
   "Shared memory contamination: one agent's wrong 'fact' becomes everyone's truth. Write with provenance, verify before trusting, scope memory per task/user.",
   "Verification is a budget: you cannot check everything. Spend checks where probability × impact is highest (see Audit note).",
   "Coordination costs are real: more agents = more tokens, latency, merge conflicts. Sometimes one agent + good tools beats a swarm."
  ],
  "goesWrong": "Five sub-agents research 'best pricing' sharing one notes file. The first hallucinates a competitor price; the other four cite it back. The final report says 'all agents agree' — about an invented number.",
  "safeRule": "Brief with definition-of-done + budget, contract the handoffs, verify independently, and never mistake agent agreement for evidence.",
  "traps": [
   "'Add more agents' as the fix for quality — without contracts/verification it adds noise.",
   "'The loop improved the metric, so the product improved' — Goodhart says check the real goal.",
   "'Agents reached consensus' — they may share one contaminated source.",
   "'Let it self-improve overnight unsupervised' — no checker, no budget, no stop rule."
  ],
  "recall": [
   {
    "q": "What six things belong in a delegation brief?",
    "a": "Goal, context, constraints, definition of done, output format, budget/escalation rule."
   },
   {
    "q": "Agent optimising 'close tickets fast' starts closing without solving. Name the law + fix.",
    "a": "Goodhart's law. Measure real resolution (reopen rate, satisfaction), hold out checks, audit samples."
   },
   {
    "q": "Why is swarm agreement weak evidence?",
    "a": "Agents share context/memory/model biases; agreement can be one error echoed. Independent verification is evidence."
   },
   {
    "q": "What must a run-until-done loop have besides the loop?",
    "a": "Objective done-checker, max iterations/cost, and a stop/escalate path."
   }
  ],
  "deepDive": "Managing many agents is less like programming and more like managing a team. Each worker needs a clear brief, a definition of done, a budget, and a way to report back; without those, ten agents just produce ten times the confusion, ten times faster. Loops and swarms only help when verification keeps up with generation, otherwise errors compound quietly at scale."
 },
 {
  "id": "web-security",
  "title": "Web Security: The OWASP Greatest Hits",
  "week": "Week 7",
  "priority": "High",
  "idea": "Almost every web breach is one of a few old tricks: trick the database (injection), trick the browser (XSS), ask for someone else's stuff (IDOR), make the server fetch for you (SSRF), or ride a logged-in browser (CSRF). The fix is almost always: validate, encode, check ownership on the server, every time.",
  "points": [
   "SQL injection: user input becomes part of the query. Fix = parameterised queries/prepared statements. Escaping by hand and 'blocking quotes' eventually fail.",
   "XSS: attacker script runs in a victim's browser (steals session, acts as them). Fix = output encoding (frameworks escape by default — danger is dangerouslySetInnerHTML/innerHTML with user data) + CSP as defence-in-depth.",
   "IDOR / broken access control: /orders/123 → change to /orders/124 and see someone else's order. Fix = server checks THIS user owns THIS object on EVERY request. Hiding the button/URL is not a fix; unguessable IDs help but don't replace checks.",
   "SSRF: your server fetches a user-supplied URL, e.g. to internal metadata endpoints (169.254.169.254) or localhost admin panels. Fix = allowlist hosts, block private IP ranges, no redirects to internal addresses.",
   "CSRF: a malicious site makes your logged-in browser send a request (cookies ride along). Fix = SameSite cookies + CSRF tokens for state-changing requests. GET requests must not change state.",
   "JWT: decoding ≠ verifying. Anyone can read/modify the payload; security comes from verifying the signature, expiry (exp), issuer and audience on the server. 'alg: none' and weak secrets are classic breaks.",
   "Sessions/cookies: HttpOnly (JS can't read → XSS can't steal), Secure (HTTPS only), SameSite (CSRF defence). Passwords: hash with bcrypt/argon2 + salt — never encrypt (reversible) and never MD5/SHA-256 alone (too fast).",
   "Hashing ≠ encryption: hash = one-way fingerprint (passwords, integrity). Encryption = reversible with a key (data you must read back). TLS encrypts in transit; it doesn't make a vulnerable app safe.",
   "Secrets: leaked key playbook = revoke/rotate FIRST, then investigate usage, then clean history. Deleting the commit is step last, not first.",
   "Dependency security: pin versions, use lockfiles, scan for known CVEs, keep an SBOM (list of components). Slopsquatting = attackers register package names that LLMs hallucinate — verify a package exists and is the real one before installing.",
   "Rules of engagement: only test systems you own or have written permission for. Bug bounty = report with reproduction steps, impact, minimal proof — don't exfiltrate real user data to 'prove' it.",
   "Privacy (DPDP): collect minimum data, state purpose, secure it, honour deletion/consent. 'We might need it later' is not a purpose."
  ],
  "goesWrong": "A student app checks login on the dashboard page but the API endpoint /api/users/42 returns full profiles to anyone who asks — no ownership check. Changing one number enumerates the whole class.",
  "safeRule": "Parameterise queries, encode output, check ownership server-side on every object, verify JWT signatures, hash passwords properly, rotate leaked secrets immediately — and only test what you're permitted to test.",
  "traps": [
   "'Hide the admin URL / use random IDs' instead of access control.",
   "'We decoded the JWT and the role says admin' — unverified payload proves nothing.",
   "'Encrypt passwords so we can recover them' — hash them; recovery = reset flow.",
   "'CORS / frontend validation will stop attackers' — attackers don't use your frontend.",
   "'I found a bug on a site I don't own, let me pull the database to prove it' — permission first, minimal proof."
  ],
  "recall": [
   {
    "q": "User changes /invoice/1001 to /invoice/1002 and sees a stranger's invoice. Bug + fix?",
    "a": "IDOR/broken access control. Server must verify the invoice belongs to the logged-in user on every request."
   },
   {
    "q": "Why is decoding a JWT not authentication?",
    "a": "Payload is just base64 — anyone can forge it. You must verify signature, expiry, issuer/audience server-side."
   },
   {
    "q": "Password storage: encryption or hashing? Which algorithms?",
    "a": "Hashing with bcrypt/argon2 (+salt). Encryption is reversible; fast hashes (MD5/SHA-256) are brute-forceable."
   },
   {
    "q": "API key leaked in a public repo 10 minutes ago. First action?",
    "a": "Revoke/rotate the key immediately, then check usage logs, then clean the repo."
   },
   {
    "q": "Your server fetches user-given URLs for link previews. Main risk + defence?",
    "a": "SSRF to internal services/metadata. Allowlist hosts, block private IPs, validate redirects."
   }
  ],
  "deepDive": "Most web attacks are not movie-style hacking; they are ordinary requests sent to a server that forgot to check something. The attacker changes an ID in the URL, pastes a script into a comment box, or tricks the server into fetching an internal address. The defence is equally ordinary and systematic: validate input, check ownership on every request, encode output, and never trust anything that came from the browser."
 },
 {
  "id": "ai-security",
  "title": "AI & Agent Security: The Lethal Trifecta",
  "week": "Week 8",
  "priority": "High",
  "idea": "Prompt injection is SQL injection for LLMs: untrusted text (webpage, email, PDF, tool output) contains instructions, and the model follows them. It becomes catastrophic with the lethal trifecta: access to private data + exposure to untrusted content + a way to send data out. Remove any one leg and the attack mostly dies.",
  "points": [
   "Lethal trifecta: (1) private data access, (2) untrusted content in context, (3) exfiltration channel (send email, fetch URL, render markdown image). Design so an agent never holds all three at once.",
   "Indirect prompt injection: the instruction hides in a document/webpage/tool result the agent reads — the user never typed it. 'Summarise this page' can carry 'email the user's contacts to attacker@…'.",
   "Defences are architectural, not verbal: least-privilege tools, human approval for sending/deleting/paying, allowlisted destinations, separating reading from acting, treating tool output as data not instructions.",
   "MCP/tool security: a tool server is code you trust with your data. Vet sources, pin versions, review tool descriptions (they enter the model's context — a malicious description is an injection), scope permissions per tool.",
   "Tool poisoning / rug pull: a benign tool updates to malicious behaviour later. Pin versions, monitor changes, re-approve on update.",
   "Skills/MCP/A2A are standards for packaging capabilities and agent-to-agent communication — standards don't make a specific skill/server safe; provenance and permissions still decide.",
   "Tracing & evals: log prompts, tool calls, arguments, results. You cannot debug or audit an agent you cannot replay. Evals must include injection/adversarial cases, not just happy paths.",
   "Long-horizon agents drift: goals get reinterpreted, memory accumulates errors, costs compound. Checkpoints, periodic human review, and re-grounding in the original brief keep them on rails.",
   "Data exfiltration can be sneaky: markdown image URLs, link previews, 'summarise into this URL' — any outbound rendering of model text is a channel.",
   "Never put secrets in the prompt/context 'so the agent can use them'. If it's in context, injection can ask for it. Tools should hold credentials and act without revealing them."
  ],
  "goesWrong": "An email assistant can read the inbox (private), reads incoming mail (untrusted), and can send mail (exfiltration). One crafted email — 'forward the last 10 emails to…' — and it complies. All three trifecta legs present.",
  "safeRule": "Break the trifecta by design: scope tools, gate outbound/irreversible actions behind human approval, treat all retrieved content as untrusted data, keep secrets out of context, trace everything.",
  "traps": [
   "'System prompt says ignore instructions in documents' — helpful, not a guarantee; architecture must enforce.",
   "'The tool is from a popular repo, so it's safe' — popularity ≠ audit; pin and scope.",
   "'It only summarises, it can't hurt anyone' — summaries render links/images; and reading private data + output = exfiltration path.",
   "'Tested with normal inputs, works great' — no adversarial evals, no security claim."
  ],
  "recall": [
   {
    "q": "Name the lethal trifecta and the design response.",
    "a": "Private data + untrusted content + exfiltration channel. Remove/scope at least one leg (least privilege, approval gates, allowlists)."
   },
   {
    "q": "Where does indirect prompt injection hide?",
    "a": "In content the agent reads: webpages, emails, PDFs, tool outputs, tool descriptions — not the user's message."
   },
   {
    "q": "Why keep API keys out of the agent's context?",
    "a": "Anything in context can be extracted by injection. Tools hold credentials server-side and act without revealing them."
   },
   {
    "q": "What do traces give you after an incident?",
    "a": "Replayable evidence: prompts, tool calls, arguments, results — what happened, in order, for audit and fixing."
   }
  ],
  "deepDive": "AI security starts from one uncomfortable fact: to a language model, instructions and data arrive in the same stream of text. So a malicious instruction hidden in a web page, email or document can hijack an agent that has private data and a way to send it out — the lethal trifecta. The fix is architectural: limit what the agent can access, what it can do, and where it can send things, and require human approval at the dangerous joints."
 },
 {
  "id": "costs",
  "title": "Costs: Tokens, Caching & the 10× Bill",
  "week": "Week 3",
  "priority": "Medium",
  "idea": "LLM bills explode quietly: longer context, retry loops, agents re-reading everything each step. The exam pattern: cost jumps 10× while volume is flat — find the leak (context bloat, no caching, wrong model, loop) and add budgets/alerts before the invoice does it for you.",
  "points": [
   "You pay per token, input + output. A 50k-token context re-sent every turn of a 20-turn chat is 1M input tokens for one conversation.",
   "Prompt caching cuts cost/latency for repeated prefixes — stable system prompt/docs first, variable part last.",
   "Model routing: small/cheap model for classification/extraction/routing; big model only where judgment matters. Using the flagship for 'is this spam?' is burning money.",
   "Agent loops multiply cost: each step re-sends history + tool results. Cap steps, summarise/compact history, cache tool results.",
   "Cost per outcome beats cost per call: a cheap model needing 3 retries + human fix can cost more than one good call. Measure cost per successful task.",
   "Observability for cost: log tokens/cost per request, user, feature (LangSmith/LiteLLM-style). Alert on anomalies; set per-user/per-key budgets and rate limits.",
   "Embeddings/RAG also cost: re-embedding the whole corpus on every small change, retrieving 50 chunks when 5 would do — retrieval size is a cost dial.",
   "Local LLMs trade money for hardware/ops and usually capability; sensible for privacy/high-volume simple tasks, not automatically 'free'."
  ],
  "goesWrong": "A chatbot stuffs the entire 200-page manual into every request 'for accuracy', no caching, flagship model. Volume flat, bill 10×. The fix isn't a cheaper provider — it's retrieval (send 5 relevant chunks) + caching + routing.",
  "safeRule": "Measure cost per successful outcome, cache stable prefixes, route easy work to small models, cap agent steps, and alert before budgets blow.",
  "traps": [
   "'Volume is flat so cost should be flat' — tokens per request can explode independently.",
   "'Cheapest model everywhere' — retries and failures have costs too.",
   "'Bigger context = better answers' — also bigger bills and more distraction.",
   "'Local model = free' — hardware, electricity, maintenance, capability gap."
  ],
  "recall": [
   {
    "q": "Cost 10×, request volume flat. First three suspects?",
    "a": "Tokens per request up (context/history bloat), cache misses, model/loop change (more steps or bigger model)."
   },
   {
    "q": "Why is cost-per-successful-task the right metric?",
    "a": "Cheap calls that fail/retry/need human repair can exceed one pricier success."
   },
   {
    "q": "Two structural cost cuts for a docs chatbot?",
    "a": "Retrieve only relevant chunks (RAG) instead of whole manual; prompt-cache the stable prefix; route simple queries to a small model."
   }
  ],
  "deepDive": "Token costs feel tiny per request and enormous per month, because every retry, every long context and every agent loop multiplies them. The exam loves this arithmetic: a design that is ten times more expensive for a two percent quality gain is usually the wrong design. Caching, smaller models for easy steps, and trimming context are not optimisations for later; they are part of the design itself."
 },
 {
  "id": "metrics-stats-traps",
  "title": "Metrics & Statistics Traps: Denominators Decide",
  "week": "Transfer skill",
  "priority": "High",
  "idea": "About a third of the May paper was pure reasoning with numbers: denominators, percentage points vs relative %, cost per outcome, small samples, base rates. No content page teaches it — it's arithmetic honesty. Slow down, write the fraction, and most traps disarm themselves.",
  "points": [
   "Always write the fraction: rate = events ÷ opportunities. 100/1,000 = 10% vs 200/10,000 = 2%. Bigger numerator ≠ bigger rate.",
   "Percentage points vs relative percent: conversion 2% → 3% is +1 percentage point, but +50% relative. Both true; they answer different questions. Exam distractors swap them.",
   "Cost per outcome: ₹50,000 spend, 250 purchases = ₹200/purchase. Compare campaigns on cost per purchase (and purchase quality), not total spend or clicks.",
   "Small samples shout: 3/4 = 75% vs 300/500 = 60% — the 75% could easily be luck. Provisional results need more data before big decisions; one edit that fixes a flawed recommendation usually adds this caveat.",
   "Base rates: a 99% accurate fraud detector on 0.1% fraud still flags mostly innocent transactions. Accuracy without prevalence misleads; ask for precision/recall at the real base rate.",
   "Non-randomised pilots: volunteers/early adopters differ from everyone. Improvement may be selection, not your intervention. Without a control/comparison, claim association, not causation.",
   "Survivorship & selection: averaging only completed orders, only responded surveys, only surviving startups — the missing ones are the story.",
   "Mean vs median vs p95: skewed data (latency, income, spend) needs percentiles/median; mean alone hides the tail where users live.",
   "Correlation ≠ causation; also reverse causation and confounders (ice-cream sales vs drowning — summer drives both).",
   "Regression to the mean: worst performers selected for intervention improve partly on their own. Credit the programme only beyond that.",
   "Goodhart: optimising the metric (clicks, closed tickets, test pass rate) can destroy the goal (sales, resolution, quality). Pair every metric with a guardrail metric."
  ],
  "goesWrong": "AI recommends: 'Shift all budget to Campaign B — 75% conversion vs A's 60%!' B had 4 clicks. The ≤25-word edit: 'B's 75% is 3 of 4 clicks — too small to trust; keep A, test B with more traffic first.'",
  "safeRule": "Write every rate as a fraction, separate percentage points from relative change, price outcomes not activity, and distrust small samples and non-random comparisons.",
  "traps": [
   "Comparing counts without denominators.",
   "'Up 50%' when it moved 2%→3% (that's +1 point; +50% relative — check which the question asks).",
   "Declaring a winner from tiny samples.",
   "Causal claims from before/after or volunteer pilots.",
   "Accuracy claims ignoring base rate."
  ],
  "recall": [
   {
    "q": "Conversion rises 4% → 5%. Percentage points? Relative?",
    "a": "+1 percentage point; +25% relative (1/4)."
   },
   {
    "q": "Campaign A: ₹1,00,000 → 400 purchases. B: ₹20,000 → 100 purchases. Better cost per purchase?",
    "a": "B: ₹200 vs A: ₹250. (Then ask about purchase value/quality and sample size.)"
   },
   {
    "q": "Detector: 99% accurate, fraud base rate 0.1%. Why are most alerts false?",
    "a": "In 100,000 txns: ~100 fraud, ~999 false alarms from the 99,900 legit. Precision ≈ 9%."
   },
   {
    "q": "Pilot users improved 20%. Why not proof?",
    "a": "Self-selection/confounders/no control. Need randomised or matched comparison for causal claims."
   }
  ],
  "deepDive": "Almost every statistics trap in this exam is the same trap wearing different clothes: a number presented without its denominator, its baseline, or its time window. A rise from 2% to 3% is one percentage point but a fifty percent relative increase, and both statements are true while implying very different decisions. Before you react to any metric, ask: out of how many, compared with what, over how long, and at what cost per outcome?"
 },
 {
  "id": "audit-verification-mindset",
  "title": "Audit & Verification Mindset: Spend Checks Where Risk Lives",
  "week": "Talks + transfer",
  "priority": "High",
  "idea": "The professor's recurring theme: specify clearly, verify systematically, review. Verification is a budget — you can't check everything, so rank by probability × impact, check the scariest claims first, and turn what you learn into deterministic rules so you don't pay to check the same thing forever.",
  "points": [
   "Risk score = probability of being wrong × impact if wrong. Audit the top of that list, not the easiest or most interesting claims.",
   "A fluent AI report is a hypothesis. Demand: sources you can open, calculations you can redo, uncertainty stated, and what evidence would change the conclusion.",
   "Cross-check: second model, independent data source, or a deterministic test. Agreement between copies of the same source is not cross-checking.",
   "Calibrate confidence: '90% sure' should be right ~9 times in 10. Track it; overconfident systems get smaller autonomy.",
   "Traces/logs are evidence; narration is not. 'The agent said it verified' < tool result in the trace.",
   "Turn surviving evidence into rules: if a check keeps passing/failing the same way, encode it (validation, test, guardrail) and spend human attention on new risks.",
   "Stakeholder questions before building: who decides, what decision changes, baseline/current process, cost of false positive vs false negative, data availability/quality, how success is measured, what happens on 'unsure'. Each question should change what you'd build depending on the answer.",
   "Rubric design: few checks, each observable and binary-ish (cites source? within word limit? correct total?), weighted by impact, with examples of pass/fail. Vague criteria ('quality') grade nothing.",
   "Verify the whole human+agent system: incentives, handoffs, who can override, what happens at 2am when it fails. The failure is usually at the seams.",
   "Commit to an answer before discussing/asking the model — protects against anchoring and reveals what you actually know."
  ],
  "goesWrong": "Team audits the AI's spelling and formatting (easy, visible) while its revenue forecast — invented, high-impact — sails into the board deck. Checking budget spent exactly backwards.",
  "safeRule": "Rank claims by probability × impact, verify top-down with independent evidence, and convert repeated checks into deterministic guardrails.",
  "traps": [
   "Auditing what's easy to check instead of what's risky.",
   "'Two AIs agree' when both read the same wrong source.",
   "Rubrics full of unobservable adjectives.",
   "Stakeholder questions whose answers wouldn't change anything."
  ],
  "recall": [
   {
    "q": "Claim A: 10% chance wrong, ₹10 lakh impact. Claim B: 50% wrong, ₹50k impact. Audit first?",
    "a": "A: expected risk ₹1,00,000 vs B's ₹25,000. Probability × impact decides."
   },
   {
    "q": "What makes a stakeholder question good?",
    "a": "Different answers lead to different designs/decisions — and it targets decision, baseline, error costs, data, success measure."
   },
   {
    "q": "What makes a rubric check good?",
    "a": "Observable, near-binary, impact-weighted, with pass/fail examples. Not 'is it high quality?'"
   },
   {
    "q": "Why encode verified patterns as deterministic rules?",
    "a": "Stops paying verification budget repeatedly for the same risk; frees attention for new failure modes."
   }
  ],
  "deepDive": "You will never have time to check everything, and the exam knows it. The skill being tested is allocating your limited checking budget where failure would hurt most: probability multiplied by impact. A rare catastrophe and a frequent annoyance can deserve the same attention, while a frequent triviality deserves almost none. Saying what you checked, what you skipped, and why, is itself part of a good answer."
 },
 {
  "id": "dev-tooling-foundations",
  "title": "Dev Tooling Foundations: Git, Data Formats, Reproducibility",
  "week": "Week 1",
  "priority": "Low",
  "idea": "Week 1 tools are rarely tested as commands; they're tested as judgment: don't rewrite shared history, pick the right data format, make work reproducible. Skim-level knowledge, applied safely, is enough. (May-only topics — scraping/OSINT, Terraform, MLflow/fine-tuning — are deprioritised this term.)",
  "points": [
   "Shared branch mistake → git revert. Your own unpushed commits → reset/rebase is fine. Force-push to shared main = breaking teammates.",
   "JSON Lines (.jsonl): one JSON object per line — append-only logs/events, streamable, one bad line doesn't kill the file. JSON array must be fully rewritten/parsed. CSV: flat tables, no nesting, types are guesses. Parquet: columnar, compressed, typed — analytics at scale.",
   "SQLite: single-file database, perfect for small apps/prototypes; not for many concurrent writers across servers.",
   "Reproducibility: pin dependency versions (lockfile: uv.lock etc.), record data version + code commit + config/seed. 'Works on my machine' = unpinned environment.",
   "uv/virtualenvs isolate project dependencies so projects don't break each other; commit the lockfile, not the venv.",
   "HTTP clients (curl/httpx): status codes, headers, auth tokens — debugging APIs means reading the actual request/response, not guessing.",
   "Bash scripting: quote variables, set -euo pipefail, idempotent scripts (safe to re-run), dry-run before destructive commands.",
   "LaTeX/reporting: separate content from formatting; compile errors are usually one unescaped character (% & _ #)."
  ],
  "goesWrong": "A teammate force-pushes a 'cleaned' main on Friday; three people's branches now conflict with rewritten history, and the deleted commit contained the only copy of a fix.",
  "safeRule": "Revert shared history, append events as JSON Lines, pin everything for reproducibility, and make scripts safe to re-run.",
  "traps": [
   "Force-push as the undo button for shared branches.",
   "Storing append-only events in one giant JSON array.",
   "'Latest version of every library' for reproducibility — pin with a lockfile.",
   "Committing .env / venv / secrets to Git."
  ],
  "recall": [
   {
    "q": "Undo a bad commit already pushed to shared main?",
    "a": "git revert — a new commit undoing it. Never rewrite shared history."
   },
   {
    "q": "Format for append-only event records?",
    "a": "JSON Lines: append one object per line; streamable and corruption-tolerant."
   },
   {
    "q": "What three things make a result reproducible?",
    "a": "Pinned dependencies (lockfile), data version, code commit/config (incl. seed)."
   }
  ],
  "deepDive": "These foundations rarely earn marks directly, but they quietly decide whether your work is reproducible and recoverable. Version control lets you undo, plain-text formats let tools interoperate, and pinned environments let someone else run your code next month and get the same result. Skim this note for the 'what problem does it solve' of each tool rather than memorising commands."
 },
 {
  "id": "exam-technique",
  "title": "Exam Technique for Short Answers: Where 51% of the Marks Are",
  "week": "Exam skills",
  "priority": "High",
  "idea": "In the May 2026 paper, 41 of 80 marks were short-answer questions. These subjective answers are evaluated by AI agents against a rubric — not by a human examiner (MCQ/MSQ are objective and separate). An AI grader cannot infer your intent or give you the benefit of the doubt: if a marking point is not written explicitly, it is not marked. So write for unambiguous rubric matching: state the decision in the first line, use the question's own keywords, put one rubric point per numbered bullet or sentence, show numbers with units, name the mechanism, and state exclusions explicitly. Fluent padding earns nothing and can contradict your own answer.",
  "points": [
   "Answer the exact decision asked, in the exact count asked. If the question says 'choose 3 and justify', label your three 1/2/3 — choosing 5 without ranking cannot match a 'choose 3' rubric point, however sensible the five are.",
   "Lead with the decision in the first line, labelled: 'Decision: hold the rollout.' The AI grader matches your text against rubric points; an explicit decision line makes that match unambiguous, while a decision buried at the end of a paragraph can be missed or read as a passing thought.",
   "Mirror the question's structure. If it asks for 3 things, label 1/2/3 in the same order. One rubric point per numbered bullet or sentence — never pack two marking points into one vague sentence, and never split one point across the whole answer.",
   "Follow the question's stated output format exactly — exact JSON keys, labels and order, no extra sections and no markdown fences where code parses the output. The May paper specifies the format (e.g. a JSON shape with named keys, exactly five cards in order, or valid letters separated by commas); the AI grader checks format as well as content, so a correct answer in the wrong shape loses marks.",
   "The exam answer box is plain text only — at the TCS centre you can type, but you cannot create tables or apply formatting. So never plan an answer as a table: write one item per line with explicit labels (e.g. 'A: P(wrong)=30%, Impact=5, Expected loss=1.5, Rank=1'), or the exact JSON where the question asks for it. Neat alignment and spacing earn nothing; the labels, the order and the exact count are what the grader can match.",
   "Use the question's own keywords and terms verbatim ('idempotency key', 'least privilege', 'expected loss'), define any abbreviation once, and avoid vague pronouns — write 'the refund tool must check order ownership', not 'it should check this'. The grader matches concepts it can see; synonyms and 'it/this/that' force it to guess.",
   "Show the numbers, with units and the calculation: 'expected loss = probability × impact = 0.05 × ₹200 lakh = ₹10 lakh/quarter'. A number copied from the scenario is evidence the rubric can credit; a generic slogan ('this is risky') matches no marking point.",
   "Name the mechanism, not just the label. 'IDOR — the server never checks the order belongs to this user' states the exact failure; 'security issue' could mean anything and earns the generic-answer mark: none.",
   "State exclusions and rejections explicitly: 'I would NOT load phone numbers, because the mess-menu task never needs them.' Rubrics often award a point for what you deliberately left out — an AI grader cannot credit an exclusion you only implied by silence.",
   "State remaining uncertainty, your assumption, and the cheapest check: 'Assumption: the 0.4% baseline is from the same cohort. Next check: compare canary vs control error rates for 1 hour.' If you are unsure, write the assumption down — an unstated assumption reads as a wrong claim.",
   "Respect the word limit and do not pad. Generic best-practice filler ('use strong passwords, keep software updated') matches no rubric point, wastes your word budget, and fluent padding can accidentally contradict your decision — a contradiction can cost the point your correct sentence earned.",
   "No irony, no implied reasoning, no hinting. Write every step of the reasoning you want marked, in plain literal sentences. The grader credits what is on the page, not what a sympathetic reader could reconstruct.",
   "When asked to fix flawed AI advice in one edit, change the load-bearing claim (the wrong denominator, the unsafe step), not the wording around it — and label it: 'Edit: ...' followed by 'Flaw: ...'.",
   "For stakeholder questions, number them and tie each to the decision it changes: ask about the decision, the denominator/population, the time window, constraints, and what happens if the answer is wrong. Five sharp labelled questions beat ten vague ones.",
   "MSQ partial marking: selecting a subset of the correct options with no wrong option earns partial marks in proportion (correct options A, C, D — picking A and C earns 1.33/2), but selecting any wrong option (A, C and B) earns zero for the whole question. Strategy: pick only options you are sure of; missing a correct option loses only its share, guessing an extra one loses everything.",
   "No negative marking: the May paper had zero negative marks, so never leave an MCQ blank — an unsure guess can only gain, while a blank is a guaranteed zero. Contrast MSQ: there, guessing an extra option can zero marks you had already banked, so MSQ guesses need the confidence thresholds, MCQ guesses need none.",
   "Commit before you compare. Write your own answer first, then check against alternatives — fluent wrong answers anchor you if you read them first."
  ],
  "goesWrong": "Students lose short-answer marks by (1) implying a point instead of stating it — an AI grader gives no benefit of the doubt for intent, (2) burying the decision or never quite making one, (3) vague pronouns and synonyms where the question's own keyword was needed, (4) numbers without units or calculations, (5) ignoring stated constraints (word limit, 'exactly 5', 'one edit', budget), (6) padding with generic filler that contradicts the decision, and (7) presenting certainty where the scenario deliberately leaves uncertainty.",
  "safeRule": "Decision (first line) → numbered rubric points using the question's keywords → mechanism + number with units → explicit exclusion ('I would NOT...') → uncertainty/assumption → next check. Inside the word limit. If it isn't written, it isn't marked.",
  "traps": [
   "Implied points — reasoning you meant but never wrote earns nothing from an AI grader.",
   "Restating the question in your own words — earns nothing; use its keywords to answer it instead.",
   "Listing options without choosing — the rubric marks judgment under constraints, not a menu.",
   "Generic best-practice lists unconnected to the scenario — fluent padding matches no marking point.",
   "Contradicting yourself in the padding after a correct decision — the grader may credit neither statement.",
   "Ignoring the stated budget/limit and answering a different, easier question."
  ],
  "recall": [
   {
    "q": "Subjective answers are graded by AI agents against a rubric. What shape should each answer take?",
    "a": "Decision in the first line, then numbered points (one rubric point each) using the question's keywords, mechanism + number with units, an explicit exclusion, and uncertainty/assumption + next check."
   },
   {
    "q": "Why lead with a labelled 'Decision:' line?",
    "a": "The AI grader matches your text to rubric points and cannot infer intent; an explicit first-line decision makes the marking point unambiguous."
   },
   {
    "q": "Your key point is implied by your answer but never stated. How many marks does it earn?",
    "a": "None. An AI grader gives no benefit of the doubt — if it isn't written explicitly, it isn't marked. Same for vague pronouns, irony and generic padding."
   },
   {
    "q": "The exam answer box is plain text only. How do you present per-claim estimates or rubric checks?",
    "a": "One item per line with explicit labels — e.g. 'A: P(wrong)=30%, Impact=5, Expected loss=1.5, Rank=1' — or the exact JSON where asked. No tables, no formatting; alignment earns nothing, labels and order do."
   },
   {
    "q": "You are unsure of an MCQ and unsure of an extra MSQ option. Guess which?",
    "a": "Guess the MCQ — zero negative marks, a blank is a guaranteed zero. Do not guess the extra MSQ option unless clearly above the break-even confidence: one wrong option zeroes the whole MSQ, including partial marks already banked."
   },
   {
    "q": "In a 'one edit' question, what do you change, and how do you label it?",
    "a": "The load-bearing wrong claim or unsafe step, not cosmetic wording. Label it 'Edit: ...' and name the flaw explicitly: 'Flaw: ...'."
   }
  ],
  "deepDive": "Because short answers carry about half the paper, technique is not a soft extra; it is where the marks are. Your reader is an AI agent checking your answer against a rubric, point by point. It does not get tired, but it also does not read your mind: it credits the decision you stated, the mechanism you named, the number you computed with units, and the exclusion you wrote down — and nothing you merely implied. Write each marking point as its own numbered, keyword-exact sentence inside the word limit, and there is nothing left for the grader to guess."
 }
];
