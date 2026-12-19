# KOTC Full-Length Review

KOTC Full-Length Review connects your King of the Curve account to your AI assistant. Review your KOTC-original MCAT full-length attempts, get clear explanations for the questions you missed, and turn your KOTC progress into a focused study plan.

Version 1.1.0 ships for four platforms from one MCP server:

| Platform | Package |
| --- | --- |
| Claude | `.claude-plugin/plugin.json`, `.mcp.json`, `skills/` |
| ChatGPT / OpenAI Agent Plugin | `clients/chatgpt/` |
| Gemini CLI | `extensions/gemini-cli/` |
| Antigravity | `clients/antigravity/` |

## Private tools

Six private tools read the connected learner's own KOTC data. Each one is read-only and scoped to the signed-in account.

| Tool | What it returns |
| --- | --- |
| `get_my_study_snapshot` | A current overview of your KOTC study activity and progress. |
| `get_my_subject_performance` | Accuracy and coverage by MCAT subject, so you see where to focus. |
| `get_my_exam_progress` | Your full-length exam history and score progress over time. |
| `list_my_full_length_attempts` | Your completed KOTC full-length attempts, with the IDs used for review. |
| `get_my_full_length_review` | The question-by-question review for one attempt, filterable by section and response status. |
| `explain_my_full_length_question` | The authored explanation, option rationales, and takeaway for one question in your attempt. |

Two public tools, `search` and `fetch`, retrieve published KOTC learning resources and work without a personal account connection.

## What you can do

- Review your latest full-length attempt and get two or three clear study priorities.
- Walk through a missed question with the correct reasoning and why each distractor fails.
- Combine subject performance and exam progress into a concrete weekly plan.
- Pull a KOTC concept resource to reinforce a topic.

Every tool is read-only. KOTC Full-Length Review reads your review data and progress; it does not submit answers, change scores, save notes, delete records, or make purchases.

KOTC Full-Length Review is a King of the Curve product and works with KOTC-original content. It is independent of the AAMC and does not access AAMC Prep Hub or official AAMC question banks.

## Reviewer demonstration account

KOTC runs a dedicated reviewer account for platform review. When that exact server-configured account signs in, all six private tools return a labeled KOTC-original synthetic demonstration instead of production data:

- One synthetic attempt with three original circuit questions: one answered correctly, one answered incorrectly, and one unanswered.
- Sample accuracy of 50% across the two answered questions.
- Scaled scores set to null, trend set to unknown, and empty monthly and cohort history.
- Profile, preferences, and momentum values set to null.

The demonstration reads no production profile, progress, exam history, or cohort records and writes no records. Normal KOTC sign-in, OAuth read permissions, account validation, and MCAT membership checks apply to the reviewer account exactly as they apply to every learner. Tool arguments cannot select another identity or switch an account into demonstration mode, and unknown sample IDs return an error. All other accounts use their normal authorized data.

## Connection and data handling

Every platform package connects to one MCP server:

`https://kotc-full-length-review-347848146862.us-east1.run.app/mcp`

Private tools use KOTC sign-in and OAuth read permissions through your assistant's sign-in flow. Tool results appear in your conversation with the assistant. The packages contain no credentials, local executables, lifecycle hooks, package installers, or tracking scripts.

Sign in through your assistant's connection flow and keep passwords and access tokens out of chat. Disconnect the connection in your assistant settings at any time. Send account and privacy requests to support@kingofthecurve.org.

## Try these prompts

1. Review my latest KOTC full-length attempt and identify my main study priorities.
2. Help me understand a missed question from my KOTC full-length review.
3. Use my KOTC progress to build a focused review plan for this week.

## Validation

Run the zero-dependency validator from the repository root:

```bash
node scripts/validate-plugins.mjs
```

It checks all four platform manifests, the MCP endpoint, the Antigravity schema, the license, and copy and secret rules across the package.

## Publisher and policies

- Publisher: King of the Curve LLC
- Website: https://kingofthecurve.org
- Documentation: https://kotc-full-length-review-347848146862.us-east1.run.app/about
- Support: https://kotc-full-length-review-347848146862.us-east1.run.app/support
- Privacy: https://kotc-full-length-review-347848146862.us-east1.run.app/privacy
- Terms: https://kotc-full-length-review-347848146862.us-east1.run.app/terms

## License

Proprietary. Copyright (c) King of the Curve LLC. All Rights Reserved. See [LICENSE](LICENSE).
