---
slug: "graph-shortest-path-dijkstra"
title: "Dijkstra：非负权图的最短路径"
subject: "数据结构与算法"
description: "逐轮选出暂定距离最小的节点，观察松弛如何把 A 到 E 的路径改得更短。"
order: 64
minutes: 24
lab: "dijkstra-path"
objectives: ["说明非负边权这一前提", "逐轮执行选点与松弛并还原路径", "区分线性扫描与优先队列实现的复杂度"]
prerequisites: ["graph-bfs", "heap-priority-queue"]
---

# Dijkstra：非负权图的最短路径

## 从 BFS 走到带权图

广度优先搜索（Breadth-First Search，BFS）在无权图或所有边权相同的图中，按边数求最短路。若边有不同的**非负**权重，仅按经过几条边就可能错：A→B 权重 4，A→C→B 权重 `1+2=3`，两条边反而更短。Dijkstra 算法求单源最短路径：从源点 A 出发，维护每个节点当前已知的最短候选距离 `dist`；每轮选**尚未定型、暂定距离最小**的节点，把它的距离定型，再检查出边能否改善别人的候选距离。这次改善叫松弛（Relaxation）。

实验的有向边是 `A→B(4), A→C(1), C→B(2), C→D(5), C→E(10), B→D(1), D→E(3)`，另有孤立节点 X。括号内为权重。起初 `dist[A]=0`，其他为 `∞`，前驱（Predecessor）均为空。

## 为什么能定型

选中暂定距离最小的未定型点 u 时，若有一条尚未发现的更短路径绕过其他未定型点再到 u，这段绕行必须增加**非负**权重，不可能让 u 的距离比当前所有未定型点的最小候选更小。因此 u 的当前候选就可定为最短距离。这个推理对负权边不成立。

定型 u 后，对出边 `u→v`、权重 w，比较 `dist[u]+w` 与 `dist[v]`。若前者更小，就更新 `dist[v]`，并记 `parent[v]=u`；若相等，本课保留原有前驱，所以相等最短路时只展示其中一条。不可达节点始终是 `∞`，不需要把它们当成有限距离定型。

| 定型节点 | 本轮有效松弛 | 本轮后已知距离 B / C / D / E |
| --- | --- | --- |
| A(0) | B←4，C←1 | 4 / 1 / ∞ / ∞ |
| C(1) | B←3，D←6，E←11 | 3 / 1 / 6 / 11 |
| B(3) | D←4 | 3 / 1 / 4 / 11 |
| D(4) | E←7 | 3 / 1 / 4 / 7 |
| E(7) | 无 | 3 / 1 / 4 / 7 |

每轮待选节点的最小值依次是 A、C、B、D、E。沿最终前驱从 E 回走：E←D←B←C←A，反转得到 `A→C→B→D→E`，总权重 `1+2+1+3=7`。X 始终不可达。

## 面试回答

Dijkstra 适用于**边权非负**的单源最短路径。初始化源点 0、其他无穷；反复取未定型且暂定距离最小的点，将其定型，再用它的出边松弛邻点并保存前驱。终点定型后可沿前驱还原路径；若所有剩余暂定距离都是无穷，则它们从源点不可达。邻接表加线性扫描选最小点需 `O(V²+E)` 时间、`O(V+E)` 存储；使用二叉堆与过期条目跳过策略时，通常写作 `O((V+E)log(V+E))` 时间，简单图中可化为 `O((V+E)log V)`，队列最坏可存 `O(E)` 条目。

## 负边权与实现边界

反例：`A→B(2), A→C(5), C→B(-4)`。按暂定距离先定型 B=2，随后才从 C 发现到 B 的真实距离 1；已定型标签不能这样被改正。所以不要把负权图交给标准 Dijkstra。若有可达负环，“最短距离”甚至可能没有有限下界；负边但无可达负环时可考虑 Bellman–Ford 等算法。

另一常见误区是把“找到终点的第一个候选距离”当作最终答案。本例 A 定型后可能尚无到 E 的候选，C 定型后先得到 E=11，D 定型才改为 7。只有终点被选为**当前全局最小未定型点并定型**时，才能提前结束并确认结果。

## 多语言示例

七个程序均使用小根堆（Min-Heap）。每次距离变小时，压入一条新的 `(距离, 节点)` 记录。弹出时若距离与当前 `dist` 不同，就跳过这条旧记录。按顺序查看输出，E 的距离是 `7`，路径是 `A C B D E`，最后是 `X unreachable`。这里已知 E 可达，整数范围能容纳所有候选距离。换成任意终点时先判断可达性，再沿前驱回溯。固定宽度整数还要检查相加是否溢出、结果是否与无穷标记冲突。

### C

```c
#include <stdio.h>
#include <limits.h>

typedef struct { int to, weight; } Edge;
typedef struct { int dist, node; } Entry;
static Entry heap[8];
static int size;

static void push(Entry x) {
    int i = size++;
    while (i > 0 && heap[(i - 1) / 2].dist > x.dist) {
        heap[i] = heap[(i - 1) / 2];
        i = (i - 1) / 2;
    }
    heap[i] = x;
}

static Entry pop(void) {
    Entry first = heap[0], x = heap[--size];
    int i = 0;
    while (2 * i + 1 < size) {
        int j = 2 * i + 1;
        if (j + 1 < size && heap[j + 1].dist < heap[j].dist) ++j;
        if (x.dist <= heap[j].dist) break;
        heap[i] = heap[j];
        i = j;
    }
    heap[i] = x;
    return first;
}

int main(void) {
    const Edge graph[6][3] = {
        {{1,4},{2,1}}, {{3,1}}, {{1,2},{3,5},{4,10}}, {{4,3}}
    };
    const int degree[] = {2,1,3,1,0,0};
    int dist[6], parent[6], path[6], len = 0;
    for (int i = 0; i < 6; ++i) { dist[i] = INT_MAX; parent[i] = -1; }
    dist[0] = 0;
    push((Entry){0, 0});
    while (size > 0) {
        Entry item = pop();
        int u = item.node;
        if (item.dist != dist[u]) continue;
        for (int i = 0; i < degree[u]; ++i) {
            Edge e = graph[u][i];
            int candidate = item.dist + e.weight;
            if (candidate >= dist[e.to]) continue;
            dist[e.to] = candidate;
            parent[e.to] = u;
            push((Entry){candidate, e.to});
        }
    }
    for (int v = 4; v != -1; v = parent[v]) path[len++] = v;
    printf("%d", dist[4]);
    while (len) printf(" %c", "ABCDEX"[path[--len]]);
    puts(dist[5] == INT_MAX ? "\nX unreachable" : "\nX reachable");
}
```

源点先入堆一次。每条出边只在其起点定型时扫描一次，最多触发一次成功松弛。这张图有 7 条有向边，所以整个运行过程最多入堆 8 次。这个容量来自边数，不能随意套到别的图上。


### C++

```cpp
#include <algorithm>
#include <functional>
#include <iostream>
#include <limits>
#include <queue>
#include <utility>
#include <vector>

int main() {
    using Edge = std::pair<int, int>; // 终点、权重
    std::vector<std::vector<Edge>> graph(6);
    graph[0] = {{1,4},{2,1}}; // A
    graph[1] = {{3,1}};       // B
    graph[2] = {{1,2},{3,5},{4,10}}; // C
    graph[3] = {{4,3}};       // D；E 与 X 无出边
    const long long INF = std::numeric_limits<long long>::max() / 4;
    std::vector<long long> dist(6, INF);
    std::vector<int> parent(6, -1);
    using Entry = std::pair<long long, int>;
    std::priority_queue<Entry, std::vector<Entry>, std::greater<Entry>> pq;
    dist[0] = 0; pq.push({0, 0});
    while (!pq.empty()) {
        auto [distance, u] = pq.top(); pq.pop();
        if (distance != dist[u]) continue;
        for (auto [v, weight] : graph[u]) {
            if (distance + weight < dist[v]) {
                dist[v] = distance + weight;
                parent[v] = u;
                pq.push({dist[v], v});
            }
        }
    }
    std::vector<int> path;
    for (int v = 4; v != -1; v = parent[v]) path.push_back(v);
    std::reverse(path.begin(), path.end());
    std::cout << dist[4] << '\n';
    for (int v : path) std::cout << "ABCDEX"[v] << ' ';
    std::cout << '\n' << (dist[5] == INF ? "X unreachable" : "X reachable") << '\n';
}
```

### Python 3

```python
from heapq import heappop, heappush
from math import inf

graph = {
    'A': [('B', 4), ('C', 1)], 'B': [('D', 1)],
    'C': [('B', 2), ('D', 5), ('E', 10)], 'D': [('E', 3)],
    'E': [], 'X': [],
}
dist = {vertex: inf for vertex in graph}
parent = {vertex: None for vertex in graph}
dist['A'] = 0
queue = [(0, 'A')]
while queue:
    distance, u = heappop(queue)
    if distance != dist[u]:
        continue
    for v, weight in graph[u]:
        candidate = distance + weight
        if candidate < dist[v]:
            dist[v], parent[v] = candidate, u
            heappush(queue, (candidate, v))

path, vertex = [], 'E'
while vertex is not None:
    path.append(vertex)
    vertex = parent[vertex]
print(dist['E'], *reversed(path))  # 7 A C B D E
print('X unreachable' if dist['X'] == inf else 'X reachable')
```

代码为便于比较跑完全部可达节点；若只求 E，可以在 E 的有效最小堆条目弹出时停止。Python 的 `inf` 用作未到达标记，不能对它做有效路径加法；循环只处理有限距离的堆条目。

### Rust

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn main() {
    let graph: [&[(usize, u64)]; 6] = [
        &[(1, 4), (2, 1)], &[(3, 1)], &[(1, 2), (3, 5), (4, 10)],
        &[(4, 3)], &[], &[],
    ];
    let mut dist = [u64::MAX; 6];
    let mut parent = [None; 6];
    let mut heap = BinaryHeap::new();
    dist[0] = 0;
    heap.push(Reverse((0_u64, 0_usize)));
    while let Some(Reverse((d, u))) = heap.pop() {
        if d != dist[u] { continue; }
        for &(v, w) in graph[u] {
            let candidate = d.checked_add(w).expect("distance overflow");
            if candidate < dist[v] {
                dist[v] = candidate;
                parent[v] = Some(u);
                heap.push(Reverse((candidate, v)));
            }
        }
    }
    let mut path = vec![];
    let mut node = Some(4_usize);
    while let Some(v) = node {
        path.push(v);
        node = parent[v];
    }
    print!("{}", dist[4]);
    for &v in path.iter().rev() { print!(" {}", b"ABCDEX"[v] as char); }
    println!("\nX {}", if dist[5] == u64::MAX { "unreachable" } else { "reachable" });
}
```

`BinaryHeap` 默认取最大项，用 `Reverse` 将顺序反转。二元组先比较距离，距离相同时再比较编号。

### Zig

```zig
const std = @import("std");
const Edge = struct { to: usize, weight: u32 };
const Entry = struct { d: u32, u: usize };

fn compare(_: void, a: Entry, b: Entry) std.math.Order {
    return std.math.order(a.d, b.d);
}

pub fn main() !void {
    const graph = [_][]const Edge{
        &.{ .{ .to = 1, .weight = 4 }, .{ .to = 2, .weight = 1 } },
        &.{.{ .to = 3, .weight = 1 }},
        &.{ .{ .to = 1, .weight = 2 }, .{ .to = 3, .weight = 5 }, .{ .to = 4, .weight = 10 } },
        &.{.{ .to = 4, .weight = 3 }},
        &.{}, &.{},
    };
    const inf = std.math.maxInt(u32);
    var dist = [_]u32{inf} ** graph.len;
    var parent = [_]?usize{null} ** graph.len;
    var pq = std.PriorityQueue(Entry, void, compare).init(std.heap.page_allocator, {});
    defer pq.deinit();
    dist[0] = 0;
    try pq.add(.{ .d = 0, .u = 0 });
    while (pq.removeOrNull()) |item| {
        if (item.d != dist[item.u]) continue;
        for (graph[item.u]) |edge| {
            const candidate = item.d + edge.weight;
            if (candidate >= dist[edge.to]) continue;
            dist[edge.to] = candidate;
            parent[edge.to] = item.u;
            try pq.add(.{ .d = candidate, .u = edge.to });
        }
    }
    var path: [graph.len]u8 = undefined;
    var first: usize = graph.len;
    var node: ?usize = 4;
    while (node) |v| {
        first -= 1;
        path[first] = "ABCDEX"[v];
        node = parent[v];
    }
    std.debug.print("{d}", .{dist[4]});
    for (path[first..]) |c| std.debug.print(" {c}", .{c});
    const status: []const u8 = if (dist[5] == inf) "unreachable" else "reachable";
    std.debug.print("\nX {s}\n", .{status});
}
```

Zig 0.15.2 的优先队列只按距离比较。路径从缓冲区末端往前填，最后切出已写入的部分并打印到标准错误流。

### Java

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[][][] graph = {
            {{1,4}, {2,1}}, {{3,1}}, {{1,2}, {3,5}, {4,10}}, {{4,3}}, {}, {}
        };
        int[] dist = new int[6], parent = new int[6];
        Arrays.fill(dist, Integer.MAX_VALUE);
        Arrays.fill(parent, -1);
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(t -> t[0]));
        dist[0] = 0;
        pq.add(new int[]{0, 0});
        while (!pq.isEmpty()) {
            int[] item = pq.remove();
            int d = item[0], u = item[1];
            if (d != dist[u]) continue;
            for (int[] edge : graph[u]) {
                int v = edge[0], candidate = Math.addExact(d, edge[1]);
                if (candidate >= dist[v]) continue;
                dist[v] = candidate;
                parent[v] = u;
                pq.add(new int[]{candidate, v});
            }
        }
        Deque<Character> path = new ArrayDeque<>();
        for (int v = 4; v != -1; v = parent[v]) path.addFirst("ABCDEX".charAt(v));
        System.out.print(dist[4]);
        for (char c : path) System.out.print(" " + c);
        System.out.println("\nX " + (dist[5] == Integer.MAX_VALUE ? "unreachable" : "reachable"));
    }
}
```

每项都是入堆时的距离快照。若比较器改为临时读取动态变化的 `dist`，更新数组并不会让堆自动重新排序。

### Kotlin

```kotlin
import java.util.PriorityQueue

fun main() {
    val graph = arrayOf(
        listOf(1 to 4, 2 to 1), listOf(3 to 1),
        listOf(1 to 2, 3 to 5, 4 to 10), listOf(4 to 3), emptyList(), emptyList()
    )
    val dist = IntArray(6) { Int.MAX_VALUE }
    val parent = IntArray(6) { -1 }
    val pq = PriorityQueue<Pair<Int, Int>>(compareBy { it.first })
    dist[0] = 0
    pq.add(0 to 0)
    while (pq.isNotEmpty()) {
        val (d, u) = pq.remove()
        if (d != dist[u]) continue
        for ((v, weight) in graph[u]) {
            val candidate = Math.addExact(d, weight)
            if (candidate >= dist[v]) continue
            dist[v] = candidate
            parent[v] = u
            pq.add(candidate to v)
        }
    }
    val path = mutableListOf<Char>()
    var v = 4
    while (v != -1) {
        path.add("ABCDEX"[v])
        v = parent[v]
    }
    println("${dist[4]} ${path.asReversed().joinToString(" ")}")
    println(if (dist[5] == Int.MAX_VALUE) "X unreachable" else "X reachable")
}
```

邻接表里的一对数表示终点和权重，堆里的一对数表示距离和顶点。解构时要分清顺序。

## 选择题

在边权非负的图中，从 A 运行 Dijkstra 算法，X 不可达。到 E 的候选距离从 11 更新为 7。何时能把 E 的距离判为最终最短距离？

- A. 第一次把 E 放进优先队列时
- B. 只要 E 的前驱不是空时
- C. E 作为当前距离最小的未定型节点被取出时
- D. 一定要把不可达的 X 也定型后

**答案：C。** 候选距离可经后续松弛降低；非负权前提下，最小未定型节点被选中时才可定型。X 不可达，无需定型。

## 开放题

Dijkstra 算法对边权有什么要求，怎样求出从起点到各点的最短距离并还原一条最短路径？

## 面试追问

**Dijkstra 从 A 先找到直达 B 的长度 4，又经 C 找到长度 3。堆里旧的 4 怎么处理？** 令 `dist[B]=3`，把 `(3,B)` 也压入堆。先取出的 3 用于松弛 B 的出边。以后弹出 `(4,B)`，发现 `4 != dist[B]` 就跳过，避免重复扫描。

**图里有权重为 0 的边，Dijkstra 还成立吗？** 成立。沿非负权边延伸路径，距离不会变小，允许保持相等。若只需要一条最短路径，通常只有严格更短时才改前驱并重新入堆。若相等也反复入堆，两个节点之间的零权环可能让队列一直不空。

## 参考资料

- [cp-algorithms：Dijkstra 算法及非负边权前提](https://cp-algorithms.com/graph/dijkstra.html)
