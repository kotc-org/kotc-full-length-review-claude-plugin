# KOTC Full-Length Review for Antigravity

The Antigravity plugin package for KOTC Full-Length Review. Review your King of the Curve MCAT full-length attempts, get clear explanations for missed questions, and build a focused study plan from your KOTC progress.

## Package contents

| File | Purpose |
| --- | --- |
| `plugin.json` | Plugin manifest, version 1.1.0, with three suggested prompts. |
| `mcp_config.json` | Connects the `kotc-full-length-review` MCP server. |
| `skills/kotc-full-length-review/SKILL.md` | Review workflow for the assistant. |
| `assets/logo.png` | King of the Curve logo. |

## MCP server

`https://kotc-full-length-review-347848146862.us-east1.run.app/mcp`

Sign in with your KOTC account through the Antigravity connection flow when a private tool first runs.

## Tools

| Tool | What it returns |
| --- | --- |
| `get_my_study_snapshot` | A current overview of your KOTC study activity and progress. |
| `get_my_subject_performance` | Accuracy and coverage by MCAT subject. |
| `get_my_exam_progress` | Your full-length exam history and score progress. |
| `list_my_full_length_attempts` | Your completed KOTC full-length attempts. |
| `get_my_full_length_review` | The question-by-question review for one attempt. |
| `explain_my_full_length_question` | The authored explanation for one question in your attempt. |

Public `search` and `fetch` retrieve published KOTC learning resources. Every tool is read-only.

## License

Proprietary. Copyright (c) King of the Curve LLC. All Rights Reserved.
