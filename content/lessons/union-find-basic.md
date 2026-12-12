---
slug: "union-find-basic"
title: "并查集：合并与连通查询"
subject: "数据结构与算法"
description: "用父节点森林维护一组会逐步合并的集合，观察按规模合并和路径压缩。"
order: 71
minutes: 21
lab: "union-find"
objectives: ["解释 find、union 与同集合查询", "手算父节点变化和路径压缩", "正确表述摊还复杂度及不适用的删除操作"]
prerequisites: ["tree-traversal", "graph-bfs"]
---

# 并查集：合并与连通查询

## 维护“谁和谁是一组”

有 0 到 5 六个元素，初始各自独立。随着关系加入，例如“0 与 1 连通”“2 与 3 连通”，我们需要频繁回答“0 与 3 是否已在同一组”。并查集（Disjoint Set Union，DSU；也称 Union-Find）维护**互不重叠**的集合，支持查找代表元 `find(x)`、合并两个集合 `union(a,b)`，通过比较两个代表元判断是否同组。

每个元素有 `parent[x]`。根节点满足 `parent[root]=root`；其他元素沿父节点可到达唯一的根。不同根代表不同集合。这里的“连通”是通过持续**加边或合并**得到的关系，并查集本身不存路径顺序，不能直接给出从 0 到 3 的一条图路径。

## 用六个元素手算

实验采用“按规模合并”：把元素数较少的树挂到较多的树下；规模相等时，把第二个根挂到第一个根下。只有**根的 size** 有效。

| 操作 | 关键父节点变化 | 集合 |
| --- | --- | --- |
| 初始 | `parent[i]=i` | `{0},{1},{2},{3},{4},{5}` |
| `union(0,1)` | `parent[1]=0` | `{0,1},{2},{3},{4},{5}` |
| `union(2,3)` | `parent[3]=2` | `{0,1},{2,3},{4},{5}` |
| `union(0,2)` | 两树规模都为 2，`parent[2]=0` | `{0,1,2,3},{4},{5}` |
| `find(3)` | 路径原为 `3→2→0`，改 `parent[3]=0` | 集合成员**不变** |

最后 `find(3)` 返回 0，而 `find(4)` 返回 4，所以 3 与 4 仍不连通。再次 `union(1,3)` 时两者已经同根，不应再减少集合数量，也不应把规模加倍。

## 路径压缩不是合并

查找 3 的根时，经过 3、2、0；路径压缩（Path Compression）使沿途元素直接指向根。它加速以后查询，但没有引入新关系：3 与 2 本来就在同一集合。按规模合并（Union by Size）则限制树的高度；两者共同使用时，一串 `m` 次操作的摊还时间常写为 `O(m α(n))`，`α` 是增长极慢的反阿克曼函数。面试里可以说“实际使用中非常接近常数”，但不能严格说**每次操作最坏都是 O(1)**。

只用按规模合并、不用路径压缩也能保证树高 `O(log n)`：一个节点深度增加一次，它所在集合大小至少翻倍。两种优化的复杂度不能随意混写。

## 面试回答

并查集用父节点森林表示互不相交的集合，`find` 找代表元，`union` 先找两边的根，不同根才合并；两个元素代表元相同就连通。通常结合按规模或按秩合并与路径压缩，一系列操作的摊还复杂度为 `O(α(n))` 每次，空间 `O(n)`。它适合动态加入连接并查询连通，不直接支持删边后拆分集合，也不能直接还原具体路径。

## 多语言示例

七个程序都依次合并 `(0,1)`、`(2,3)`、`(0,2)`，输入编号限定在 0 到 5。预期输出两行。

- `true false` 表示 0 与 3 连通，0 与 4 不连通。
- `2 0 4` 依次是查询前 `parent[3]`、查询后 `parent[3]`、再合并 1 与 3 后含 0 的集合大小。

第一次判断 0 与 3 是否连通就会调用 `find(3)`，此时路径已经压缩。要观察变化，需要在查询**之前**保存旧父节点。每次合并都先比较两个根，同根就返回，这样最后的集合大小仍是 4。

### C

```c
#include <stdio.h>

enum { N = 6 };
static int parent[N], size[N];

static int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
}

static void unite(int a, int b) {
    a = find(a);
    b = find(b);
    if (a == b) return;
    if (size[a] < size[b]) {
        int tmp = a; a = b; b = tmp;
    }
    parent[b] = a;
    size[a] += size[b];
}

int main(void) {
    for (int i = 0; i < N; ++i) { parent[i] = i; size[i] = 1; }
    unite(0, 1); unite(2, 3); unite(0, 2);
    int before = parent[3];
    int root = find(0);
    int same3 = root == find(3);
    int same4 = root == find(4);
    int after = parent[3];
    unite(1, 3);
    printf("%s %s\n", same3 ? "true" : "false", same4 ? "true" : "false");
    printf("%d %d %d\n", before, after, size[find(0)]);
    return 0;
}
```

### C++

```cpp
#include <iostream>
#include <numeric>
#include <utility>
#include <vector>

class DSU {
    std::vector<int> parent, size;
public:
    explicit DSU(int n) : parent(n), size(n, 1) { std::iota(parent.begin(), parent.end(), 0); }
    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }
    void unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return;
        if (size[a] < size[b]) std::swap(a, b);
        parent[b] = a;
        size[a] += size[b];
    }
    bool connected(int a, int b) { return find(a) == find(b); }
    int directParent(int x) const { return parent[x]; }
    int groupSize(int x) { return size[find(x)]; }
};

int main() {
    DSU dsu(6);
    dsu.unite(0, 1); dsu.unite(2, 3); dsu.unite(0, 2);
    int before = dsu.directParent(3);
    std::cout << std::boolalpha << dsu.connected(0, 3) << ' ' << dsu.connected(0, 4) << '\n';
    int after = dsu.directParent(3);
    dsu.unite(1, 3);
    std::cout << before << ' ' << after << ' ' << dsu.groupSize(0) << '\n';
}
```

### Python 3

```python
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True

    def connected(self, a, b):
        return self.find(a) == self.find(b)

dsu = DSU(6)
dsu.union(0, 1)
dsu.union(2, 3)
dsu.union(0, 2)
before = dsu.parent[3]
print(str(dsu.connected(0, 3)).lower(), str(dsu.connected(0, 4)).lower())
after = dsu.parent[3]
dsu.union(1, 3)
print(before, after, dsu.size[dsu.find(0)])
```

Python 的负下标会指向列表末尾。若编号来自外部，使用它之前要先检查 `0 ≤ x < n`，否则可能把 `-1` 当作最后一个元素。

### Rust

```rust
fn find(parent: &mut [usize], x: usize) -> usize {
    let p = parent[x];
    if p != x {
        parent[x] = find(parent, p);
    }
    parent[x]
}

fn unite(parent: &mut [usize], size: &mut [usize], a: usize, b: usize) {
    let mut a = find(parent, a);
    let mut b = find(parent, b);
    if a == b { return; }
    if size[a] < size[b] { std::mem::swap(&mut a, &mut b); }
    parent[b] = a;
    size[a] += size[b];
}

fn main() {
    let mut parent: Vec<usize> = (0..6).collect();
    let mut size = [1; 6];
    for (a, b) in [(0, 1), (2, 3), (0, 2)] {
        unite(&mut parent, &mut size, a, b);
    }
    let before = parent[3];
    let root = find(&mut parent, 0);
    let same3 = root == find(&mut parent, 3);
    let same4 = root == find(&mut parent, 4);
    let after = parent[3];
    unite(&mut parent, &mut size, 1, 3);
    println!("{same3} {same4}");
    println!("{before} {after} {}", size[find(&mut parent, 0)]);
}
```

`find` 要借用可变切片。虽然查询没有改变集合成员，压缩路径仍会写入 `parent`。

### Zig

```zig
const std = @import("std");

fn find(parent: []usize, x: usize) usize {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}

fn unite(parent: []usize, size: []usize, x: usize, y: usize) void {
    var a = find(parent, x);
    var b = find(parent, y);
    if (a == b) return;
    if (size[a] < size[b]) std.mem.swap(usize, &a, &b);
    parent[b] = a;
    size[a] += size[b];
}

pub fn main() void {
    var parent = [_]usize{ 0, 1, 2, 3, 4, 5 };
    var size = [_]usize{1} ** 6;
    unite(&parent, &size, 0, 1);
    unite(&parent, &size, 2, 3);
    unite(&parent, &size, 0, 2);
    const before = parent[3];
    const root = find(&parent, 0);
    const same3 = root == find(&parent, 3);
    const same4 = root == find(&parent, 4);
    const after = parent[3];
    unite(&parent, &size, 1, 3);
    std.debug.print("{} {}\n", .{ same3, same4 });
    std.debug.print("{d} {d} {d}\n", .{ before, after, size[find(&parent, 0)] });
}
```

### Java

```java
public class Main {
    private final int[] parent = new int[6], size = new int[6];

    Main() {
        for (int i = 0; i < 6; i++) { parent[i] = i; size[i] = 1; }
    }

    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }

    void unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return;
        if (size[a] < size[b]) { int tmp = a; a = b; b = tmp; }
        parent[b] = a;
        size[a] += size[b];
    }

    public static void main(String[] args) {
        Main d = new Main();
        d.unite(0, 1); d.unite(2, 3); d.unite(0, 2);
        int before = d.parent[3];
        int root = d.find(0);
        System.out.println((root == d.find(3)) + " " + (root == d.find(4)));
        int after = d.parent[3];
        d.unite(1, 3);
        System.out.println(before + " " + after + " " + d.size[d.find(0)]);
    }
}
```

### Kotlin

```kotlin
fun main() {
    val parent = IntArray(6) { it }
    val size = IntArray(6) { 1 }

    fun find(x: Int): Int {
        if (parent[x] != x) parent[x] = find(parent[x])
        return parent[x]
    }

    fun unite(x: Int, y: Int) {
        var a = find(x)
        var b = find(y)
        if (a == b) return
        if (size[a] < size[b]) {
            val tmp = a
            a = b
            b = tmp
        }
        parent[b] = a
        size[a] += size[b]
    }

    unite(0, 1); unite(2, 3); unite(0, 2)
    val before = parent[3]
    val root = find(0)
    println("${root == find(3)} ${root == find(4)}")
    val after = parent[3]
    unite(1, 3)
    println("$before $after ${size[find(0)]}")
}
```

## 哪些题不能直接套

- **删边**：合并已把两组信息压成一组；普通 DSU 不知道删除后应拆成哪些集合。
- **求路径或最短路径**：父节点边是集合表示，不一定是原图中的边；应使用图搜索等算法。
- **带方向的依赖关系**：DSU 只维护“同组”这一对称关系，不能表达 `A` 必须在 `B` 之前。

## 选择题

6 个独立元素经过 3 次有效合并，现有 `parent[3]=2`、`parent[2]=0`、`parent[0]=0`。调用 `find(3)` 并做路径压缩，哪一项正确？

- A. 返回 2，集合数量从 3 变 2
- B. 返回 0，`parent[3]` 可改为 0，集合数量仍为 3
- C. 返回 0，必须把 3 从集合中删除
- D. 返回 3，因为父节点不是原图边

**答案：B。** 3 沿父链到根 0，压缩只改表示形式；三次有效合并把 6 组降为 3 组，查找不会继续减少组数。

## 开放题

图中不断加入无向边时，怎样用并查集快速判断两点是否连通，这种方法有哪些局限？

## 面试追问

**并查集里两个元素的直接父节点不同，能断定不连通吗？** 不能。合并 `(0,1)`、`(2,3)`、`(0,2)` 后，1 的父节点是 0，3 的父节点还是 2。顺着父节点再走一步，3 也到达 0。判断连通性要比较根。

**并查集建好后有 6 个独立元素，依次合并 `(0,1)`、`(2,3)`、`(0,2)`、`(1,3)`，还剩几个集合？** 还剩 3 个。前 3 次合并各减少 1 个集合，最后 1 和 3 已经同根。维护一个初始为 6 的计数器，只有实际连接两个不同的根时才减一。

## 参考资料

- [Princeton Algorithms：Union-Find 的 API 与复杂度](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/UF.html)
- [cp-algorithms：DSU 的按规模合并与路径压缩](https://cp-algorithms.com/data_structures/disjoint_set_union.html)
