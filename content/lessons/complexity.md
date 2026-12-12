---
slug: "complexity"
title: "时间与空间复杂度"
subject: "数据结构与算法"
description: "从实际执行次数推导增长阶，分清大 O、最坏情况和额外空间。"
order: 43
minutes: 15
lab: "complexity"
objectives: ["明确输入规模与基本操作", "从循环次数推导渐近复杂度", "区分时间、空间和不同情况的分析"]
prerequisites: ["memory-units"]
---

# 时间与空间复杂度

## 面试回答

时间复杂度（Time Complexity）描述基本操作数量随输入规模增长的趋势；空间复杂度（Space Complexity）描述所需存储随规模增长的趋势。大 O 记号（Big O Notation）表示渐近上界，Θ 表示渐近紧确界。分析时先定义 n、计算模型和操作，再确定讨论最坏、平均还是摊还情况。忽略常数和低阶项是为了比较增长趋势，不等于它们不影响真实运行时间。额外空间还要包含递归调用栈等开销，并说明是否计入输入和输出。

## 从零理解

假设程序要处理 n 个学生成绩，n 就是输入规模（Input Size）。计算“每位学生加一次分”大约需要 n 次操作，检查所有两两组合则可能需要与 n² 同阶的操作。

复杂度不是用秒作单位。同样的算法在不同机器上会有不同耗时；复杂度主要帮助判断数据量增长以后，成本会怎样增长。

在常见的随机访问机器（Random Access Machine，RAM）计算模型中，固定宽度数值的一次访问、比较和加法通常按常数成本分析。这里的 RAM 是算法计算模型，不是在单独讨论内存条。

如果操作处理任意长整数或长字符串，就不能总把一次加法、一次比较视为 O(1)。先选清楚基本操作，结论才有适用范围。[Open Data Structures：计算模型与渐近记号](https://opendatastructures.org/newhtml/ods/latex/intro.html)

## 常见增长阶怎样读

| 增长阶 | 典型情形 | n 翻倍后的主要增长 |
| --- | --- | --- |
| O(1) | 固定宽度数组的一次下标访问 | 有界，不随 n 增长 |
| O(log n) | 每次把候选区间缩小一半 | 只增加常数量级的步骤 |
| O(n) | 扫描所有元素 | 约 2 倍 |
| O(n log n) | 典型高效比较排序 | 略多于 2 倍 |
| O(n²) | 枚举元素对 | 约 4 倍 |

表中的倍数用于理解对应主导项的趋势，不是用大 O 上界承诺某段程序的精确运行时间。

对数的底数只造成常数倍差异，所以渐近分析常写 `log n`。二分查找的具体次数则通常用 `log₂ n` 来解释。

## 逐步推演

### 第一步：固定要数的操作

下面把所有满足 `0 ≤ j < i < n` 的下标对各计数一次。暂不保存这些对，只增加计数器。

```text
count = 0
对每个 0 ≤ i < n 的整数 i
    对每个 0 ≤ j < i 的整数 j
        count += 1
返回 count
```

本例 n 是非负整数。把 `count += 1` 作为要精确计数的操作，n 为 4 和 8 时分别返回 `6`、`28`。这不代表循环条件等其他语句完全没有成本。

### 第二步：逐轮列出 n = 4 的状态

| i | j 的取值 | 本轮新增次数 | 累计 count |
| --- | --- | --- | --- |
| 0 | 没有合法 j | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 2 | 0、1 | 2 | 3 |
| 3 | 0、1、2 | 3 | 6 |

这里不是“有两个循环，所以恰好执行 4 × 4 次”。内层上界随着 i 改变，需要先求每轮次数，再相加。

### 第三步：从具体数字推到一般规模

计数语句的次数是等差数列之和：

`T(n) = 0 + 1 + 2 + ... + (n - 1) = n(n - 1) / 2`

展开得到 `n² / 2 - n / 2`。随着 n 增大，二次项主导增长，因此该循环结构的时间复杂度是 Θ(n²)，也可以说属于 O(n²)。

外层推进和条件检查只增加低阶项或同阶的常数倍开销，不改变这个结论。n 为 0 或 1 时循环体计数为 0，公式也成立。

### 第四步：核对增长与空间

| n | 精确计数 n(n - 1) / 2 | 与上一个规模比较 |
| --- | --- | --- |
| 4 | 6 | 起点 |
| 8 | 28 | 约 4.67 倍 |
| 16 | 120 | 约 4.29 倍 |

小规模时并不恰好翻 4 倍；随着 n 增大，二次主导项的比例越来越接近 4。

程序只使用 `n、i、j、count` 等固定数量的数值变量，按固定宽度数值模型分析，辅助空间（Auxiliary Space）为 O(1)。如果把所有下标对存入数组，输出存储就会增长为 Θ(n²)。

## 多语言示例

依次令 n 为 `0、1、4、8、16`，预期输出 `0 0 6 28 120`。前两项都没有两个不同的下标可以配对。后面三项对应上表。这里按源码中的计数规则核对结果，实际机器指令可能经过编译器优化。

### C

```c
#include <stdio.h>

long long count_pairs(int n) {
    long long count = 0;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < i; ++j)
            ++count;
    return count;
}

int main(void) {
    const int cases[] = {0, 1, 4, 8, 16};
    for (int k = 0; k < 5; ++k)
        printf("%lld%c", count_pairs(cases[k]), k == 4 ? '\n' : ' ');
    return 0;
}
```

计数增长比下标快。即使单个下标用 `int` 就够，也要单独检查计数器能否容纳所有配对。

### C++

```cpp
#include <iostream>

long long countPairs(int n) {
    long long count = 0;
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < i; ++j)
            ++count;
    return count;
}

int main() {
    for (int n : {0, 1, 4, 8, 16})
        std::cout << countPairs(n) << (n == 16 ? '\n' : ' ');
}
```

循环只保留计数器。把每对 `(i,j)` 都加入容器会让存储量也跟着配对数增长。

### Python 3

```python
def count_pairs(n):
    count = 0
    for i in range(n):
        for j in range(i):
            count += 1
    return count

print(*(count_pairs(n) for n in [0, 1, 4, 8, 16]))
```

`range(i)` 从 0 开始，停在 i 之前。`range(0)` 是空序列，所以第一轮不会计数。

### Rust

```rust
fn count_pairs(n: u32) -> u64 {
    let mut count = 0;
    for i in 0..n {
        for _ in 0..i {
            count += 1;
        }
    }
    count
}

fn main() {
    let counts = [0, 1, 4, 8, 16].map(count_pairs);
    println!("{}", counts.map(|x| x.to_string()).join(" "));
}
```

`_` 表示循环体不需要读取下标 j。每次迭代仍然对应一个合法的下标对。

### Zig

```zig
const std = @import("std");

fn countPairs(n: usize) u64 {
    var count: u64 = 0;
    for (0..n) |i| {
        for (0..i) |_| {
            count += 1;
        }
    }
    return count;
}

pub fn main() void {
    const cases = [_]usize{ 0, 1, 4, 8, 16 };
    for (cases, 0..) |n, k| {
        if (k > 0) std.debug.print(" ", .{});
        std.debug.print("{d}", .{countPairs(n)});
    }
    std.debug.print("\n", .{});
}
```

`0..i` 恰好有 i 个下标，不需要先算 `i-1`。即使 i 是无符号整数 0，也不会出现下溢。

### Java

```java
public class Main {
    static long countPairs(int n) {
        long count = 0;
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < i; ++j)
                ++count;
        return count;
    }

    public static void main(String[] args) {
        int[] cases = {0, 1, 4, 8, 16};
        for (int k = 0; k < cases.length; ++k) {
            if (k > 0) System.out.print(" ");
            System.out.print(countPairs(cases[k]));
        }
        System.out.println();
    }
}
```

改用公式核对时，可写 `(long) n * (n - 1) / 2`。先提升类型，避免乘法先按 `int` 执行再转换。

### Kotlin

```kotlin
fun countPairs(n: Int): Long {
    var count = 0L
    for (i in 0 until n) {
        for (j in 0 until i) count++
    }
    return count
}

fun main() {
    val cases = listOf(0, 1, 4, 8, 16)
    println(cases.joinToString(" ") { countPairs(it).toString() })
}
```

`0 until i` 不包含 i。若改为 `0..i`，就会多统计每个元素和自身配成的 n 对。

## 增长曲线实验

实验对比固定一次、反复减半、扫描元素、枚举无序数对和双重全扫描。图中纵坐标是 `log₂(次数 + 1)`，便于在同一幅图里看清不同量级；曲线高度不等同于真实耗时，卡片中的数字才是精确次数。

“反复减半”精确指 `while (n > 0) { n = floor(n / 2); count++; }`，正整数输入共执行 `floor(log₂ n) + 1` 次。它不是二分查找在任意目标上的固定比较次数。无序数对则统计 `0 ≤ j < i < n`，在 `n = 1` 时为零次，也不会改变它在大规模上的二次增长阶。

## 大 O 不等于最坏情况

大 O 是一种数学界限，最坏情况（Worst Case）则是在同一规模的不同输入中挑成本最大的情况。这是两个不同维度。

例如顺序查找：目标就在第一项时，最好情况是 Θ(1)；目标不存在时，要看完 n 项，最坏情况是 Θ(n)。两种情况都可以各自写上界。

平均情况（Average Case）需要说明输入的概率假设；摊还分析（Amortized Analysis）考察一系列操作的总成本如何分摊，不是先假设“坏情况很少发生”。

Θ(n²) 同时提供匹配的渐近上下界。O(n³) 也是二次函数的合法但较松上界；面试通常期待你给出有意义的紧界，而不是任意很大的上界。

## 常见误区

- **“两个循环一定是 O(n²)。”** 先看循环是否嵌套，以及各轮执行次数；顺序执行两个线性循环仍是 O(n)。
- **“O(1) 就是只执行一步。”** 固定做 100 次也可能是 O(1)，关键是是否随输入规模增长。
- **“没有创建数组，所以额外空间一定是 O(1)。”** 递归调用栈和其他动态状态也要计入。
- **“复杂度更低，小输入就一定更快。”** 常数、缓存、分配和运行环境都会影响实际耗时。

## 选择题

程序先完整扫描 n 个元素，再独立扫描同一批元素一次；每次处理一个元素的成本是 O(1)。总时间的紧确增长阶是什么？

- A. Θ(1)
- B. Θ(log n)
- C. Θ(n)
- D. Θ(n²)

**答案：C。** 两段顺序执行的扫描次数相加，为 `n + n = 2n`，不是相乘。Θ 记号忽略固定倍数 2，得到 Θ(n)。D 把先后执行误当成嵌套执行。

## 开放题

你会怎样分析一个算法的时间和空间复杂度，大 O 和 Θ 各说明什么？

## 面试追问

**如果只要知道 n 个元素能组成多少个不同的无序下标对，还需要两层循环吗？** 可以直接算 `n(n−1)/2`。在固定宽度、结果和中间值都能表示的前提下，求个数只需 Θ(1) 时间。若要逐对输出，光写出这些下标对就需要 Θ(n²) 次操作。

**一个算法是 O(n)，另一个是 O(n log n)，前者一定更快吗？** 这两个上界还不足以比较，线性函数也满足 O(n log n)。即使知道确切的操作次数分别是 `100n` 和 `n log₂ n`，在 `n = 16` 时，前者要做 1600 次，后者只要 64 次。比较实际耗时还要看每次操作的代价。

**两层循环一定要花 Θ(n²) 时间吗？** 看内层指针总共走了多少步。假设外层循环执行 n 次，内层指针从 0 开始，每次只加 1，到 n 就停，换一轮也不归零。内层总共最多走 n 步，若每步和每轮的其余工作都是常数时间，整体就是 Θ(n)。

## 参考资料

- [Princeton Algorithms：算法分析与成本模型](https://algs4.cs.princeton.edu/14analysis/)
- [Open Data Structures：接口、渐近记号与计算模型](https://opendatastructures.org/newhtml/ods/latex/intro.html)
