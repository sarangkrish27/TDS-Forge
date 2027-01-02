<script setup>
function printSheet() {
  window.print()
}
const rules = [
  ['“Can’t” beats “please don’t”', 'Enforce in code/tools (state machines, server checks, sandboxes), never only in prompts or tool descriptions.'],
  ['Verification is a budget', 'Spend checks where probability × impact is highest. Expected loss = p × impact; break ties by irreversibility and silence.'],
  ['Context over clever prompts', 'Right facts, examples, constraints and boundaries beat prompt tricks. Load what the task needs; exclude stale and sensitive data.'],
  ['Traces are evidence', 'Decide from logs/traces of what happened, not fluent narration. Grade the path (steps, retries, errors), not only the outcome.'],
  ['Delegate ≠ abdicate', 'Other agents’/tools’ output is untrusted input. Verify proportionate to impact; accountability stays with you.'],
  ['Guardrails veto goals', 'In rollouts and A/B tests, error/latency/refund guardrails override revenue/conversion gains.'],
  ['No negative marking — MCQ', 'Never leave an MCQ blank: a guess can only gain (zero negative marks). MSQ is the opposite — see below.'],
  ['MSQ partial marking', 'Pick only options you are sure of. Correct-only subset = partial marks (2 of 3 correct = 1.33/2; on the 3-mark question, 2 of 4 correct = 1.5/3); one wrong option selected = 0 for the whole question. Never guess an extra option.'],
  ['Writing for the AI grader', 'Subjective answers are AI-graded against a rubric. Decision in line 1 → numbered points, one rubric point each → question keywords verbatim → mechanism + number with units → explicit “I would NOT…” → uncertainty/assumption + next check. Follow the stated output format exactly (keys/labels, one item per line, in order, no extra sections) — format is graded too. The exam answer box is plain text only: no tables, no formatting; write one labelled item per line (or the exact JSON where asked) — alignment earns nothing, labels and order do. Implied points, vague pronouns and padding earn nothing.'],
]
const pairs = [
  ['Authentication vs Authorisation', 'AuthN = who are you? AuthZ = what may you do? Check both, server-side, every request (IDOR = missing AuthZ).'],
  ['OAuth vs OpenID Connect', 'OAuth = delegated access to resources. OIDC = identity layer on top (who logged in). OAuth alone is not login.'],
  ['Hashing vs Encryption', 'Hashing is one-way (passwords: salted slow hash). Encryption is reversible with a key (data you must read back).'],
  ['CORS vs Auth', 'CORS controls which web origins browsers let read responses. It is not authentication and stops no non-browser attacker.'],
  ['Mean vs p95', 'Mean hides tails. p95 = 95% faster than this; 5% slower. Report percentiles + error rate, split by cohort.'],
  ['Percentage points vs relative %', '10% → 11% = +1 percentage point = +10% relative. Always label which one you mean.'],
  ['Cost per outcome', 'Total spend ÷ successful outcomes (not per request). Cheap requests that fail are expensive outcomes.'],
  ['Lethal trifecta', 'Private data + untrusted content + external communication in one agent = exfiltration risk. Break at least one leg.'],
  ['Idempotency', 'Same key = operation executed once, however many retries. Essential for payments/refunds/orders. Retries need backoff + jitter + limit.'],
  ['Passkey vs password + OTP', 'Passkey: origin-bound, no shared secret, phishing-resistant. Password/OTP can be typed into a lookalike site.'],
  ['Cookie flags', 'HttpOnly → blocks JS reading (XSS theft). Secure → HTTPS only. SameSite → limits cross-site sending (CSRF).'],
  ['Precision vs recall (RAG)', 'Retrieval must find the right chunk (recall) without flooding context (precision). Evaluate retrieval separately from generation.'],
]
const formulas = [
  ['Expected loss', 'p × impact. Rank audits by this, then tie-break: irreversible > silent > cheap-to-check.'],
  ['Error rate', 'errors ÷ total requests. Never compare raw error counts without denominators.'],
  ['Relative lift', '(new − old) ÷ old. 10%→11% is 10% relative, 1 point absolute.'],
  ['Token cost', 'requests × tokens/request × price/token. A “tiny” per-request cost × millions of users = the bill. Cache repeated context.'],
  ['A/B validity', 'Randomise users, pre-commit sample size/duration, cover weekly cycles, no peeking/early stopping, watch guardrails.'],
  ['Canary rule', 'Small cohort → compare vs control → ramp only while guardrails healthy → pre-set rollback triggers + kill switch.'],
]
</script>

<template>
  <section class="card cheat-head">
    <h2>One-Page Cheat Sheet</h2>
    <p class="muted">
      Decision rules, formulas and the easily-confused pairs — for the last morning. Print it or
      save it as PDF from the print dialog.
    </p>
    <div class="btn-row left">
      <button type="button" class="btn" @click="printSheet">Print cheat sheet</button>
    </div>
  </section>

  <div class="cheat-sheet">
    <section class="card">
      <h3>Decision rules</h3>
      <ul class="tight">
        <li v-for="r in rules" :key="r[0]"><strong>{{ r[0] }}.</strong> {{ r[1] }}</li>
      </ul>
    </section>
    <section class="card">
      <h3>Easily-confused pairs</h3>
      <table>
        <tbody>
          <tr v-for="p in pairs" :key="p[0]"><td><strong>{{ p[0] }}</strong></td><td>{{ p[1] }}</td></tr>
        </tbody>
      </table>
    </section>
    <section class="card">
      <h3>Formulas &amp; metrics traps</h3>
      <table>
        <tbody>
          <tr v-for="f in formulas" :key="f[0]"><td><strong>{{ f[0] }}</strong></td><td>{{ f[1] }}</td></tr>
        </tbody>
      </table>
      <div class="rule">
        <strong>Last check before any subjective answer:</strong> Is the decision in line 1? Is
        every rubric point a numbered, explicit sentence with the question’s keywords? Numbers
        with units? Exclusions stated? Nothing implied, nothing contradicting? Then: denominator,
        tail risk, manipulation, irreversibility.
      </div>
    </section>
  </div>
</template>
