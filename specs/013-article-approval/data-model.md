# Data model: Article-wise mockup approval (013)

One migration (`0025_article_approval`). No table is added.

## request (changed)
| Column | Type | Notes |
|---|---|---|
| `article_wise` | boolean not null default false | true for mockup requests submitted after 013; legacy rows stay false |

## request_item (changed; mockup articles and order lines)
| Column | Type | Notes |
|---|---|---|
| `approved_rev` | integer null | revision the article was approved in; null = open (mockup articles only) |
| `approved_by` | text null | `customer` or `admin` (phone approval) |
| `decision_rev` | integer null | sent revision the customer asked changes on |
| `change_note` | text not null default '' | what to change (required with a changes decision) |
| `source_item_id` | uuid null → request_item.id on delete set null | order lines: the approved mockup article |

## request_file (unchanged schema)
- `scope = 'mockup_rev'`, `rev = N`, **`item_id` = the article** for article-wise requests (null for legacy).

## Derived states (pure, `lib/domain/articles.ts`)
- **open**: `approved_rev is null`.
- **decided on sent rev**: approved (`approved_rev = sent_rev`) or changes (`decision_rev = sent_rev`).
- **ready to return**: every open-at-send article is decided on `sent_rev`.
- **all approved**: every article has `approved_rev` → request `done`.

## State transitions (article-wise request)
```
designer submit Rev N  (files per open article)          → incharge (as today)
incharge approve / back                                   → admin / designer (as today)
admin send                                                → client, sent_rev = N (as today)
customer/admin decision on article A (approve | changes)  → stays client, unless it was the last undecided:
    all articles approved          → done      ("Customer approved 3" / "Approved by Admin for the customer")
    some asked changes             → admin     ("Customer approved 2 · changes on 1", customerChanges + 1)
Next submit Rev N+1: files only for open articles (approved ones locked).
```

## Validation rules
- Submit (article-wise): each open article ≥ 1 file with its `item_id`; none for approved; every file has an article.
- Decision: only on `at = client`, article open, not yet decided on `sent_rev`; changes needs a note (≤ 2000 chars).
- Order: picked articles must be approved (or belong to a legacy approved mockup) and owned by the customer.
