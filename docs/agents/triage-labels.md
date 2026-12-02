# Triage labels

The imported skills speak of triage roles; Portflow has no triage step and keeps its own
labels (ADR 0025). This page says which label a skill applies instead of each role.

| Label in mattpocock/skills | Applied by | Label in Portflow |
|---|---|---|
| `ready-for-agent` | `to-spec`, on the spec issue | `spec` |
| `ready-for-agent` | `to-tickets`, on each ticket | The type of the ticket: `feat`, `fix`, `chore`, `docs` or `style`, given by `tech-lead` |
| `needs-triage`, `needs-info`, `ready-for-human`, `wontfix` | `triage`, not imported | None |

- `spec` tells a spec issue from a ticket. A spec issue never carries a type label, and
  a ticket never carries `spec`.
- `epic` groups the features of a theme, or the `style` issues (ADR 0035), as native sub-issues
  (`gh issue create --parent <epic>`); no imported skill applies it.
- Never create a label: the labels of this page must exist in the repository. If one is
  missing, stop and ask the human.
