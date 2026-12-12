---
slug: "graph-dfs"
title: "图的深度优先搜索"
subject: "数据结构与算法"
description: "在有环和孤立点的无向图中手算 DFS 的访问与回退，区分可达性和最短路径。"
order: 62
minutes: 20
lab: "workbench"
objectives: ["写出有环图的 DFS 访问顺序", "解释已访问标记和递归回退", "区分 DFS 可达性与 BFS 最短边数"]
prerequisites: ["graph-bfs", "recursion"]
---

# 图的深度优先搜索

## 一直走到走不动，再回头

深度优先搜索（Depth-First Search，DFS）从一个顶点出发，沿尚未访问的邻点继续深入；当前顶点再无未访问邻点时，退回上一个顶点，继续检查其余邻点。可以用递归调用栈或显式栈实现。它常用于判断可达性、枚举连通分量、寻找环及构造拓扑序的部分算法；这些应用还有各自的条件与记录方式。

仍用无向图，邻点始终按表中从左到右检查。`X` 是孤立点。顺序固定只是为了便于手算；换邻接表顺序会改变 DFS 遍历序列，却不会改变“可达或不可达”的事实。

| 点 | 邻点顺序 |
| --- | --- |
| A | B、C |
| B | A、D、E |
| C | A、E |
| D | B、F |
| E | B、C、F |
| F | D、E |
| X | 无 |

## 访问与回退的区别

从 A 起步，**进入顶点时立即标记已访问**，然后逐个检查邻点。这样遇到环 `A-B-E-C-A` 时，不会再进入已经访问过的 A。递归函数返回表示“这个顶点的邻点都检查完了”，不意味着它刚刚才被访问。

按上述顺序首次访问为 `A → B → D → F → E → C`；递归完成并返回的顺序为 `C → E → F → D → B → A`。从 A 只覆盖这个连通部分，不会访问 X；若题目要求遍历整张图，还要按顶点顺序对每个**尚未访问**的顶点再启动一次 DFS，最后会单独处理 X。

## 逐步推演

### 进入 A、B、D

调用路径依次是 `A → B → D`，已访问集合 `{A,B,D}`。B 检查到邻点 A 时跳过；D 检查到 B 时也跳过。此时三个函数都还在栈上，尚未返回。

### 从 D 沿 F 到 E

D 的下一邻点是 F，F 的下一未访问邻点是 E。调用路径变成 `A → B → D → F → E`；已访问 `{A,B,D,F,E}`。E 的邻点 B 已访问，接着将进入 C。

### C 没有新邻点

C 的邻点 A、E 均已访问，于是 C 返回给 E。此时首次访问序列是 `A,B,D,F,E,C`，调用路径缩回 `A → B → D → F → E`；这一步“返回”不应在访问序列里再写一次 C。

### 一层层回退

E 的剩余邻点 F 已访问，E 返回；F 返回；D 返回。B 的剩余邻点 E 已访问，B 返回；A 的剩余邻点 C 已访问，A 返回。返回序列因此是 `C,E,F,D,B,A`，递归栈清空。

### 补上不连通的 X

如果题目要求**整图遍历**，外层扫描顶点时发现 X 尚未访问，再从 X 单独调用 DFS。X 没有邻点，立刻返回。整图的首次访问序列可写为 `A,B,D,F,E,C | X`，竖线表示另一个连通分量。

## 面试回答

DFS 用递归或显式栈沿未访问邻点深入，在进入顶点时标记已访问，走不动再回退；已访问集合阻止环中的重复访问。邻接表表示下，从一个起点遍历其可达部分或加外层循环遍历整图，时间 `O(V+E)`、已访问与调用栈的额外空间 `O(V)`。DFS 能回答是否可达，但普通 DFS 首次找到的路径不保证无权图的最短边数；需要无权最短路径时通常用 BFS。

## 为什么这条 DFS 路径不是最短

如果在第一次进入 C 时，用递归父节点回溯，得到 `A-B-D-F-E-C`，共有 5 条边；图里明明还有直连 `A-C`，只需 1 条边。DFS 偏向先深入 B 分支，并不按距离层级搜索。这是面试中“DFS 能否求最短路径”的直接反例，而不只是记住一个结论。

## 多语言示例

七个程序都按邻接表顺序遍历**整张无向图**，预期输出 `A B D F E C X`。下标 0 到 6 对应 `ABCDEFX`。进入顶点时立刻标记，递归返回后保留标记。Zig 示例用 `std.debug.print` 写到标准错误流。

### C

```c
#include <stdio.h>

static const int graph[7][4] = {
    {1,2,-1}, {0,3,4,-1}, {0,4,-1}, {1,5,-1},
    {1,2,5,-1}, {3,4,-1}, {-1}
};
static int seen[7];

static void dfs(int u) {
    seen[u] = 1;
    printf("%c ", "ABCDEFX"[u]);
    for (int i = 0; graph[u][i] != -1; ++i) {
        int v = graph[u][i];
        if (!seen[v]) dfs(v);
    }
}

int main(void) {
    for (int u = 0; u < 7; ++u)
        if (!seen[u]) dfs(u);
    putchar('\n');
}
```

每行以 `-1` 结束，最多存 3 个邻点。X 这一行只有结束标记，外层循环仍会访问它。


### C++

```cpp
#include <iostream>
#include <string>
#include <vector>

void dfs(int u, const std::vector<std::vector<int>>& graph, std::vector<bool>& seen) {
    seen[u] = true;
    const std::string labels = "ABCDEFX";
    std::cout << labels[u] << ' ';
    for (int v : graph[u]) if (!seen[v]) dfs(v, graph, seen);
}

int main() {
    std::vector<std::vector<int>> graph{
        {1, 2}, {0, 3, 4}, {0, 4}, {1, 5}, {1, 2, 5}, {3, 4}, {}
    };
    std::vector<bool> seen(graph.size(), false);
    for (int u = 0; u < static_cast<int>(graph.size()); ++u)
        if (!seen[u]) dfs(u, graph, seen);
    std::cout << '\n';
}
```

### Python 3

```python
graph = [[1, 2], [0, 3, 4], [0, 4], [1, 5], [1, 2, 5], [3, 4], []]
labels = 'ABCDEFX'
seen = [False] * len(graph)
order = []

def dfs(u):
    seen[u] = True
    order.append(labels[u])
    for v in graph[u]:
        if not seen[v]:
            dfs(v)

for u in range(len(graph)):
    if not seen[u]:
        dfs(u)
print(' '.join(order))  # A B D F E C X
```

递归实现最坏可能深入 `V` 层；在 Python 等有递归深度限制的运行环境，大图宜改成显式栈。改写时需注意“压栈顺序”可能让访问次序与递归版相反。

### Rust

```rust
fn dfs(u: usize, graph: &[&[usize]], seen: &mut [bool]) {
    seen[u] = true;
    print!("{} ", b"ABCDEFX"[u] as char);
    for &v in graph[u] {
        if !seen[v] { dfs(v, graph, seen); }
    }
}

fn main() {
    let graph: [&[usize]; 7] = [
        &[1, 2], &[0, 3, 4], &[0, 4], &[1, 5], &[1, 2, 5], &[3, 4], &[],
    ];
    let mut seen = [false; 7];
    for u in 0..graph.len() {
        if !seen[u] { dfs(u, &graph, &mut seen); }
    }
    println!();
}
```

图只需共享借用。每次递归把同一块 `seen` 可变借给下一层，返回后已访问的标记仍然有效。

### Zig

```zig
const std = @import("std");
const graph = [_][]const usize{
    &.{ 1, 2 }, &.{ 0, 3, 4 }, &.{ 0, 4 }, &.{ 1, 5 },
    &.{ 1, 2, 5 }, &.{ 3, 4 }, &.{},
};

fn dfs(u: usize, seen: *[graph.len]bool) void {
    seen[u] = true;
    std.debug.print("{c} ", .{"ABCDEFX"[u]});
    for (graph[u]) |v| {
        if (!seen[v]) dfs(v, seen);
    }
}

pub fn main() void {
    var seen = [_]bool{false} ** graph.len;
    for (0..graph.len) |u| {
        if (!seen[u]) dfs(u, &seen);
    }
    std.debug.print("\n", .{});
}
```

### Java

```java
public class Main {
    static final int[][] graph = {
        {1, 2}, {0, 3, 4}, {0, 4}, {1, 5}, {1, 2, 5}, {3, 4}, {}
    };
    static void dfs(int u, boolean[] seen) {
        seen[u] = true;
        System.out.print("ABCDEFX".charAt(u) + " ");
        for (int v : graph[u]) if (!seen[v]) dfs(v, seen);
    }
    public static void main(String[] args) {
        boolean[] seen = new boolean[graph.length];
        for (int u = 0; u < graph.length; u++)
            if (!seen[u]) dfs(u, seen);
        System.out.println();
    }
}
```

### Kotlin

```kotlin
fun main() {
    val graph = arrayOf(
        intArrayOf(1, 2), intArrayOf(0, 3, 4), intArrayOf(0, 4),
        intArrayOf(1, 5), intArrayOf(1, 2, 5), intArrayOf(3, 4), intArrayOf()
    )
    val seen = BooleanArray(graph.size)
    fun dfs(u: Int) {
        seen[u] = true
        print("ABCDEFX"[u] + " ")
        for (v in graph[u]) if (!seen[v]) dfs(v)
    }
    for (u in graph.indices) if (!seen[u]) dfs(u)
    println()
}
```

局部函数 `dfs` 可以访问外层的 `seen`。若在 `dfs` 内每次都新建这个数组，沿 A→B→A 就会递归回起点。

## 常见误区

- **“找到目标就是最短路径。”** C 的 5 边 DFS 父链与 1 边直连构成反例。
- **“从 A 跑完就是整图遍历。”** X 不与 A 连通，需要外层循环。
- **“函数返回时才标记访问。”** 环会在标记前把同一顶点反复压入调用栈。
- **“有一个 visited 就足以判断所有有向图里的环。”** 有向环检测通常还需区分“正在递归路径上”和“已完成”的状态；单一 visited 不足以区分两类边。

## 选择题

无向图有边 `AB、AC、BD、BE、CE、DF、EF`，另有孤立点 X。从 A 开始递归 DFS，按字母升序检查邻点，只遍历 A 可达的部分。哪一个是**首次访问序列**？

- A. `A,B,C,D,E,F,X`
- B. `A,B,D,F,E,C`
- C. `C,E,F,D,B,A`
- D. `A,C,E,F,D,B`

**答案：B。** A 近似 BFS 分层顺序且错误包含 X；C 是回退顺序；D 改成先检查 C，与本课邻点顺序不符。

## 开放题

深度优先搜索怎样避免在环中重复访问，遍历的开销有多大，找到的第一条路径一定最短吗？

## 面试追问

**从一个顶点返回时，要把它从已访问集合中删掉吗？** 遍历整图时要保留标记。沿 `A → B → D → F → E` 访问过 E 后，等调用回到 B，B 还会检查邻点 E。保留标记就能直接跳过它。若题目改成枚举所有简单路径，才需要在回退时解除当前路径上的标记，让其他路径也能经过 E。

**改用显式栈，怎样保证访问顺序和递归版本一致？** 每个栈帧保存当前顶点和下一个待检查的邻点位置。例如 B 先跳过 A，再进入 D，栈里要记住 B 接下来该检查 E。等 D 的搜索结束，弹出 D，回到 B 继续检查 E。这样能按原邻接顺序恢复搜索，最坏仍需 O(V) 栈空间。

## 参考资料

- [MIT 6.006：Depth-First Search 与 Topological Sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-14-depth-first-search-dfs-topological-sort/)
