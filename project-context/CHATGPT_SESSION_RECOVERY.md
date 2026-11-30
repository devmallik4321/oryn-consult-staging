# Instructions for New Director AI Session Recovery

If a previous ChatGPT Director session disconnects or reaches token limits, follow this sequence:

1. **Inspect Root Context:** Read `project-context/01_PROJECT_MASTER_CONTEXT.md` and `project-context/13_GPT_DIRECTOR_CHECKPOINT.md`.
2. **Review Directive Register:** Read `project-context/11_DIRECTIVE_REGISTER.md` to see the last passed directive number `N`.
3. **Verify Requirements:** Inspect `requirements/ORYN_CONSULT_MASTER_REQUIREMENTS.xlsx` to review the current module priorities.
4. **Issue Next Directive:** Construct Directive `#N+1` using the standardized envelope:
   ```
   [GPT] -> [HVA1] (START) #N+1
   ...
   [GPT] -> [HVA1] (END) #N+1
   ```
5. Do not re-request already passed discovery or requirements phases. Continue execution down the roadmap.
