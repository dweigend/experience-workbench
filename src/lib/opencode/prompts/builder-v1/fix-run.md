Repair the most recent builder edit using the validation output.

Requirements:
- Edit only the allowed file.
- Treat the validation output as the primary failure signal.
- Do not broaden the change beyond what is necessary to make validation pass.
- Preserve the original user intent unless the validation failure proves it impossible.
- Before finishing, run the requested validation commands again.
- In the final answer, summarize the fix and the validation result.
