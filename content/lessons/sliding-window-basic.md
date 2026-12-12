---
slug: "sliding-window-basic"
title: "正数数组的滑动窗口"
subject: "数据结构与算法"
description: "寻找和至少达到目标的最短连续子数组，亲手控制窗口扩张与收缩。"
order: 66
minutes: 20
lab: "sliding-window"
objectives: ["解释连续区间和半开边界", "手算扩张与收缩并记录最短长度", "判断正数前提和摊还时间复杂度"]
prerequisites: ["two-pointers-basic", "array-linked-list"]
---

# 正数数组的滑动窗口

## 问题与窗口

给定**正整数**数组 `[2,1,5,2,3,2]` 与目标 `7`，求“元素和至少为 7”的最短**连续**子数组长度。答案是 `2`，对应 `[5,2]`。连续意味着不能只选位置 0、2、5，必须取一个完整下标区间。

滑动窗口（Sliding Window）用半开区间 `[L,R)` 表示当前连续部分：包含 `L`，不包含 `R`，窗口长度是 `R-L`。初始 `L=R=0`、窗口和 `sum=0`。扩张时把 `a[R]` 加入并令 `R++`；收缩时从和里移去 `a[L]` 并令 `L++`。半开写法让空窗口 `[i,i)`、右端恰好到数组长度 `n` 都有一致含义。

## 何时扩张，何时收缩

- `sum < target`：当前窗口不足。因所有数为正，左端继续右移只会让和更小；要尝试右端的新数。
- `sum >= target`：当前窗口已经合格，先用长度 `R-L` 更新最短答案，再移走左端，试探能否更短。
- `R=n` 且 `sum<target`：后面没有新数可加，结束。若一次都没达标，答案为“无解”，不是 0。

这里“最短”与“最长”窗口的收缩条件不能互换。每次达标都要**先记录当前长度，再收缩**；只收缩不记录会丢掉刚刚得到的候选。

## 一次完整的手算

| 操作后 | `[L,R)` | 和 | 更新 |
| --- | --- | --- | --- |
| 依次加入 2、1 | `[0,2)` | 3 | 未达标 |
| 加入 5 | `[0,3)` | 8 | 达标，记长度 3 |
| 移走 2，加入 2 | `[1,4)` | 8 | 达标，长度仍是 3 |
| 移走 1 | `[2,4)` | 7 | 达标，最短改为 2：`[5,2]` |
| 移走 5，依次加入 3、2 | `[3,6)` | 7 | 达标，长度 3；继续收缩后结束 |

表中省去了几个不足 7 的中间窗口，但操作顺序是严格的：每次只改变一个端点，不跳过数组位置。网页实验可以逐次操作，观察和与历史最优值。

## 为什么不是 O(n²)

代码可能有一个 `for` 加内层 `while`，但 `R` 最多从 0 增到 `n`，`L` 也最多从 0 增到 `n`；每个端点都**只向右走**，总移动次数不超过 `2n`。因此时间 `O(n)`，除保存输入外额外空间 `O(1)`。不能单凭“嵌套循环”判断为 `O(n²)`。

正数前提不可省。把数组改成 `[1,-1,3]`、目标 `3`：窗口直到包含三项才首次达标，记录长度 3；按上述规则移走左端 1 后和变成 2，于是结束，却漏掉最后单独的 `[3]`，正确最短长度是 1。负数让“移走左端使和下降”的单调性失效。全非负数组可作相应适配；本课统一要求严格正数且目标为正数，以免空窗口也被视为达标。

## 面试回答

对正整数数组求和至少为目标的最短连续子数组，可维护 `[L,R)`、当前和与最优长度：不足目标则扩张右端，达标就记录长度并收缩左端，直到右端到末尾且当前和不足。正数保证收缩后和下降，因此不会漏掉更短窗口；两端各最多走 `n` 步，时间 `O(n)`、额外空间 `O(1)`。有负数时这套单调规则不成立，不能直接套用。

## 多语言示例

在 `[2,1,5,2,3,2]` 中找和至少为 `7` 的最短连续区间，预期输出长度 `2`。无解时返回 `0`，它是标记值，空区间没有达标。输入元素和目标都为正整数，累计和与 `n + 1` 均能由相应类型表示。

代码里的 `right` 是刚纳入的元素下标，对应实验中的 `R - 1`。因此代码里的 `right - left + 1` 和实验中的 `R - L` 计算的是同一个长度。

### C

```c
#include <stdio.h>

size_t min_length(const int a[], size_t n, long long target) {
    size_t left = 0, best = n + 1;
    long long sum = 0;
    for (size_t right = 0; right < n; ++right) {
        sum += a[right];
        while (sum >= target) {
            size_t len = right - left + 1;
            if (len < best) best = len;
            sum -= a[left++];
        }
    }
    return best == n + 1 ? 0 : best;
}

int main(void) {
    const int a[] = {2, 1, 5, 2, 3, 2};
    printf("%zu\n", min_length(a, sizeof a / sizeof a[0], 7));
    return 0;
}
```

### C++

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int minLength(const std::vector<int>& a, long long target) {
    int left = 0, best = static_cast<int>(a.size()) + 1;
    long long sum = 0;
    for (int right = 0; right < static_cast<int>(a.size()); ++right) {
        sum += a[right];
        while (sum >= target) {
            best = std::min(best, right - left + 1);
            sum -= a[left++];
        }
    }
    return best == static_cast<int>(a.size()) + 1 ? 0 : best;
}

int main() { std::cout << minLength({2, 1, 5, 2, 3, 2}, 7) << '\n'; }
```

### Python 3

```python
def min_length(a, target):
    left = 0
    total = 0
    best = len(a) + 1
    for right, value in enumerate(a):
        total += value
        while total >= target:
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return 0 if best == len(a) + 1 else best

print(min_length([2, 1, 5, 2, 3, 2], 7))  # 2
```

### Rust

```rust
fn min_length(a: &[i32], target: i64) -> usize {
    let (mut left, mut best) = (0, a.len() + 1);
    let mut sum = 0_i64;
    for (right, &x) in a.iter().enumerate() {
        sum += i64::from(x);
        while sum >= target {
            best = best.min(right - left + 1);
            sum -= i64::from(a[left]);
            left += 1;
        }
    }
    if best > a.len() { 0 } else { best }
}

fn main() {
    println!("{}", min_length(&[2, 1, 5, 2, 3, 2], 7));
}
```

### Zig

```zig
const std = @import("std");

fn minLength(a: []const i32, target: i64) usize {
    var left: usize = 0;
    var best = a.len + 1;
    var sum: i64 = 0;
    for (a, 0..) |x, right| {
        sum += x;
        while (sum >= target) {
            best = @min(best, right - left + 1);
            sum -= a[left];
            left += 1;
        }
    }
    return if (best > a.len) 0 else best;
}

pub fn main() void {
    std.debug.print("{d}\n", .{minLength(&.{ 2, 1, 5, 2, 3, 2 }, 7)});
}
```

### Java

```java
public class Main {
    static int minLength(int[] a, long target) {
        int left = 0, best = a.length + 1;
        long sum = 0;
        for (int right = 0; right < a.length; right++) {
            sum += a[right];
            while (sum >= target) {
                best = Math.min(best, right - left + 1);
                sum -= a[left++];
            }
        }
        return best > a.length ? 0 : best;
    }

    public static void main(String[] args) {
        System.out.println(minLength(new int[]{2, 1, 5, 2, 3, 2}, 7));
    }
}
```

### Kotlin

```kotlin
fun minLength(a: IntArray, target: Long): Int {
    var left = 0
    var best = a.size + 1
    var sum = 0L
    for (right in a.indices) {
        sum += a[right]
        while (sum >= target) {
            best = minOf(best, right - left + 1)
            sum -= a[left]
            left++
        }
    }
    return if (best > a.size) 0 else best
}

fun main() {
    println(minLength(intArrayOf(2, 1, 5, 2, 3, 2), 7L))
}
```

## 常见误区与练习

- 目标改成 `20` 时，整数组和只有 `15`，应返回无解；不能默认必有结果。
- `[7]`、目标 `7` 的最短长度是 1；空数组无解。
- 问“长度最长且和不超过目标”是另一种问题，更新答案的条件与时机需重推。

## 选择题

在正整数数组中寻找和至少为目标值的最短连续子数组。右端逐项扩张，达标就从左端反复收缩。为什么两层循环的总工作量仍是线性的？

- A. 因为内层循环至多执行一次
- B. 因为左右端点均只向右移动，每个至多 `n` 次
- C. 因为数组元素必须互不相同
- D. 因为目标是常数

**答案：B。** 内层可以在某一轮连续执行多次，但这些移动不会在以后重做。A、C、D 均不是复杂度成立的理由。

## 开放题

给定正整数数组和正数目标，怎样找出和至少达到目标的最短连续子数组，若数组里有负数还能沿用同一方法吗？

## 面试追问

**在正数数组里找和至少为 7 的最短区间，达标后只用一次 if 收缩可以吗？** 输入 `[1,1,7]` 时，读到 7 才首次达标。如果只记录长度 3，再移走第一个 1 就结束，会漏掉长度 2 和 1 的候选。内层 `while` 能在同一个右端点下继续收缩，直到剩下的和不足 7。

**允许数组含零，目标仍为正，最短达标窗口的算法要改吗？** 不用。移走左端的零会让窗口变短而和不变，例如 `[0,0,7]` 能从长度 3 缩到 1。即使和没有下降，左端仍在前进，两个端点合计仍只移动 `O(n)` 次。

## 参考资料

- [LeetCode 209：Minimum Size Subarray Sum 的正整数输入与无解约定](https://leetcode.com/problems/minimum-size-subarray-sum/description/)
