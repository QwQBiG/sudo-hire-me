---
slug: "sql-pagination"
title: "ORDER BY 与分页边界"
subject: "数据库"
description: "同分记录如何稳定分到两页，为什么 LIMIT 不能替代明确排序。"
order: 135
minutes: 17
lab: "sql"
objectives: ["解释无 ORDER BY 时结果顺序不受保证", "给并列排序键添加唯一破平局键", "区分 OFFSET 分页与游标分页的风险"]
prerequisites: ["sql-basics", "sql-grouping"]
---

# ORDER BY 与分页边界

## 面试回答

同分时只按分数排序，先后没有保证。我会用稳定且唯一的记录编号打破平局。即使顺序已确定，第一页之后若有更高分插到最前面，再跳过固定行数，上一页末行就可能重复。若前面的行被删除，后面的行又可能被跳过。

假设分数非空，上一页最后一行是 80 分、编号 17。下一页应包含同为 80 分且编号更大的行，以及所有更低分的行。

```sql
SELECT id, score FROM grades
WHERE (score = 80 AND id > 17) OR score < 80
ORDER BY score DESC, id ASC
LIMIT 20;
```

这种游标分页（Keyset Pagination）按排序键继续查。若分数本身变化，记录仍可能跨过游标。要精确复现同一份榜单，还需稳定的数据快照。[SQLite 排序规则](https://www.sqlite.org/lang_select.html#the_order_by_clause)

## 同分时为什么需要第二个键

实验的 `scores` 初始行按 SQLite `rowid` 为 `(1,1,80)、(2,1,90)、(3,2,60)`，三元组依次是 `(rowid, student_id, score)`。再插入 `(4,3,80)` 后，按分数降序排列时，两条 80 分记录谁先谁后若没有第二个排序键就没有保证。用唯一的 `rowid ASC` 打破平局：

```text
排序后：(rowid 2, 90) → (rowid 1, 80) → (rowid 4, 80) → (rowid 3, 60)
第一页 2 行：2、1
第二页 2 行：4、3
```

这里使用 SQLite 普通有 rowid 的表；在其他数据库或 `WITHOUT ROWID` 表中，应使用业务定义的唯一主键，而不是照搬 `rowid`。[SQLite 官方文档：Rowid Tables](https://www.sqlite.org/rowidtable.html)

## 实验代码

```sql
INSERT INTO scores (student_id, score) VALUES (3, 80);

SELECT rowid AS record_id, student_id, score
FROM scores
ORDER BY score DESC, rowid ASC
LIMIT 2 OFFSET 0;

SELECT rowid AS record_id, student_id, score
FROM scores
ORDER BY score DESC, rowid ASC
LIMIT 2 OFFSET 2;
```

运行后，两份结果分别对应上面的第一页和第二页。把 `rowid ASC` 去掉，当前这次运行**可能**仍然得到看似相同的顺序，但不构成查询语义保证。把 `ORDER BY` 完全去掉，不能用偶然观察到的插入顺序当作可靠分页规则。[SQLite 官方文档：ORDER BY](https://www.sqlite.org/lang_select.html#the_order_by_clause)

## OFFSET 的两个问题

假设第一页查询后，有新纪录插入并排到原第一页前面。第二页仍用 `OFFSET 2`，它跳过的是**新结果集**的前两行，可能把上一页最后一行再次取出。删除也可能造成漏行。即使排序键唯一，独立执行的两个分页查询不自动共享同一个数据快照。深分页还可能为了跳过很多行而做大量工作，具体代价由索引和执行计划决定。

游标方式可以记录上页末行 `(score=80,rowid=1)`，按本例降序/升序顺序继续时，后续条件可写为 `score < 80 OR (score = 80 AND rowid > 1)`，再配合同样的 `ORDER BY` 与 `LIMIT`。若业务必须看到完全一致的静态结果，还要考虑事务快照或其他一致性方案。

## 常见误区

- **“LIMIT 自带固定顺序。”** LIMIT 只限制行数，不能替代 ORDER BY。
- **“ORDER BY score 就足够稳定分页。”** 分数并列时还需要唯一的破平局键。
- **“游标分页彻底解决并发更新问题。”** 它减轻 OFFSET 的位移问题，但排序键变动或跨请求快照差异仍须处理。

## 开放题

成绩榜按分数从高到低分页，同分的人很多，翻页期间还会插入新成绩。为什么有人会重复出现或被漏掉，你会怎样设计排序和翻页条件？

## 选择题

按 `score DESC` 每页显示两行，多条记录同分。为了使页面边界有确定顺序，最关键的补充是什么？

- A. 去掉 ORDER BY，让数据库选择最快的顺序
- B. 在 ORDER BY 最后加入唯一且稳定的记录键
- C. 只增加 OFFSET 数值
- D. 将 LIMIT 改为更大的数字

**答案：B。** 唯一的破平局键确定同分行的相对顺序。A 没有顺序保证，C、D 都不会解决并列键的未定义顺序。

## 面试追问

**成绩按分数降序、编号升序排列。上一页停在 80 分的 17 号，还有 80 分的 18 号和 79 分的 2 号，下一页该取谁？** 两人都在游标之后，先取 18 号再取 2 号。只有同分时才比较编号。若把条件写成 `score <= 80 AND id > 17`，编号较小但分数更低的 2 号会被漏掉。

**降序成绩榜已读到 80 分，若下一页查询前一名尚未展示的学生从 75 分改成 85 分，按游标翻页还能看到他吗？** 按最新数据继续向后查会漏掉他。第一页生成时他排在后面，第二页查询时又已跑到游标前面。若要求完整复现某一时刻的榜单，可以给榜单固定版本，所有页都查同一个版本。

## 参考资料

- [SQLite 官方文档：SELECT](https://www.sqlite.org/lang_select.html)
- [SQLite 官方文档：Rowid Tables](https://www.sqlite.org/rowidtable.html)
