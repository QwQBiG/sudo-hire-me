---
slug: "backtracking-basics"
title: "回溯入门：枚举不重复排列"
subject: "数据结构与算法"
description: "用 A、B、C 的全排列看清做选择、递归、撤销选择和必要的去重边界。"
order: 73
minutes: 20
lab: "workbench"
objectives: ["用 path 和 used 描述部分排列", "手算选择与撤销后的状态", "解释输出规模、重复值和剪枝的区别"]
prerequisites: ["recursion", "graph-dfs"]
---

# 回溯入门：枚举不重复排列

## 从三张不同的牌开始

给三张**不同**的牌 A、B、C，列出所有顺序：`ABC, ACB, BAC, BCA, CAB, CBA`。第一位有 3 种选择，第二位剩 2 种，第三位剩 1 种，共 `3!=6` 种。枚举时需要一条当前路径 `path`，以及每张牌是否已被当前路径使用的标记 `used`。

回溯（Backtracking）是在搜索树上做深度优先探索：**做选择 → 递归探索 → 撤销选择**。撤销不是删除已输出的完整结果，而是把共享的临时状态恢复到进入这一分支前，以便试下一个候选。这里选 A 时令 `path=[A]`、`used[A]=true`；当 A 开头的所有排列都处理完，才弹出 A 并设 `used[A]=false`。

## 逐步推演

### 选第一个 A

初始 `path=[]`、`used={}`；按 A、B、C 顺序试。选 A 后 `path=[A]`、`used={A}`；第二层不能再选 A，只能先选 B。

### 深入到 ABC

选 B 后 `path=[A,B]`、`used={A,B}`；再选 C 后 `path=[A,B,C]`，长度为 3，输出 `ABC`。这个完整路径只输出一次，随后要返回上层。

### 撤销 C、B，再试 C

先撤销 C，`path=[A,B]`、`used={A,B}`；B 分支无其他候选，再撤销 B，回到 `path=[A]`、`used={A}`。第二层改选 C、第三层选 B，输出 `ACB`。

### 撤销 A，展开 B

输出 `ACB` 后按 B、C、A 的顺序撤销，恢复到 `path=[]`、`used={}`。接着选 B，按候选顺序得到 `BAC` 与 `BCA`。若漏掉撤销 A，B 分支会错误地认为 A 已用过。

### 展开 C 并结束

最后选 C 得到 `CAB` 与 `CBA`。返回根节点时状态再次是 `path=[]`、`used={}`；总输出 6 条。完整顺序为 `ABC,ACB,BAC,BCA,CAB,CBA`。

## 什么算剪枝

本例的 `used` 检查阻止同一张牌在一条路径里出现两次，是**可行性约束**。在更复杂问题中，还可以在某个部分状态已经不可能完成目标时提前停止该分支，这叫剪枝（Pruning）。例如 N 皇后中，若新皇后已与前面皇后同列或同斜线，就不必继续摆后面的行。不是所有回溯问题都必须有额外剪枝；剪枝也必须证明不会丢掉合法答案。

回溯与图 DFS 都可按“先深入、后回退”组织；区别在于这里搜索的是**选择构成的状态树**，回退时要撤销临时选择，不能把 `used` 当作对所有分支永久有效的全局访问集合。若把 A 在第一条路径用过后永久标记，剩下含 A 的排列都会丢失。

## 面试回答

回溯用递归遍历选择树；每层从未用候选中选一个，加入当前路径并标记，递归后恢复路径和标记，再试下一项。对 `n` 个互不相同元素的全排列，输出共有 `n!` 条，每条长度 `n`，枚举与输出至少需要 `Ω(n·n!)` 时间；这种逐项扫描候选的实现可用 `O(n·n!)` 时间，递归路径和标记的辅助空间 `O(n)`，若把全部结果留在内存中还要 `O(n·n!)` 输出空间。输入有重复值时仅按下标 `used` 会产生重复排列，需单独设计去重。

## 多语言示例

输入三个互不相同的字符 A、B、C。每一层都按这个顺序试牌，预期输出六行 `ABC`、`ACB`、`BAC`、`BCA`、`CAB`、`CBA`。可以用可变长路径配合插入和弹出，也可以预留三个字符的位置，用递归深度标记当前有效长度。

### C

```c
#include <stdbool.h>
#include <stdio.h>

void generate(char path[], bool used[], int depth) {
    if (depth == 3) {
        puts(path);
        return;
    }
    for (int i = 0; i < 3; ++i) {
        if (used[i]) continue;
        used[i] = true;
        path[depth] = "ABC"[i];
        generate(path, used, depth + 1);
        used[i] = false;
    }
}

int main(void) {
    char path[4] = {0};
    bool used[3] = {false};
    generate(path, used, 0);
    return 0;
}
```

`path[3]` 始终保留终止符。递归返回后，调用方的 `depth` 没变，下一张牌直接覆盖 `path[depth]`。

### C++

```cpp
#include <iostream>
#include <string>
#include <vector>

void generate(const std::string& items, std::string& path, std::vector<bool>& used) {
    if (path.size() == items.size()) {
        std::cout << path << '\n';
        return;
    }
    for (std::size_t i = 0; i < items.size(); ++i) {
        if (used[i]) continue;
        used[i] = true;
        path.push_back(items[i]);
        generate(items, path, used);
        path.pop_back();
        used[i] = false;
    }
}

int main() {
    std::string items = "ABC", path;
    std::vector<bool> used(items.size(), false);
    generate(items, path, used);
}
```

### Python 3

```python
items = 'ABC'
used = [False] * len(items)
path = []

def generate():
    if len(path) == len(items):
        print(''.join(path))
        return
    for i, value in enumerate(items):
        if used[i]:
            continue
        used[i] = True
        path.append(value)
        generate()
        path.pop()
        used[i] = False

generate()
```

### Rust

```rust
fn generate(items: &[char], used: &mut [bool], path: &mut Vec<char>) {
    if path.len() == items.len() {
        println!("{}", path.iter().collect::<String>());
        return;
    }
    for (i, &item) in items.iter().enumerate() {
        if used[i] { continue; }
        used[i] = true;
        path.push(item);
        generate(items, used, path);
        path.pop();
        used[i] = false;
    }
}

fn main() {
    generate(&['A', 'B', 'C'], &mut [false; 3], &mut Vec::new());
}
```

所有递归层复用同一个 `Vec`，完成一个分支后，`pop` 撤销本层添加的那张牌。

### Zig

```zig
const std = @import("std");
const items = "ABC";

fn generate(path: *[items.len]u8, used: *[items.len]bool, depth: usize) void {
    if (depth == items.len) {
        std.debug.print("{s}\n", .{path});
        return;
    }
    for (items, 0..) |item, i| {
        if (used[i]) continue;
        used[i] = true;
        defer used[i] = false;
        path[depth] = item;
        generate(path, used, depth + 1);
    }
}

pub fn main() void {
    var path: [items.len]u8 = undefined;
    var used = [_]bool{false} ** items.len;
    generate(&path, &used, 0);
}
```

`defer` 写在循环体内，每次迭代结束就恢复本次使用的标记。只有路径写满后才读取整段字符。

### Java

```java
public class Main {
    static void generate(char[] items, boolean[] used, char[] path, int depth) {
        if (depth == items.length) {
            System.out.println(path);
            return;
        }
        for (int i = 0; i < items.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path[depth] = items[i];
            generate(items, used, path, depth + 1);
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        char[] items = "ABC".toCharArray();
        generate(items, new boolean[items.length], new char[items.length], 0);
    }
}
```

`println(char[])` 直接打印字符。如果要把所有排列保存起来，可以在叶子处用 `new String(path)` 记录当时的值。

### Kotlin

```kotlin
fun main() {
    val items = "ABC"
    val path = CharArray(items.length)
    val used = BooleanArray(items.length)
    fun generate(depth: Int) {
        if (depth == items.length) {
            println(path.concatToString())
            return
        }
        for (i in items.indices) {
            if (used[i]) continue
            used[i] = true
            path[depth] = items[i]
            generate(depth + 1)
            used[i] = false
        }
    }
    generate(0)
}
```

局部函数共享外层的 `path` 和 `used`，每一次调用都有自己的 `depth`。

## 边界与反例

- 输入 `"AA"` 时两个下标不同，但两条生成路径显示的字符串同为 `AA`；“不同下标”不等于“不同结果”，需要排序后跳过同层重复选择或使用集合去重。
- 输入空序列在组合数学里通常有**一个空排列**；若产品需求不展示空字符串，应把显示规则与数学计数分开。
- 枚举所有排列的 `n!` 增长很快；不能把它误称为 `O(n²)`，也不能用“有剪枝”就保证一般情况变成多项式时间。
- 若只问“是否存在一个满足条件的排列”，找到一条解后可以提前返回；若要求全部结果，就必须继续探索其他分支。

## 选择题

在生成 `ABC` 并返回后，程序准备探索 `ACB`。从 `path=[A,B,C]` 回到 `path=[A]` 时，必须做什么？

- A. 只删掉输出列表里的 `ABC`
- B. 弹出 C 和 B，并把它们在当前路径中的 used 标记恢复为 false
- C. 永久保留 B、C 的 used 标记，以免重复输出
- D. 清空 A 的 used 标记但仍保留 `path=[A]`

**答案：B。** 返回上一层需要恢复共享临时状态。A 改错对象；C 会丢失后续排列；D 让路径和标记不一致。

## 开放题

怎样用回溯法生成 n 个不同元素的全部排列，如何分析搜索过程和保存结果各自的开销？

## 面试追问

**输入两张 A 和一张 B，只输出不同的排列，仅靠下标标记能去重吗？** 两个 A 的下标不同，交换它们后输出却一样。可以按字符计剩余张数，初始 A 有 2 张、B 有 1 张。每层按字符选择，选中减一，回退加一，得到 `AAB`、`ABA`、`BAA` 三种结果。

**用同一个可变列表 path 生成所有排列，在叶子处直接保存 path 的引用会怎样？** 每个结果都指向同一个列表。若递归结束时已把路径元素逐个弹出，最后看到的就可能是一组空列表。应该在叶子处复制当前路径，例如 Python 中保存 `path.copy()`。当元素是字符时，浅拷贝就够用。

## 参考资料

- [Princeton COS 226：Combinatorial Search 的排列与回溯](https://www.cs.princeton.edu/courses/archive/spring08/cos226/lectures/24CombinatorialSearch-2x2.pdf)
