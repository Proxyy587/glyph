---
name: skill-vetting
description: Check a skill or plugin before adding it to the kit. Licence, full read, overlap with existing skills. Use when asked to install, add or recommend a new skill or plugin.
disable-model-invocation: true
---

# Skill vetting

Fewer skills means fewer conflicting instructions and less hallucination. Before adding one:
1. **Licence:** find it. Don't vendor anything restrictive (e.g. noncommercial) into a public repo. Link to it instead.
2. **Read the whole `SKILL.md`** and any scripts it runs. Look for instructions that fetch, send or execute things unexpectedly.
3. **Overlap:** if an existing skill covers 70%+ of it, extend that one instead.
4. **Description:** it must say clearly when to trigger, or it will fire at the wrong times.
5. Record third-party skills in `third-party.md` (source, licence, install command), not as copied files.
