---
slug: "monotonic-stack"
title: "单调栈如何一次找到下一个更大元素"
description: "记录等待答案的索引，观察每个元素入栈和出栈各一次，处理严格更大与相等元素的区别。"
subject: "数据结构与算法"
order: 210
minutes: 20
lab: "workbench"
objectives: ["按索引追踪待解元素", "区别严格更大与大于等于", "用摊还计数解释 O(n)"]
prerequisites: ["stack-queue", "loop-invariants"]
---

# 单调栈：把还没有答案的人放在一起

## 面试回答

从左到右扫描，单调栈（Monotonic Stack）存放还没找到答案的下标，对应值从栈底到栈顶非递增。只要当前值严格大于栈顶对应值，就弹出这个下标，填入当前值作为答案。相等时保留栈顶，再把当前下标压栈。比如 `[2,2,3]` 中两个 2 都会等到 3。扫完仍在栈内的元素没有答案。每个下标最多入栈、出栈各一次，总时间 O(n)，额外空间 O(n)。

## 手算 [2,1,3,2,4]

| 当前索引和值 | 弹出的索引 | 扫描后栈中的索引 | 新答案 |
| --- | --- | --- | --- |
| 0:2 | 无 | [0] | 无 |
| 1:1 | 无 | [0,1] | 无 |
| 2:3 | 1、0 | [2] | answer[1]=3，answer[0]=3 |
| 3:2 | 无 | [2,3] | 无 |
| 4:4 | 3、2 | [4] | answer[3]=4，answer[2]=4 |

最后索引 4 没有右侧元素，答案 -1。完整结果 `[3,3,4,4,-1]`。这里输入非负，用 -1 表示不存在；通用接口可返回可选值或索引，避免与合法值冲突。

## 为什么它是“第一个”更大值

索引在遇到更大值之前一直留在栈中；此前经过的元素都没让它弹出，因此不满足条件。当前是第一次满足条件的右侧值。相等值不能让“严格更大”问题出栈：`[2,2]` 的两个答案都是不存在。若改成“更大或相等”，弹出条件应是 `<=`，问题语义和结果都会改变。

## 多语言示例

每个程序都跑两组非负整数，输出的是右侧第一个严格更大的**值**。第一组 `[2,1,3,2,4]` 预期输出 `3 3 4 4 -1`。第二组 `[2,2,3]` 预期输出 `3 3 -1`。

先试着改错一次。若允许相等时也弹出，第二个 2 就会过早填入下标 0 的答案，第二行变成 `2 3 -1`。第一组却照样通过，因为两次出现的 2 中间隔着一个 3，第一个 2 早就出栈了。

### C

```c
#include <stdio.h>

enum { CAPACITY = 12 };

int next_greater(const int *a, size_t n, int *out) {
    if (n > CAPACITY) return 0;
    size_t stack[CAPACITY], top = 0;
    for (size_t i = 0; i < n; ++i) {
        out[i] = -1;
        while (top > 0 && a[stack[top - 1]] < a[i]) {
            size_t j = stack[--top];
            out[j] = a[i];
        }
        stack[top++] = i;
    }
    return 1;
}

void show(const int a[], size_t n) {
    int out[CAPACITY];
    if (!next_greater(a, n, out)) { puts("too many values"); return; }
    for (size_t i = 0; i < n; ++i) printf("%d ", out[i]);
    putchar('\n');
}

int main(void) {
    const int a[] = {2, 1, 3, 2, 4}, b[] = {2, 2, 3};
    show(a, sizeof a / sizeof a[0]);
    show(b, sizeof b / sizeof b[0]);
    return 0;
}
```

栈最多容纳 12 个下标，超出时函数返回 0。调用者还要保证输入和输出各有至少 n 格且互不重叠。`top` 记录当前栈长，先减一再读才能拿到原栈顶。

### C++

```cpp
#include <cstddef>
#include <iostream>
#include <vector>

std::vector<int> next_greater(const std::vector<int>& a) {
    std::vector<int> out(a.size(), -1);
    std::vector<std::size_t> stack;
    for (std::size_t i = 0; i < a.size(); ++i) {
        while (!stack.empty() && a[stack.back()] < a[i]) {
            out[stack.back()] = a[i];
            stack.pop_back();
        }
        stack.push_back(i);
    }
    return out;
}

int main() {
    for (const auto& a : std::vector<std::vector<int>>{{2, 1, 3, 2, 4}, {2, 2, 3}}) {
        for (int x : next_greater(a)) std::cout << x << ' ';
        std::cout << '\n';
    }
}
```

`back()` 读取栈顶下标，`pop_back()` 才把这个下标移除。必须先记下要写到哪个位置。

### Python 3

```python
def next_greater(values):
    answer = [-1] * len(values)
    stack = []
    for i, value in enumerate(values):
        while stack and values[stack[-1]] < value:
            answer[stack.pop()] = value
        stack.append(i)
    return answer


print(*next_greater([2, 1, 3, 2, 4]))
print(*next_greater([2, 2, 3]))
```

`stack.pop()` 返回等待答案的下标。遇到第一个 3 时，第一次弹出 1，写入 `answer[1]`，第二次弹出 0，写入 `answer[0]`。

### Rust

```rust
fn next_greater(a: &[i32]) -> Vec<i32> {
    let mut out = vec![-1; a.len()];
    let mut stack: Vec<usize> = Vec::new();
    for i in 0..a.len() {
        while let Some(&j) = stack.last() {
            if a[j] >= a[i] { break; }
            stack.pop();
            out[j] = a[i];
        }
        stack.push(i);
    }
    out
}

fn main() {
    for a in [&[2, 1, 3, 2, 4][..], &[2, 2, 3][..]] {
        for x in next_greater(a) { print!("{x} "); }
        println!();
    }
}
```

栈内存 `usize` 下标。这里写的是停止条件，相等时执行 `break`，效果与其他版本在严格小于时才弹出一致。

### Zig

```zig
const std = @import("std");

fn nextGreater(a: []const i32, out: []i32, stack: []usize) void {
    var top: usize = 0;
    for (out[0..a.len]) |*slot| slot.* = -1;
    for (a, 0..) |value, i| {
        while (top > 0 and a[stack[top - 1]] < value) {
            top -= 1;
            out[stack[top]] = value;
        }
        stack[top] = i;
        top += 1;
    }
}

pub fn main() void {
    const cases = [_][]const i32{ &.{ 2, 1, 3, 2, 4 }, &.{ 2, 2, 3 } };
    var out: [5]i32 = undefined;
    var stack: [5]usize = undefined;
    for (cases) |a| {
        nextGreater(a, &out, &stack);
        for (out[0..a.len]) |x| std.debug.print("{d} ", .{x});
        std.debug.print("\n", .{});
    }
}
```

这里按最长输入准备两块独立缓冲区，各至少需要 `a.len` 个元素。第二组只有三项，输出时只读前三格，避免把上次留下的值也显示出来。

### Java

```java
import java.util.Arrays;

public class Main {
    static int[] solve(int[] a) {
        int[] out = new int[a.length], stack = new int[a.length];
        int top = 0;
        Arrays.fill(out, -1);
        for (int i = 0; i < a.length; i++) {
            while (top > 0 && a[stack[top - 1]] < a[i]) {
                int j = stack[--top];
                out[j] = a[i];
            }
            stack[top++] = i;
        }
        return out;
    }

    public static void main(String[] args) {
        int[][] cases = {{2, 1, 3, 2, 4}, {2, 2, 3}};
        for (int[] a : cases) {
            for (int x : solve(a)) System.out.print(x + " ");
            System.out.println();
        }
    }
}
```

遇到严格递减的输入时，一个下标都不会弹出。因此最坏情况下栈需要容纳全部 n 个下标。

### Kotlin

```kotlin
fun nextGreater(a: IntArray): IntArray {
    val out = IntArray(a.size) { -1 }
    val stack = IntArray(a.size)
    var top = 0
    for (i in a.indices) {
        while (top > 0 && a[stack[top - 1]] < a[i]) {
            top--
            out[stack[top]] = a[i]
        }
        stack[top++] = i
    }
    return out
}

fun main() {
    println(nextGreater(intArrayOf(2, 1, 3, 2, 4)).joinToString(" "))
    println(nextGreater(intArrayOf(2, 2, 3)).joinToString(" "))
}
```

空数组没有可遍历的下标，直接返回空结果。单元素只入栈，不会出栈，答案保留初始值 `-1`。

## 开放题

怎样为数组中每个元素找到它右侧第一个严格大于它的元素，遇到重复值时如何处理，总时间复杂度是多少？

## 面试追问

**用单调栈找右侧第一个更大元素，如果还要返回距离，栈里该存值还是下标？**

存下标既能区分多个相同的值，也能直接计算距离。以 `[2,2,3]` 为例，读到下标 2 的 3 时，会先后弹出下标 1 和 0，距离分别是 `2-1=1` 和 `2-0=2`。只保存两个值 2，就丢掉了它们各自的位置。

**如果输入允许负数，仍能用 -1 表示右侧没有更大值吗？** 只返回值时会有歧义。比如 `[-2,-1]` 中，第一个元素的答案真的就是 -1，第二个元素却没有答案。可以返回下标 `[1,-1]`，用非负下标定位实际元素，只让 -1 表示未找到。

## 选择题

用单调栈从左到右扫描长度为 n 的数组，为每个位置寻找右边第一个更大的元素。为什么整个过程的出栈次数不超过 n？

A. 每一轮 while 最多执行一次

B. 栈永远只有一个元素

C. 每个索引只压入一次，弹出后不再压回

D. 相等元素必须同时弹出

**答案：C。** 一轮可弹多个索引，因此 A 错；B 不符合递减数组；D 混淆严格条件。跨所有循环统计操作总次数才能得到 O(n)。

## 参考

- [Cornell：用不变式分析循环](https://www.cs.cornell.edu/courses/cs2110/2019su/lectures/lec15-loops.html)
