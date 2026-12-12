---
slug: "greedy-basics"
title: "贪心入门：最多能排几个活动"
subject: "数据结构与算法"
description: "用区间调度理解何为有证明的局部选择，比较最早开始和最早结束两种规则。"
order: 72
minutes: 21
lab: "workbench"
objectives: ["从反例否定最早开始规则", "按最早结束顺序选出最多不重叠活动", "用交换论证解释正确性与适用范围"]
prerequisites: ["sorting-stability", "two-pointers-basic"]
---

# 贪心入门：最多能排几个活动

## 一个看起来容易选错的问题

给出若干活动，每项用半开时间段 `[开始,结束)` 表示；结束时间等于另一个开始时间时，两项可以连续安排。目标是选出**数量最多**、彼此不重叠的活动。例子：

| 活动 | 时间段 |
| --- | --- |
| A | `[0,5)` |
| B | `[1,2)` |
| C | `[2,3)` |
| D | `[3,4)` |
| E | `[4,5)` |

“最早开始就先选”会先选 A，只得到 1 项；选 B、C、D、E 可以得到 4 项。贪心算法（Greedy Algorithm）不是“随便选当前看起来好的一项”，而是针对**特定目标**选择一条可以证明不会损失最优解的规则。

对这个“不带权、最大数量”的区间调度问题，正确规则是**优先结束最早的活动**：它最早释放后面的时间。先按结束时刻排序，逐项检查开始时刻是否 `≥` 已选最后一项的结束时刻；是就加入，否则跳过。

## 逐步推演

### 排出候选顺序

按结束时刻排序，结束时间依次为 2、3、4、5、5；在同为 5 时按开始时刻排序，本课顺序为 `B,C,D,A,E`。已选集合 `[]`，可用时间起点视为负无穷。

### 先选 B

B 在 `[1,2)`，最早结束；选后集合 `[B]`，最后结束时刻为 `2`。C 的开始时刻正好是 `2`，所以按半开区间约定可衔接。

### 衔接 C 与 D

C `[2,3)` 满足 `2≥2`，加入后 `[B,C]`、最后结束 `3`；D `[3,4)` 满足 `3≥3`，加入后 `[B,C,D]`、最后结束 `4`。

### 拒绝 A，再选 E

A 虽然到 5 才结束，但开始 0 小于最后结束 4，会与已选活动冲突，跳过。E `[4,5)` 满足 `4≥4`，得到 `[B,C,D,E]`，共 4 项。

### 检查“最早开始”反例

如果另一条规则先挑 A `[0,5)`，B、C、D、E 均与 A 重叠，只能得到 `[A]` 一项。这一反例足以否定“最早开始一定最优”，但还不能单靠一个例子证明“最早结束总最优”。

## 为什么最早结束不会吃亏

设当前还没安排的活动里，贪心选了结束最早的 `g`。考虑某个最优方案的第一项 `o`。因为 `g` 是最早结束，`finish(g)≤finish(o)`；用 `g` 替换最优方案中的 `o`，后面原本能接在 `o` 之后的活动，仍能接在更早或同时结束的 `g` 之后。于是存在一个最优方案以 `g` 开头。对剩余可衔接活动重复此论证，逐步得到贪心解。这个**交换论证**比“看起来空出更多时间”更完整。

输入有 `n` 项，排序 `O(n log n)`，一次扫描 `O(n)`，总时间 `O(n log n)`。若输入已经按结束时刻排序，扫描本身是 `O(n)`。除存储排序副本和答案外，扫描状态只需最后结束时刻。

## 面试回答

允许上一场结束时下一场立即开始。按结束时间升序排序，每次选与已安排会议兼容、结束最早的一场。取任意最优方案，用全局最早结束的会议换掉它的第一场。新会议结束得更早或一样早，后面每场仍能照常开，总场数不变。对剩下的候选重复同样的论证，就能保证场数最多。排序和扫描共需 `O(n log n)` 时间。若改成最大化总收益，这个证明就不成立了。

## 多语言示例

五项活动 A 到 E 的时间段依次是 `[0,5)、[1,2)、[2,3)、[3,4)、[4,5)`，预期输出 `B C D E`。所有活动都满足 `start < finish`。排序时先比结束时间，再比开始时间。扫描时只检查 `start >= last_end`。

### C

```c
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct { char name; int start, finish; } Job;

int compare(const void *p, const void *q) {
    const Job *a = p, *b = q;
    if (a->finish != b->finish) return a->finish < b->finish ? -1 : 1;
    return (a->start > b->start) - (a->start < b->start);
}

int main(void) {
    Job jobs[] = {{'A',0,5}, {'B',1,2}, {'C',2,3}, {'D',3,4}, {'E',4,5}};
    size_t n = sizeof jobs / sizeof jobs[0];
    qsort(jobs, n, sizeof jobs[0], compare);
    int last = INT_MIN;
    for (size_t i = 0; i < n; ++i) {
        if (jobs[i].start < last) continue;
        printf("%c ", jobs[i].name);
        last = jobs[i].finish;
    }
    putchar('\n');
    return 0;
}
```

比较函数使用关系运算确定大小，避免直接将两个时间相减导致有符号整数溢出。C 标准没有承诺 `qsort` 的最坏时间复杂度。

### C++

```cpp
#include <algorithm>
#include <iostream>
#include <limits>
#include <vector>

struct Job { char name; int start, finish; };

int main() {
    std::vector<Job> jobs{{'A',0,5},{'B',1,2},{'C',2,3},{'D',3,4},{'E',4,5}};
    std::sort(jobs.begin(), jobs.end(), [](const Job& a, const Job& b) {
        if (a.finish != b.finish) return a.finish < b.finish;
        return a.start < b.start;
    });
    int last_end = std::numeric_limits<int>::min();
    for (const Job& job : jobs) {
        if (job.start >= last_end) {
            std::cout << job.name << ' ';
            last_end = job.finish;
        }
    }
    std::cout << '\n';
}
```

### Python 3

```python
jobs = [('A', 0, 5), ('B', 1, 2), ('C', 2, 3), ('D', 3, 4), ('E', 4, 5)]
last_end = float('-inf')
chosen = []
for name, start, finish in sorted(jobs, key=lambda job: (job[2], job[1])):
    if start >= last_end:
        chosen.append(name)
        last_end = finish
print(' '.join(chosen))  # B C D E
```

### Rust

```rust
fn main() {
    let mut jobs = [('A',0,5), ('B',1,2), ('C',2,3), ('D',3,4), ('E',4,5)];
    jobs.sort_by_key(|&(_, start, finish)| (finish, start));
    let mut last = i32::MIN;
    for &(name, start, finish) in &jobs {
        if start >= last {
            print!("{} ", name);
            last = finish;
        }
    }
    println!();
}
```

元组按字典序比较，排序键 `(finish, start)` 的第一项决定优先级。

### Zig

```zig
const std = @import("std");
const Job = struct { name: u8, start: i32, finish: i32 };

fn earlier(_: void, a: Job, b: Job) bool {
    if (a.finish != b.finish) return a.finish < b.finish;
    return a.start < b.start;
}

pub fn main() void {
    var jobs = [_]Job{
        .{ .name = 'A', .start = 0, .finish = 5 },
        .{ .name = 'B', .start = 1, .finish = 2 },
        .{ .name = 'C', .start = 2, .finish = 3 },
        .{ .name = 'D', .start = 3, .finish = 4 },
        .{ .name = 'E', .start = 4, .finish = 5 },
    };
    std.mem.sort(Job, &jobs, {}, earlier);
    var last: i32 = std.math.minInt(i32);
    for (jobs) |job| {
        if (job.start < last) continue;
        std.debug.print("{c} ", .{job.name});
        last = job.finish;
    }
    std.debug.print("\n", .{});
}
```

排序比较器使用严格小于，时间相同的两项互不排在对方之前。判断活动能否紧邻时才用带等号的比较。

### Java

```java
import java.util.Arrays;
import java.util.Comparator;

public class Main {
    record Job(String name, int start, int finish) {}

    public static void main(String[] args) {
        Job[] jobs = {new Job("A",0,5), new Job("B",1,2), new Job("C",2,3),
                      new Job("D",3,4), new Job("E",4,5)};
        Arrays.sort(jobs, Comparator.comparingInt(Job::finish).thenComparingInt(Job::start));
        int last = Integer.MIN_VALUE;
        for (Job job : jobs) {
            if (job.start() < last) continue;
            System.out.print(job.name() + " ");
            last = job.finish();
        }
        System.out.println();
    }
}
```

这里用 Java 17 的 `record` 保存活动，`thenComparingInt` 只在结束时刻相同时比较开始时刻。

### Kotlin

```kotlin
data class Job(val name: String, val start: Int, val finish: Int)

fun main() {
    val jobs = listOf(Job("A",0,5), Job("B",1,2), Job("C",2,3),
                      Job("D",3,4), Job("E",4,5))
    val order = compareBy<Job> { it.finish }.thenBy { it.start }
    var last = Int.MIN_VALUE
    for (job in jobs.sortedWith(order)) {
        if (job.start < last) continue
        print(job.name + " ")
        last = job.finish
    }
    println()
}
```

`sortedWith` 返回排序后的列表，原始 `jobs` 顺序保持不变。

## 改了目标，规则也可能失效

假设 A `[0,5)` 收益 100，而 B、C、D、E 各收益 1。按最早结束选四项，总收益 4；只选 A 收益 100。如果目标改成“收益最大”，本课的最早结束规则就不正确，通常要重新建模为带权区间调度的动态规划。面试时先问清是“数量最多”还是“收益最大”，这会决定算法。

## 选择题

活动时间为 `A[0,5)、B[1,2)、C[2,3)、D[3,4)、E[4,5)`，首尾相接允许连续安排。要让互不重叠的活动数量最多，为什么优先选结束最早的活动？

- A. 因为最早结束规则在任何贪心问题都正确
- B. 因为最早开始的 A 会挡住四个短活动，而最早结束可以通过交换论证保持最优数量
- C. 因为活动按字母顺序排列
- D. 因为结束时间不能相同

**答案：B。** A 把具体问题扩大成错误的普遍命题；C 与目标无关；D 与本例不符，A、E 都在 5 结束。

## 开放题

只有一间会议室，怎样安排尽可能多场时间互不重叠的会议，如何证明你的选择是最优的？

## 面试追问

**活动允许首尾相接。若先挑持续时间最短的活动，剩下的再排，能保证场次最多吗？** 不能。考虑 `[0,4)、[3,5)、[4,8)`。中间那场只用 2 个时间单位，却同时挡住前后两场。若先选最早结束的 `[0,4)`，还能接上 `[4,8)`，共两场。

**活动按结束时间排序后，若两场结束时间相同，是否必须优先选择开始更晚的一场？** 只要两场都能接在当前安排之后，选谁留给后续的时间都一样。若其中一场开始太早，就跳过它，继续检查另一场。给开始时间规定次序能方便核对结果，但最大场数并不依赖这个次序。

## 参考资料

- [Princeton COS 423：Greedy Algorithms I 中的区间调度规则与证明](https://www.cs.princeton.edu/courses/archive/spring18/cos423/lectures/04GreedyAlgorithmsI-2x2.pdf)
