---
slug: "recursion"
title: "递归与调用栈"
subject: "数据结构与算法"
description: "从阶乘的进入与返回过程，看清终止条件、独立调用状态和栈空间。"
order: 53
minutes: 15
lab: "recursion"
objectives: ["设计终止条件与规模递减规则", "跟踪递归调用的进入和返回", "区分递归次数、最大深度与空间成本"]
prerequisites: ["complexity", "stack-queue"]
---

# 递归与调用栈

## 面试回答

递归（Recursion）是函数直接或间接调用自身，把问题转成较小的同类问题。正确递归需要终止条件，并保证每次递归朝终止条件推进。每次调用有独立的参数和局部状态，调用栈（Call Stack）保存尚未完成的工作；最深处返回以后，外层调用再逐层继续。复杂度应分别统计总工作量与最大同时存活的调用深度，不能见到递归就断言指数时间，也不能忽略调用栈的空间。

## 从零理解

非负整数 n 的阶乘（Factorial）记作 `n!`。例如 `4! = 4 × 3 × 2 × 1 = 24`，并约定 `0! = 1`。

它具有递归关系：当 n 大于 0 时，`n! = n × (n - 1)!`。先解决较小的阶乘，再乘当前 n，就能得到当前问题的答案。

| 组成 | 本例中的规则 | 作用 |
| --- | --- | --- |
| 基本情况（Base Case） | n 为 0，直接返回 1 | 不再继续调用 |
| 递归情况（Recursive Case） | 返回 `n × factorial(n - 1)` | 把问题交给更小规模 |
| 进展保证 | 非负整数 n 每次减少 1 | 保证最终到达 0 |

仅仅写一个基本情况还不够。如果 n 从 4 开始却每次加 1，就永远到不了 0。终止条件必须和参数变化方向一起检查。

## 先读代码，再观察状态

先读下面的伪代码。输入检查只做一次，确认 n 是 0 到 20 的整数后再调用递归函数。这里选择 20 作为上限，因为 `20!` 能用有符号 64 位整数表示，而 `21!` 已经超出范围。

```text
函数 factorial(n)
    若 n = 0，返回 1
    返回 n × factorial(n - 1)
```

`factorial(4)` 返回 24，`factorial(0)` 直接返回 1。输入 -1 时，调用方先拒绝它。否则参数会变成 -2、-3，离基本情况越来越远。

## 逐步推演

### 第一步：外层调用保留尚未完成的乘法

执行 `factorial(4)`。n 不是 0，所以需要计算 `4 × factorial(3)`。

```text
factorial(4)：n = 4，等待 4 × 下层结果
factorial(3)：刚进入，n = 3
```

外层的 4 没有被改成 3。新调用拥有自己的参数 n，外层调用暂停等待它返回。

### 第二步：继续展开，直到基本情况

调用顺序是 `4 → 3 → 2 → 1 → 0`。到达 0 时，不再发生新的递归调用。

| 从外到内的调用 | 当前等待的工作 |
| --- | --- |
| `factorial(4)` | 4 × 下层结果 |
| `factorial(3)` | 3 × 下层结果 |
| `factorial(2)` | 2 × 下层结果 |
| `factorial(1)` | 1 × 下层结果 |
| `factorial(0)` | 直接返回 1 |

此刻同时活跃的 factorial 调用有 5 个。这里只统计本函数，不包含外部运行环境的其他栈帧。

### 第三步：先返回内层，再完成外层

调用栈遵循后进先出的返回次序。每个栈帧（Stack Frame）保存该次调用需要的状态。

| 正在完成的调用 | 计算 | 返回值 |
| --- | --- | --- |
| `factorial(0)` | 基本情况 | 1 |
| `factorial(1)` | `1 × 1` | 1 |
| `factorial(2)` | `2 × 1` | 2 |
| `factorial(3)` | `3 × 2` | 6 |
| `factorial(4)` | `4 × 6` | 24 |

“调用自己”不是所有层同时直接拿到 24。每层都接收下层的返回值，再完成自己剩下的乘法。

### 第四步：分别数工作量和最大深度

输入 4 时共有 5 次 factorial 调用、4 次阶乘乘法，最大同时活跃调用数为 5。

把这一递归结构推广到规模 n，并按一次乘法为 O(1) 的单位成本模型分析：调用 n + 1 次，时间为 Θ(n)；没有尾调用消除时，最大深度 n + 1，辅助栈空间为 Θ(n)。

上述渐近分析讨论递归结构。若实际要精确计算很大的阶乘，需要考虑任意精度整数的位数增长，乘法成本也要重新计入。

## 多语言示例

依次输入整数 `4、0、-1、20、21`。前两项检查乘法和基本情况，后三项检查负数、允许的最大值和刚超出范围的值。递归函数假定调用方已经验证了输入，预期每行输出一个结果。

```text
24
1
invalid
2432902008176640000
invalid
```

### C

```c
#include <stdio.h>

long long factorial(int n) {
    if (n == 0) return 1;
    return n * factorial(n - 1);
}

int main(void) {
    const int cases[] = {4, 0, -1, 20, 21};
    for (int i = 0; i < 5; ++i) {
        int n = cases[i];
        if (n < 0 || n > 20) puts("invalid");
        else printf("%lld\n", factorial(n));
    }
    return 0;
}
```

递归结果类型是 `long long`，乘法也在这个宽度下完成。只把最外层变量改成宽整数，无法补救内层已经发生的溢出。

### C++

```cpp
#include <iostream>

long long factorial(int n) {
    if (n == 0) return 1;
    return n * factorial(n - 1);
}

int main() {
    for (int n : {4, 0, -1, 20, 21}) {
        if (n < 0 || n > 20) std::cout << "invalid\n";
        else std::cout << factorial(n) << '\n';
    }
}
```

`return n * factorial(n - 1)` 留下了一次乘法。当前层要等内层返回，才能完成自己的工作。

### Python 3

```python
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)

for n in (4, 0, -1, 20, 21):
    print(factorial(n) if 0 <= n <= 20 else 'invalid')
```

Python 整数可超过 64 位。这里仍按同一输入约定拒绝 21，便于逐项核对。

### Rust

```rust
fn factorial(n: i64) -> i64 {
    if n == 0 { return 1; }
    n * factorial(n - 1)
}

fn main() {
    for n in [4, 0, -1, 20, 21] {
        if (0..=20).contains(&n) {
            println!("{}", factorial(n));
        } else {
            println!("invalid");
        }
    }
}
```

`0..=20` 包含两端。若写成 `0..20`，就会把 20 也拒绝掉。

### Zig

```zig
const std = @import("std");

fn factorial(n: i64) i64 {
    if (n == 0) return 1;
    return n * factorial(n - 1);
}

pub fn main() void {
    for ([_]i64{ 4, 0, -1, 20, 21 }) |n| {
        if (n < 0 or n > 20) {
            std.debug.print("invalid\n", .{});
        } else {
            std.debug.print("{d}\n", .{factorial(n)});
        }
    }
}
```

用有符号整数保存输入，才能先读到 -1，再决定拒绝。

### Java

```java
public class Main {
    static long factorial(int n) {
        if (n == 0) return 1L;
        return n * factorial(n - 1);
    }

    public static void main(String[] args) {
        for (int n : new int[]{4, 0, -1, 20, 21}) {
            if (n < 0 || n > 20) System.out.println("invalid");
            else System.out.println(factorial(n));
        }
    }
}
```

`int` 可以存下输入 20，却存不下 `20!`。参数类型和结果类型要分别考虑。

### Kotlin

```kotlin
fun factorial(n: Int): Long {
    if (n == 0) return 1L
    return n.toLong() * factorial(n - 1)
}

fun main() {
    for (n in listOf(4, 0, -1, 20, 21)) {
        if (n !in 0..20) println("invalid")
        else println(factorial(n))
    }
}
```

`1L` 是 `Long` 类型的基本情况返回值，外层依次用 1、2、3、4 与下层返回值相乘。

## 活跃调用栈实验

实验把可选 n 限制为 0 到 7，以便完整展示每一层。每次进入都新增一个保存独立 n 的栈帧，每次返回都移除最内层栈帧，并把返回值交给外层继续乘法。画面显示的是算法状态，而不是读取浏览器引擎内部的真实调用栈。

观察 `factorial(0)` 时仍会出现一个栈帧，只是它直接返回 1，不再调用自己。观察 `factorial(4)` 时，最大活跃深度是 5，最终返回值是 24；栈清空意味着本次调用全部返回，不意味着计算结果被删除。

## 为什么会发生栈溢出

运行环境可用的调用栈空间有限。没有正确终止，或者虽然终止但深度过大，都可能导致栈溢出（Stack Overflow）。

例如某些 JavaScript 引擎会报告 `RangeError: Maximum call stack size exceeded`，另一些会报告 `InternalError: too much recursion`。不能把某个引擎的报错文本或可承受深度当成所有环境的统一标准。[MDN 递归过深错误](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Too_much_recursion)

递归改写为循环时，可以把待处理状态放入显式栈。这样能更主动地管理状态，但如果仍需保存同样多的待处理工作，空间复杂度不会自动变成 O(1)。

## 常见误区

- **“每层 n 都是同一个变量。”** 不同调用有各自的参数状态，内层 n 不会覆盖外层 n。
- **“写了基本情况就一定终止。”** 还要证明递归参数能到达它，并处理非法输入。
- **“递归一定是指数时间。”** 本例每层只递归一次；分支数量和重复子问题才会改变总工作量。
- **“没有显式数组，就不占额外空间。”** 普通递归仍使用调用栈保存状态。
- **“尾递归一定不会溢出。”** 是否消除尾调用取决于语言和运行时保证，不能默认；本例返回前还要做乘法，也不是尾递归。

## 选择题

`factorial(n)` 在 `n=0` 时返回 1，否则返回 `n × factorial(n-1)`。执行 `factorial(4)`，刚进入基本情况、尚未返回时，包括当前调用在内，有多少个未返回的 `factorial` 调用？

- A. 1
- B. 4
- C. 5
- D. 24

**答案：C。** 活跃调用分别是参数为 4、3、2、1、0 的五层。B 漏掉基本情况那次调用；D 把数值结果当成调用数量。每层返回后，对应的待处理状态才能被释放。

## 开放题

怎样判断一个递归函数能否结束，又该如何分析它的时间和空间复杂度？

## 面试追问

**计算阶乘时，只把终止条件写成 n 等于 1，会漏掉哪种合法输入？** 会漏掉 0。若从 0 开始还要递归求 -1 的阶乘，接下来的参数就会一直减小。用 `n = 0` 作为基本情况并返回 1，可以覆盖所有非负整数。负数应由入口提前拒绝。

**阶乘能不能改成循环？改完有什么变化？**

可以用累积变量从 1 依次乘到 n，0 的情况直接保留初值 1。在相同单位成本模型下，时间仍为 Θ(n)，但不再保存 n 层调用，辅助空间可降到 O(1)。这来自阶乘只需一个累积状态，不能推广成“任何递归改循环都只要常数空间”。

## 参考资料

- [Princeton Introduction to Programming：递归、基本情况与调用](https://introcs.cs.princeton.edu/java/23recursion/)
- [MDN：递归过深、终止条件与运行时错误](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Too_much_recursion)
