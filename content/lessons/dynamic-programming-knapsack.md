---
slug: "dynamic-programming-knapsack"
title: "0/1 背包：每件只选一次"
subject: "数据结构与算法"
description: "用三件物品和容量五填完整张状态表，理解不选与选的来源为何都在上一行。"
order: 75
minutes: 24
lab: "knapsack-grid"
objectives: ["定义前 i 件物品与容量 w 的状态", "填出 0/1 背包表并还原所选物品", "解释容量倒序压缩与伪多项式复杂度"]
prerequisites: ["dynamic-programming-intro", "array-linked-list"]
---

# 0/1 背包：每件只选一次

## 先把“最多值”说准确

有背包容量 `W=5`，三件物品只能各选 0 次或 1 次：A 重 2、价值 3；B 重 3、价值 4；C 重 4、价值 5。总重量不超过 5，问最大总价值。选择 A+B，重 `2+3=5`、值 `3+4=7`；只选 C 值 5，因此答案为 7。

0/1 背包（0/1 Knapsack）中的“0/1”指**每件物品不可重复选**。这与完全背包允许同一件物品重复拿不同。不要只背一个转移式，先定义状态：`dp[i][w]` 表示只考虑前 `i` 件物品、容量上限为 `w` 时的**最大价值**。容量是上限，不要求恰好装满。

## 只看上一行的两种选择

对第 i 件物品，重量 `weight_i`、价值 `value_i`：

- **不选**：答案是上一行同容量 `dp[i-1][w]`。
- **选**：仅当 `w≥weight_i`，答案候选是 `value_i+dp[i-1][w-weight_i]`。

两种都引用 `i-1` 行，保证同一件物品在这一轮只使用一次。若重量超过容量，只能不选。初始 `dp[0][w]=0`（没有物品时价值为 0），`dp[i][0]=0`（本课所有重量均为正）。

| 已考虑物品 / 容量 | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 无 | 0 | 0 | 0 | 0 | 0 | 0 |
| A | 0 | 0 | 3 | 3 | 3 | 3 |
| A、B | 0 | 0 | 3 | 4 | 4 | 7 |
| A、B、C | 0 | 0 | 3 | 4 | 5 | 7 |

例如 `dp[2][5]=max(dp[1][5]=3, 4+dp[1][2]=7)=7`；`dp[3][5]=max(dp[2][5]=7, 5+dp[2][1]=5)=7`，所以容量 5 时 C 不提高答案。实验逐格填写、点选已算格子可看到它依赖的上一行值。

## 从右下角还原选择

从 `dp[3][5]=7` 逆推：它等于 `dp[2][5]=7`，按本课平局优先“不选”的规则跳过 C。`dp[2][5]=7` 不等于 `dp[1][5]=3`，因此选 B，剩余容量 `5-3=2`。`dp[1][2]=3` 不等于 `dp[0][2]=0`，选 A，剩余容量 0。反向整理得到 A+B。若有多个最优组合，这种比较法只还原其中一个。

## 面试回答

0/1 背包把 `dp[i][w]` 定义为前 i 件、容量上限 w 的最大价值。第 i 件不能选时沿用 `dp[i-1][w]`；能选时取“不选”与“价值加上上一行剩余容量答案”的较大值。初始第 0 行为 0，填表时间 `O(nW)`、空间 `O(nW)`；只求价值可压成 `O(W)`，但容量必须从大到小更新，以免一件物品在同一轮被重复使用。`O(nW)` 对数值 W 是多项式，但若 W 以二进制输入，不能无条件称为输入位长的多项式时间，属于伪多项式复杂度。

## 一维压缩为什么要倒序

假设只有一件 A（重 2、值 3），容量 4，且一维表 `f` 初始全 0。若从小到大更新，先得到 `f[2]=3`，接着算 `f[4]=max(0,3+f[2])=6`，把同一件 A 选了两次，已变成完全背包式行为。倒序从 4 到 2 时，计算 `f[4]` 仍看见**本轮之前**的 `f[2]=0`，不会重复拿 A。若还要像本课那样直接展示完整表和简单回溯，保留二维表更合适。

## 多语言示例

用 A(2,3)、B(3,4)、C(4,5) 和容量 5 填二维表，回溯时平局不选当前物品。预期先输出最大价值 `7`，再按输入顺序输出 `A B`，空格与换行均为分隔符。本例重量均为正、价值非负、容量为非负整数，价值之和能用各版整数类型表示。

### C

```c
#include <stdio.h>

int main(void) {
    enum { N = 3, W = 5 };
    const int weight[N] = {2, 3, 4}, value[N] = {3, 4, 5};
    int dp[N + 1][W + 1] = {0}, chosen[N] = {0};
    for (int i = 1; i <= N; ++i) {
        int wt = weight[i - 1];
        for (int w = 0; w <= W; ++w) {
            int best = dp[i - 1][w];
            if (w >= wt) {
                int take = value[i - 1] + dp[i - 1][w - wt];
                if (take > best) best = take;
            }
            dp[i][w] = best;
        }
    }
    int w = W;
    for (int i = N; i > 0; --i) {
        if (dp[i][w] == dp[i - 1][w]) continue;
        chosen[i - 1] = 1;
        w -= weight[i - 1];
    }
    printf("%d", dp[N][W]);
    for (int i = 0; i < N; ++i)
        if (chosen[i]) printf(" %c", "ABC"[i]);
    putchar('\n');
    return 0;
}
```

第 i 行允许使用前 i 件物品，所以对应数组下标 `i-1`。回溯时标记下标，最后正向打印。

### C++

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

struct Item { char name; int weight, value; };

int main() {
    std::vector<Item> items{{'A',2,3},{'B',3,4},{'C',4,5}};
    const int W = 5, n = static_cast<int>(items.size());
    std::vector<std::vector<int>> dp(n + 1, std::vector<int>(W + 1, 0));
    for (int i = 1; i <= n; ++i) {
        const Item& item = items[i - 1];
        for (int w = 0; w <= W; ++w) {
            dp[i][w] = dp[i - 1][w];
            if (w >= item.weight)
                dp[i][w] = std::max(dp[i][w], item.value + dp[i - 1][w - item.weight]);
        }
    }
    std::vector<char> chosen;
    for (int i = n, w = W; i > 0; --i) {
        if (dp[i][w] != dp[i - 1][w]) {
            chosen.push_back(items[i - 1].name);
            w -= items[i - 1].weight;
        }
    }
    std::reverse(chosen.begin(), chosen.end());
    std::cout << dp[n][W] << '\n';
    for (char name : chosen) std::cout << name << ' ';
    std::cout << '\n';
}
```

### Python 3

```python
items = [('A', 2, 3), ('B', 3, 4), ('C', 4, 5)]
capacity = 5
dp = [[0] * (capacity + 1) for _ in range(len(items) + 1)]
for i, (_, weight, value) in enumerate(items, start=1):
    for w in range(capacity + 1):
        dp[i][w] = dp[i - 1][w]
        if w >= weight:
            dp[i][w] = max(dp[i][w], value + dp[i - 1][w - weight])

chosen = []
w = capacity
for i in range(len(items), 0, -1):
    if dp[i][w] != dp[i - 1][w]:
        name, weight, _ = items[i - 1]
        chosen.append(name)
        w -= weight
chosen.reverse()
print(dp[-1][capacity], *chosen)  # 7 A B
```

用列表推导式分别创建各行。写成 `[[0] * (capacity + 1)] * 4` 会让四行共享同一个列表，更新当前行时会改坏上一行。

### Rust

```rust
fn main() {
    let items = [('A', 2_usize, 3), ('B', 3, 4), ('C', 4, 5)];
    let capacity = 5;
    let mut dp = vec![vec![0; capacity + 1]; items.len() + 1];
    for (k, &(_, wt, value)) in items.iter().enumerate() {
        for w in 0..=capacity {
            let skip = dp[k][w];
            dp[k + 1][w] = if w < wt { skip }
                else { skip.max(value + dp[k][w - wt]) };
        }
    }
    let mut w = capacity;
    let mut chosen = Vec::new();
    for k in (0..items.len()).rev() {
        if dp[k + 1][w] != dp[k][w] {
            chosen.push(items[k].0);
            w -= items[k].1;
        }
    }
    print!("{}", dp[items.len()][capacity]);
    for name in chosen.iter().rev() { print!(" {}", name); }
    println!();
}
```

`k` 是物品的零基下标，填表时读第 k 行、写第 k+1 行。

### Zig

```zig
const std = @import("std");

pub fn main() void {
    const wt = [_]usize{ 2, 3, 4 };
    const value = [_]u32{ 3, 4, 5 };
    const cap = 5;
    var dp = [_][cap + 1]u32{[_]u32{0} ** (cap + 1)} ** (wt.len + 1);
    for (wt, value, 0..) |weight, v, k| {
        for (0..cap + 1) |w| {
            const skip = dp[k][w];
            dp[k + 1][w] = if (w < weight) skip
                else @max(skip, v + dp[k][w - weight]);
        }
    }
    var chosen = [_]bool{false} ** wt.len;
    var w: usize = cap;
    var i: usize = wt.len;
    while (i > 0) : (i -= 1) {
        if (dp[i][w] == dp[i - 1][w]) continue;
        chosen[i - 1] = true;
        w -= wt[i - 1];
    }
    std.debug.print("{d}", .{dp[wt.len][cap]});
    for (chosen, "ABC") |take, name| {
        if (take) std.debug.print(" {c}", .{name});
    }
    std.debug.print("\n", .{});
}
```

表的尺寸在编译期已知。先判断容量能否容纳当前物品，再计算无符号下标 `w - weight`。

### Java

```java
public class Main {
    public static void main(String[] args) {
        int[] wt = {2, 3, 4}, value = {3, 4, 5};
        int cap = 5, n = wt.length;
        int[][] dp = new int[n + 1][cap + 1];
        for (int k = 0; k < n; k++) {
            for (int w = 0; w <= cap; w++) {
                int skip = dp[k][w];
                dp[k + 1][w] = w < wt[k] ? skip
                    : Math.max(skip, value[k] + dp[k][w - wt[k]]);
            }
        }
        boolean[] chosen = new boolean[n];
        int w = cap;
        for (int k = n - 1; k >= 0; k--) {
            if (dp[k + 1][w] == dp[k][w]) continue;
            chosen[k] = true;
            w -= wt[k];
        }
        System.out.print(dp[n][cap]);
        for (int k = 0; k < n; k++)
            if (chosen[k]) System.out.print(" " + "ABC".charAt(k));
        System.out.println();
    }
}
```

`int` 数组的默认值是 0，与“不选任何物品”的初始价值相符。

### Kotlin

```kotlin
fun main() {
    val wt = intArrayOf(2, 3, 4)
    val value = intArrayOf(3, 4, 5)
    val cap = 5
    val dp = Array(wt.size + 1) { IntArray(cap + 1) }
    for (k in wt.indices) {
        for (w in 0..cap) {
            val skip = dp[k][w]
            dp[k + 1][w] = if (w < wt[k]) skip
                else maxOf(skip, value[k] + dp[k][w - wt[k]])
        }
    }
    val chosen = mutableListOf<Char>()
    var w = cap
    for (k in wt.indices.reversed()) {
        if (dp[k + 1][w] == dp[k][w]) continue
        chosen.add("ABC"[k])
        w -= wt[k]
    }
    println(dp[wt.size][cap])
    println(chosen.asReversed().joinToString(" "))
}
```

回溯时按 B、A 的顺序找到物品，`asReversed()` 让输出按 A、B 排列。

## 选择题

只有一件 A（重 2、值 3）且容量 4，用一维表从小到大更新后算出 `f[4]=6`。错误原因是什么？

- A. 容量 4 不足以放 A
- B. 同一轮的新 `f[2]=3` 被再次用于 `f[4]`，重复选择 A
- C. 0/1 背包要求每件必须选一次
- D. A 的价值应该等于重量

**答案：B。** 0/1 背包每件至多一次；倒序容量更新才能让本轮引用保持为上一轮状态。A、C、D 都与题意不符。

## 开放题

背包容量有限，每件物品最多选一次，怎样求出可装入的最大总价值，压缩存储空间时要注意什么？

## 面试追问

**0/1 背包只剩一件重 2、价值 3 的物品，容量 3。如果必须恰好装满，能沿用初始全 0 的表吗？** 不能。恰好装满时，容量 0 的初值是 0，其余容量都不可达。选这件物品后只能恰好装到重量 2，容量 3 仍不可达。若用全 0 初始化，就会把原本不可达的重量 1 当作价值 0 的合法方案，误算出 3。

**0/1 背包允许零重量物品时，容量 0 一定只能得到 0 价值吗？** 若有一件重 0、值 5 的物品，即使容量为 0 也能拿它一次。二维表仍可从第 0 行全 0 开始，但每一行都要计算第 0 列。转移读取上一行，同一件零重量物品也只使用一次。

## 参考资料

- [cp-algorithms：0/1 Knapsack 的二维状态和一维倒序更新](https://cp-algorithms.com/dynamic_programming/knapsack.html)
