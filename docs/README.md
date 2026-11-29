# Documents

These four documents are the source of truth for Version 1. Read them in order.

| File | What it covers |
| --- | --- |
| [01-prd.md](01-prd.md) | What the product does: users, modules, requirements, limits |
| [02-architecture.md](02-architecture.md) | How it is built: stack, folders, backend layers, security, hosting |
| [03-database.md](03-database.md) | MongoDB collections, fields, indexes, deletion rules |
| [04-api.md](04-api.md) | Every endpoint, shared types, error codes, rate limits |
| [decisions.md](decisions.md) | Every place the code differs from or adds to the documents, and why |

**Priority rule.** If two documents disagree, the later one wins where it says it refines an earlier one. Otherwise, stop and ask the product owner. The documents are not changed without asking.
