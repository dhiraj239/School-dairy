# ERD Specification (Entity Relationship Diagram)

```
[ROLES] 1───* [USERS] 1───* [USER_SESSIONS]
                 │
      ┌──────────┼──────────┐
      ▼          ▼          ▼
[TEACHERS]   [PARENTS]   [STUDENTS]
      │          │          │
      │          └────┬─────┘
      ▼               ▼
  [CLASSES] 1───* [PARENT_STUDENTS]
      │
  ┌───┴───┬───────────────┬────────────────┐
  ▼       ▼               ▼                ▼
[DIARY] [ATTENDANCE] [TIMETABLES]     [CIRCULARS]
```
