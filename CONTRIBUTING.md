# Contributing

1. Fork / create a branch from the repository.
2. Keep tools deterministic where possible and inject network access via `fetchImpl`.
3. Every new tool needs: schema + input validation + `render` + unit tests + integration test in `tests/integration.test.mjs`.
4. Every new workflow goes in `lib/skills.js`, then run `node scripts/export-prompts.mjs`.
5. Never commit real credentials. Network tests must use mocks; live smoke runs are opt-in and documented separately.
6. Run:

```powershell
python -m pip install -r requirements-test.txt
node scripts/check-syntax.mjs
node scripts/run-tests.mjs
```

7. Keep docs/COVERAGE.md honest about what is implemented vs planned.

Please report research-integrity concerns, prompt injection findings and data-loss bugs as security issues (see SECURITY.md).
