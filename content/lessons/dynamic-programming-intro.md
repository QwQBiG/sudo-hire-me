---
slug: "dynamic-programming-intro"
title: "动态规划入门：爬楼梯"
subject: "数据结构与算法"
description: "用每次走一阶或两阶的爬楼梯问题，写清状态、转移、初始值和边界。"
order: 74
minutes: 19
lab: "workbench"
objectives: ["定义恰好到达第 i 阶的方案数", "推导并填写 dp[0] 到 dp[5] 的状态表", "解释初始值、时间空间成本和输入边界"]
prerequisites: ["recursion", "complexity"]
---

# 动态规划入门：爬楼梯

## 先把问题说完整

有 `n` 阶楼梯，从地面走到第 `n` 阶；每次**只能向上走 1 阶或 2 阶**。两次选择的先后顺序不同就算不同方案，例如到第 3 阶的 `1+2` 与 `2+1` 是两种。`n` 是非负整数；`n=0` 时，把“什么也不做”算作 1 种方案。

先手数小例子：到 1 阶只有 `1`，到 2 阶有 `1+1` 和 `2`，到 3 阶有 `1+1+1`、`1+2`、`2+1`。目标是找到可以推到 `n=5` 甚至更大输入的规则，而不是背诵这几个答案。[MIT Mathematics for Computer Science 的 Climbing Stairs 一节](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/93cad640cf3ed0b23ef70688f452d4d5_MIT6_042JF10_notes.pdf)采用同样的计数约定。

## 先定义状态，再写公式

动态规划（Dynamic Programming，DP）把原问题拆成会重复出现的子问题，保存已求出的结果，避免反复计算。在这里定义状态（State）`dp[i]` 为**恰好到达第 i 阶的走法数**，不是“走到 i 以下任意一阶”的总数。

到第 `i` 阶的最后一步只有两种互不重叠的可能：

- 最后走 1 阶：此前必须恰好到 `i-1` 阶，共 `dp[i-1]` 种。
- 最后走 2 阶：此前必须恰好到 `i-2` 阶，共 `dp[i-2]` 种。

所以对 `i>=2`，状态转移（Transition）为 `dp[i] = dp[i-1] + dp[i-2]`。两类按“最后一步长度”划分，互不重复也没有遗漏。若允许一次走 3 阶，或不允许连续走两个 2 阶，状态与转移都必须重新检查；公式不是所有楼梯题的通用答案。

初始化（Base Cases）是 `dp[0]=1` 和 `dp[1]=1`。`dp[0]=1` 代表“空方案”恰有一种，它让 `dp[2]=dp[1]+dp[0]=2` 自然成立。将它误设为 0，会错误地只算出到第 2 阶的 `1+1`，漏掉直接走 2 阶。`dp[1]=1` 则是单走一阶。

## 逐步推演

### 明确 0 阶与 1 阶

固定本例 `n=5`。空方案走到 0 阶，故 `dp[0]=1`；一步走 1 阶，故 `dp[1]=1`。此时尚未计算 2 至 5 阶。

| i | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| dp[i] | 1 | 1 | 待算 | 待算 | 待算 | 待算 |

### 填入第 2 阶

`dp[2]=dp[1]+dp[0]=1+1=2`。两条方案分别是 `1+1` 与 `2`；`dp[0]` 的空方案与最后走 2 阶拼接成后一条。

| i | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| dp[i] | 1 | 1 | 2 | 待算 | 待算 | 待算 |

### 填入第 3 阶

`dp[3]=dp[2]+dp[1]=2+1=3`。最后走 1 阶的两条来自第 2 阶；最后走 2 阶的一条来自第 1 阶。

| i | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| dp[i] | 1 | 1 | 2 | 3 | 待算 | 待算 |

### 填入第 4 阶

`dp[4]=dp[3]+dp[2]=3+2=5`。此时两项来源都已在表里，不需要重新枚举全部 5 条具体路径。

| i | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| dp[i] | 1 | 1 | 2 | 3 | 5 | 待算 |

### 填入第 5 阶

`dp[5]=dp[4]+dp[3]=5+3=8`。这 8 条方案分成“最后走 1 阶”的 5 条和“最后走 2 阶”的 3 条。

| i | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| dp[i] | 1 | 1 | 2 | 3 | 5 | 8 |

## 为什么要保存结果

若直接按照递推式递归求 `ways(5)`，它会分别求 `ways(4)` 和 `ways(3)`；而求 `ways(4)` 时又会求一次 `ways(3)`。输入变大后，相同子问题会重复展开很多次。保存 `dp[0]...dp[n]` 后，每个状态只计算一次，这叫自底向上（Bottom-Up）的制表（Tabulation）。自顶向下（Top-Down）的记忆化搜索（Memoization）也能避免重复计算，但需要处理递归栈。[MIT 6.006 Dynamic Programming I 讲义](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/113a6ea73c41ca9c8a817be58c99e3e4_lec19.pdf)说明了“递归加结果复用”的核心思路。

## 面试回答

动态规划先定义子问题状态，再找出状态依赖并保存结果。本题令 `dp[i]` 为每次走 1 或 2 阶时恰好到第 i 阶的方案数；按最后一步分类，`dp[i]=dp[i-1]+dp[i-2]`，初始 `dp[0]=dp[1]=1`。假设每个计数都能用一个机器字表示，自底向上依次计算到 n，时间 `O(n)`、保存整张表的空间 `O(n)`；如果只求最终答案，可只保留前两项，降为 `O(1)` 额外空间。公式依赖题目的步长与计数约定，不能省略边界条件。

## 从表格写成程序

从表格转成程序，必须先填写 `dp[0]`，仅当 `n>=1` 才填写 `dp[1]`，然后从 `i=2` 向上填。本课示例明确拒绝不属于题意的输入，而不把数组越界或整数溢出当作“正常答案”。

## 多语言示例

依次求 `n=0,1,2,5`，预期输出 `1 1 2 8`。各版都保留整张表。约定斐波那契数列从 `F₀=0, F₁=1` 开始，则 `dp[n]=Fₙ₊₁`。有符号 64 位整数最多存到 `F₉₂`，无符号 64 位整数最多存到 `F₉₃`，因此两种实现分别把 n 限制在 91 和 92 以内。

### C

```c
#include <inttypes.h>
#include <stdbool.h>
#include <stdio.h>

bool climb_ways(int n, uint64_t *answer) {
    if (n < 0 || n > 92 || !answer) return false;
    uint64_t dp[93] = {1, 1};
    for (int i = 2; i <= n; ++i)
        dp[i] = dp[i - 1] + dp[i - 2];
    *answer = dp[n];
    return true;
}

int main(void) {
    const int cases[] = {0, 1, 2, 5};
    for (int i = 0; i < 4; ++i) {
        uint64_t count;
        if (!climb_ways(cases[i], &count)) return 1;
        printf("%" PRIu64 "%c", count, i == 3 ? '\n' : ' ');
    }
    return 0;
}
```

这里总是预留 93 个槽位，`n=0` 时也有 `dp[1]` 的空间。若只分配 `n+1` 个槽位，写 `dp[1]` 前必须先检查 n。

### C++

```cpp
#include <cstdint>
#include <iostream>
#include <stdexcept>
#include <vector>

std::uint64_t climbWays(unsigned n) {
    if (n > 92) throw std::out_of_range("n is too large for uint64_t");
    std::vector<std::uint64_t> dp(n + 1);
    dp[0] = 1;
    if (n >= 1) dp[1] = 1;
    for (unsigned i = 2; i <= n; ++i) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
}

int main() {
    std::cout << climbWays(0) << ' ' << climbWays(1) << ' '
              << climbWays(2) << ' ' << climbWays(5) << '\n';
}
```

此题的 `dp[n]` 等于斐波那契数列的第 `n+1` 项；对 `uint64_t`，本程序只接受 `n<=92`，以免超出固定宽度范围。它是实现边界，不是动态规划定义的一部分。

### Python 3

```python
def climb_ways(n):
    if isinstance(n, bool) or not isinstance(n, int) or n < 0:
        raise ValueError("n must be a nonnegative integer")
    dp = [0] * (n + 1)
    dp[0] = 1
    if n >= 1:
        dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

print(climb_ways(0), climb_ways(1), climb_ways(2), climb_ways(5))
```

Python 的 `bool` 是 `int` 的子类，这里显式拒绝布尔值作为台阶数。整数可自动扩展精度，但非常大的输入仍会增加计算和存储成本。

### Rust

```rust
fn climb_ways(n: usize) -> Option<u64> {
    if n > 92 { return None; }
    let mut dp = vec![1_u64; n + 1];
    for i in 2..=n {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    Some(dp[n])
}

fn main() {
    let counts = [0, 1, 2, 5].map(|n| climb_ways(n).unwrap().to_string());
    println!("{}", counts.join(" "));
}
```

`usize` 排除了负数。超过上限返回 `None`，这里只对四个已知合法输入解包。

### Zig

```zig
const std = @import("std");

fn climbWays(n: usize) !u64 {
    if (n > 92) return error.TooManySteps;
    var dp: [93]u64 = undefined;
    dp[0] = 1;
    dp[1] = 1;
    var i: usize = 2;
    while (i <= n) : (i += 1) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

pub fn main() !void {
    std.debug.print("{d} {d} {d} {d}\n", .{
        try climbWays(0), try climbWays(1), try climbWays(2), try climbWays(5),
    });
}
```

循环只读已经填好的两格，未使用的槽位无需初始化。

### Java

```java
public class Main {
    static long climbWays(int n) {
        if (n < 0 || n > 91) throw new IllegalArgumentException();
        long[] dp = new long[n + 1];
        dp[0] = 1;
        if (n >= 1) dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }

    public static void main(String[] args) {
        System.out.printf("%d %d %d %d%n",
            climbWays(0), climbWays(1), climbWays(2), climbWays(5));
    }
}
```

`long` 有符号。把无符号版本的 `92` 原样抄过来会让结果溢出。

### Kotlin

```kotlin
fun climbWays(n: Int): Long {
    require(n in 0..91)
    val dp = LongArray(n + 1)
    dp[0] = 1L
    if (n >= 1) dp[1] = 1L
    for (i in 2..n) dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]
}

fun main() {
    println(listOf(0, 1, 2, 5).joinToString(" ") { climbWays(it).toString() })
}
```

`2..n` 含右端点，n 小于 2 时循环为空。

## 能否只保留相邻两格

按每次数值运算为常数时间的模型，填表有 `n+1` 个状态，每个状态只做常数次工作，时间 `O(n)`、表空间 `O(n)`。若讨论任意大的精确整数，单次加法也会随着位数增加而更贵。

仅要求最终答案时，可用两个变量保存前两项。这里必须先算出新值再覆盖旧值，否则第二项可能拿到已经更新的第一项；若题目还要求恢复或展示每个中间方案数，则完整表更直接。

## 边界和反例

| n | 正确答案 | 为什么要单独想清楚 |
| --- | --- | --- |
| 0 | 1 | 什么也不做是一种空方案；这是本课的计数约定 |
| 1 | 1 | 只有一次走 1 阶 |
| 2 | 2 | `1+1` 与 `2`，能检验 `dp[0]` 是否正确 |
| 5 | 8 | 可由完整状态表推得，不靠猜测 |

若把 `dp[0]=0`，将得到 `dp[2]=1`，漏算直接跨两阶。若循环从 `i=1` 开始访问 `dp[i-2]`，在不少语言中会读到无效下标；Python 的负下标甚至会指向列表尾部，可能产生不报错但错误的值。这说明先写初始化和合法下标范围比死记转移式更重要。

## 常见误区

- **“动态规划就是写一个公式。”** 还须定义状态含义、合法转移、初始值和计算顺序；少一项都可能出错。
- **“`dp[0]=0`，因为没走所以没有方案。”** 本课把空路径算作一种，才能正确生成一次走 2 阶的方案。
- **“递归写法与制表速度一样。”** 不缓存的直接递归会反复计算相同子问题；缓存或自底向上填表才复用结果。
- **“所有爬楼梯题都用这条转移。”** 题目若允许 3 阶、设有不可踩台阶或限制步法，状态和转移需要重推。
- **“O(1) 空间版本能随时给出整张表。”** 两个变量只保存相邻状态，无法直接提供全部中间值。

## 选择题

在本课每次走 1 或 2 阶的计数约定下，若错误地把 `dp[0]` 初始化为 0、`dp[1]` 仍为 1，那么程序算出的 `dp[2]` 是多少，漏掉了哪种方案？

- A. 算出 0；漏掉 `1+1`
- B. 算出 1；漏掉直接走 `2`
- C. 算出 1；漏掉 `1+1`
- D. 算出 2；没有漏掉方案

**答案：B。** 转移得到 `dp[2]=dp[1]+dp[0]=1+0=1`。`dp[1]` 后接一步得到 `1+1`，被设为 0 的 `dp[0]` 本应贡献直接跨 2 阶的方案。A、D 计算值错误；C 把漏掉的路径认反了。

## 开放题

每次可以爬 1 阶或 2 阶楼梯，怎样用动态规划计算恰好爬到第 n 阶的走法数，并减少所需的存储空间？

## 面试追问

**每次爬 1 阶或 2 阶，计算走法数时，什么条件下能把动态规划表压缩成两个变量？**

当转移只依赖前两项、且输出只需 `dp[n]` 时，可以滚动保存 `dp[i-2]` 和 `dp[i-1]`，每轮计算新值后整体前移，额外状态数量为常数。若还要输出完整状态表或回溯具体选择路径，压缩前应先确认这些信息是否仍可恢复。

**爬 5 阶楼梯，每次走 1 阶或 2 阶，第 3 阶不能踩但可以跨过，共有几种走法？** 把 `dp[3]` 设为 0，表示没有合法路径停在第 3 阶。第 4 阶仍可以从第 2 阶直接跨上来。整张表是 `1, 1, 2, 0, 2, 2`，最后两种走法是 `1+1+2+1` 和 `2+2+1`。

## 参考资料

- [MIT 6.042J：Climbing Stairs 的计数边界与递推](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/93cad640cf3ed0b23ef70688f452d4d5_MIT6_042JF10_notes.pdf)
- [MIT 6.006：Dynamic Programming I 与子问题复用](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/113a6ea73c41ca9c8a817be58c99e3e4_lec19.pdf)
