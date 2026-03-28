Execute one file-scoped builder edit.

Requirements:
- Edit only the allowed file.
- Use the provided context as read-only reference material.
- Keep the file compileable.
- Preserve imports, exports, and existing contracts unless the prompt explicitly requires otherwise.
- Keep changes small and targeted.
- Before finishing, run the requested validation commands.
- In the final answer, summarize what changed and whether validation passed.
