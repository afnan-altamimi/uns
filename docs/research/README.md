# UNS — Product, content & experience research (December 2026)

Study requested by the owner on 2026-12-16 before any redesign of the site below the hero.
**Status: for owner review. No production file, data or design was changed.**

## الخلاصة بالعربي

- **الناس لا تبحث عن مطعم أو كافيه منفرد، بل عن "مشوار"**: مكان واحد فيه أكثر من تجربة. أكثر ما يتكرر في المحتوى
  والمصادر: مشروع الحي في المغيسلة، مقصد قباء، مزرعة المربد (في حي العهن نفسه حيث يقع سكن الأنس)، جبل عير، سوشيال
  فارم، ومتحف وبستان الصافية لزوار الحرم. وبرنامج "شتاء المدينة" الرسمي يدعم القائمة نفسها.
- **الموقع الحالي لا يحتوي أيًّا من هذه الوجهات**، ومقسّم إلى 13 قسمًا متداخلًا.
- **المقترح:** ثلاثة أقسام فقط: **اكتشف** (مشاوير ومختارات وبحث واحد)، **الخريطة** (قربي / قرب الأنس / الآن)،
  **زيارتك** (خطط قليلة، المحفوظات، معلومات عملية). الواجهة الافتتاحية تبقى كما هي، وبعدها مباشرة: "اليوم في المدينة".
- **قاعدة البيانات (73 مكانًا):** إبقاء 24، تحسين 10، استبدال 1، تحقق 23، إخراج 15 من الدليل العام مع إبقائها
  داخليًا. لم يُحذف شيء.
- **حدود البحث بصراحة:** تيك توك وإنستغرام وسناب وقوقل محجوبة من بيئة العمل، فاعتمدتُ على النصوص المفهرسة للمقاطع
  وتواريخها من معرّف الفيديو، وعلى الأخبار والمصادر الرسمية. لا توجد أرقام مشاهدات أو إعجابات، ولم تُخترع.
  ومعظم المقاطع المفهرسة أقدم من 90 يومًا.

## Deliverables

| # | Deliverable (owner's list) | File |
|---|---|---|
| 1 | Social media study | [01-social-study.md](01-social-study.md) |
| 2 | Sources and clips | [02-sources.md](02-sources.md) (generated) · raw: [data/sources.jsonl](data/sources.jsonl) · [data/official-notes.md](data/official-notes.md) |
| 3 | Visitor interest patterns | [01 §3](01-social-study.md#3-visitor-interest-patterns-deliverable-3), [01 §5](01-social-study.md#5-locals-vs-visitors) |
| 4 | Most-shared places and experiences | [01 §4](01-social-study.md#4-most-shared-places-and-experiences-deliverable-4) |
| — | Scoring method (fame vs quality) | [03-scoring-method.md](03-scoring-method.md) |
| 5 | Best recommendations with reasons | [04-recommendations.md](04-recommendations.md) |
| 13 | Real examples of recommendation display | [05-recommendation-examples.md](05-recommendation-examples.md) |
| 6 | Current database evaluation | [06-database-evaluation.md](06-database-evaluation.md) (generated) · [data/db-evaluation.json](data/db-evaluation.json) |
| 7 | Content gaps | [07-content-gaps.md](07-content-gaps.md) |
| 8 | New information architecture (max 3) | [08-information-architecture.md](08-information-architecture.md) |
| 9 | Proposed visitor journeys | [09-visitor-journeys.md](09-visitor-journeys.md) |
| 10 | Homepage after the hero | [10-homepage-after-hero.md](10-homepage-after-hero.md) |
| 11 | Discover and Map concept | [11-discover-and-map.md](11-discover-and-map.md) |
| 12 | Content management method | [12-content-operations.md](12-content-operations.md) |
| 14 | Implementation plan after approval | [13-implementation-plan.md](13-implementation-plan.md) |

## Regenerating

```
python3 scripts/research/sources_md.py   # 02-sources.md from data/sources.jsonl
python3 scripts/research/db_eval.py      # 06-database-evaluation.md from data/db-evaluation.json + src/data/places
```
