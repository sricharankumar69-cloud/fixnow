# FixNow development instructions

FixNow is an appliance repair marketplace for customers, technicians and administrators. Explain decisions and trade-offs in plain English. Handle implementation, debugging and verification directly. Teach through short examples from the current work.

## Scope and approvals

- Work in the original checkout on `fixnow-v2`. Check the repository root, current branch, status and relevant diffs before editing. Preserve existing work and working behavior. Stop if the requested edit conflicts with uncommitted changes.
- Complete one approved section at a time. Track each as Pending, In Progress, Completed, Blocked or Requires Approval. Follow the sequence of environment, tools, analysis, security, design, workflows, QA and release. Obtain approval before advancing.
- Get explicit approval for major architecture changes, database migrations, business rules, replacement of working features, destructive operations and paid services. Never overwrite user changes or reconcile separate histories automatically.
- Review every changed file before a checkpoint. Keep commits small and reversible. Require explicit approval before pushing, opening a PR, deploying a preview, merging into `main`, changing production data or deploying to production. Consider automatic deployments triggered by Git operations. Verify the preview and prepare a rollback plan before release.

## Project map and local operation

- Read `package.json` for current scripts. The React and TypeScript client starts in `src/main.tsx`. Routes live in `src/App.tsx`, screens in `src/pages`, shared controls and layouts in `src/components`, and Tailwind styles in `src/styles/globals.css`.
- Trace data through the actual Zustand consumers in `src/stores`. Check `src/lib/supabase.ts`, `src/lib/schema.sql` and `src/types/database.ts` together. A local schema file alone cannot confirm what is deployed.
- Reuse installed dependencies, Playwright, Context7 and existing integrations. Prefer official documentation, free tools and minimal permissions. Avoid duplicate installations, unnecessary dependencies and speculative abstractions.
- Use isolated browser contexts and synthetic data. Verify demo mode before interacting. For local startup set `VITE_DEMO_MODE=true` and use placeholder values for all service keys and URLs in the process environment. Run `npm run dev -- --host localhost --port 5173 --strictPort`. Verify the effective configuration without printing values. Keep production databases, auth, payments and sensitive services disconnected. Use isolated staging only with approval.

## Security and data integrity

- Keep credentials, local environment files, private logs, detailed findings and audit evidence outside Git and public reports. Redact tool output. Never put privileged secrets in browser code or Vite client variables.
- Keep demo identities and simulated operations isolated from live behavior. Validate identity, permissions, record ownership, booking transitions, prices and payment confirmation on a trusted backend. Review database grants and row-level policies. Never trust client-supplied roles or payment success alone.
- For the security phase, read the founder's complete 30-point checklist as reference material. Test only authorized local or isolated staging targets. Record each category privately as Vulnerable, Verified Pass, Not Applicable or Unverified with severity, file and line evidence, impact, proposed fix and verification. Prioritize critical and high risks. Implement only approved batches with regression tests. Never weaken safeguards or treat a blocked scan as a pass.

## Product quality

- Trace customer booking through technician assignment, inspection, estimate, approval, repair, payment and review. Include cancellation, support, verification, earnings and administrator oversight. Check refresh, retries, simultaneous actions and failure recovery. Confirm business decisions with the founder.
- Propose a design system and page-by-page plan before redesign. Obtain approval first. Favor original mobile-first layouts, clear typography, consistent spacing, accessible contrast, keyboard and focus support, restrained motion and reduced-motion support. Provide honest loading, success, error and empty states. Avoid decorative clutter and misleading simulated success.
- Prefer shared components, one authoritative data source per workflow, optimized assets and maintainable changes. Check each role and preserve existing navigation.

## Verification and handoff

- After implementation run local TypeScript validation, `npm run build`, available lint and automated tests, plus relevant regression tests. Check scripts first. Report missing tools or suites explicitly.
- Use Playwright for desktop, tablet and mobile checks. Inspect screenshots after major visual changes, navigation, console errors, network activity, assets, forms, accessibility, performance and SEO. Test relevant role workflows, authorization and database behavior only in authorized environments.
- Review the final diff for scope, regressions, complexity and sensitive files. Report changes and reasons, tests actually run, remaining risks, manual actions and the recommended next section. Distinguish demo observations, source findings and unverified assumptions. Pause for approval.