# KOTC Full-Length Review for Gemini CLI

Review your King of the Curve MCAT full-length attempts from Gemini CLI.

## Install

```bash
gemini extensions install https://github.com/kotc-org/kotc-full-length-review-claude-plugin --path extensions/gemini-cli
```

Or link a local checkout:

```bash
gemini extensions link ./extensions/gemini-cli
```

The extension registers the `kotc-full-length-review` MCP server at `https://kotc-full-length-review-347848146862.us-east1.run.app/mcp` and loads `GEMINI.md` as context. Run `/mcp auth kotc-full-length-review` to sign in with your KOTC account.

## Tools

`get_my_study_snapshot`, `get_my_subject_performance`, `get_my_exam_progress`, `list_my_full_length_attempts`, `get_my_full_length_review`, `explain_my_full_length_question`, plus public `search` and `fetch`. See the [root README](../../README.md) for details.

## License

Proprietary. Copyright (c) King of the Curve LLC. All Rights Reserved.
