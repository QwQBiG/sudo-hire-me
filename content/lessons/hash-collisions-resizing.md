---
slug: "hash-collisions-resizing"
title: "哈希冲突、负载因子与扩容"
subject: "数据结构与算法"
description: "用四个整数亲手看链式哈希表的冲突和重新散列，区分期望常数与最坏线性。"
order: 49
minutes: 20
lab: "workbench"
objectives: ["解释冲突不等于键相等", "手算扩容前后的桶位置", "带着哈希分布前提表述查找复杂度"]
prerequisites: ["hash-table", "amortized-dynamic-array"]
---

# 哈希冲突、负载因子与扩容

## 一个桶里能有几个不同键

哈希表（Hash Table）先用哈希函数（Hash Function）把键映射到桶。为便于手算，本课用非负整数键、`bucket(key)=key mod M`，初始桶数 `M=4`。插入键 2、6、10 时，三者都落在桶 2，但它们不是相同的键。这叫哈希冲突（Hash Collision），不是插入失败。

本课采用**拉链法**（Separate Chaining）：每个桶保留一条键列表，查找时先算桶号，再在该桶里用相等比较找具体键。若查找 6，只看到桶里有 2 并不能返回“命中”或“未命中”，必须继续比较到 6。真实散列函数通常比简单取模更讲究分布；本课的函数只用于展示机制。

负载因子（Load Factor）定义为 `α=N/M`，N 为已存的**不同键**数、M 为桶数。拉链法的 α 是平均每桶键数，可以超过 1；开放寻址法的 α 意义和约束不同，不能直接套用同一阈值。

## 逐步推演

### 初始四个空桶

`M=4,N=0,α=0`；桶 0、1、2、3 都为空。约定如果**下一次插入后** `N/M>0.75`，先把桶数翻倍，再插入该键。`0.75` 是本示例的实现策略，不是哈希表定义的一部分。

### 插入 2 和 6

`2 mod 4=2`，桶 2 变 `[2]`；`6 mod 4=2`，桶 2 变 `[2,6]`。此时 `N=2,α=0.5`，发生冲突但两键都完整保留。

### 插入 10

`10 mod 4=2`，桶 2 变 `[2,6,10]`；`N=3,α=0.75`，等于阈值，按本课的“超过才扩”约定仍不扩容。查找 10 在最坏的这个桶里要逐个比较三项。

### 插入 14 前先扩到八桶

若直接插入，`(N+1)/M=4/4=1>0.75`，先令 `M=8` 并**重新散列已有键**：2 和 10 去桶 2，6 去桶 6。不能只把原桶数组后面补四个空位，否则 6 还留在旧桶 2，而新计算的 `6 mod 8=6` 会找错位置。

### 再插入 14

`14 mod 8=6`，桶 6 变 `[6,14]`；桶 2 是 `[2,10]`。最终 `N=4,M=8,α=0.5`。扩容只是重排桶，不会改变键集合；两个桶里仍各有一次冲突。

## 面试回答

不同键可能落到同一桶，称为哈希冲突；拉链法把桶内键继续存放并用相等比较区分。负载因子 `α=N/M` 描述平均桶长，扩容后必须按新桶数重新计算全部键的位置。若哈希值分布接近均匀、负载受控，查找和插入的期望成本可近似 `O(1+α)`；单个桶被大量键击中时最坏仍为 `O(N)`。一次扩容要重散列 `O(N)` 个键；若桶数按常数倍率增长、只讨论连续插入，重散列总成本可摊到每次插入的常数级，但这不消除碰撞导致的最坏查找成本。

## 多语言示例

初始 4 个桶，依次插入 `2,6,10,6,14`。这是集合，第二次插入 6 应当直接跳过。最后一个新键 14 才会让负载因子超过 0.75，引发扩容。把 `(N+1)/M > 3/4` 写成 `4*(N+1) > 3*M`，就不会因整数除法丢掉小数。

本例只使用这几个非负整数，最多 4 个不同键、8 个桶。输出非空桶的内容和查找 10 的结果。也可以把最后的 14 删掉再运行，检查三个不同键是否仍在同一个桶里。

```text
bucket 2: 2 10
bucket 6: 6 14
true
```

### C

```c
#include <stdbool.h>
#include <stdio.h>

typedef struct {
    int keys[4];
    int size;
} Bucket;

bool contains(const Bucket *chain, int key) {
    for (int i = 0; i < chain->size; ++i)
        if (chain->keys[i] == key) return true;
    return false;
}

void place(Bucket buckets[], int m, int key) {
    Bucket *chain = &buckets[key % m];
    chain->keys[chain->size++] = key;
}

int main(void) {
    Bucket small[4] = {0}, large[8] = {0};
    Bucket *buckets = small;
    int m = 4, count = 0;
    const int keys[] = {2, 6, 10, 6, 14};
    for (size_t k = 0; k < sizeof keys / sizeof keys[0]; ++k) {
        int key = keys[k];
        if (contains(&buckets[key % m], key)) continue;
        if (4 * (count + 1) > 3 * m) {
            if (m == 8) return 1;
            for (int i = 0; i < m; ++i)
                for (int j = 0; j < buckets[i].size; ++j)
                    place(large, 2 * m, buckets[i].keys[j]);
            buckets = large;
            m *= 2;
        }
        if (count == 4) return 1;
        place(buckets, m, key);
        ++count;
    }
    for (int i = 0; i < m; ++i) {
        if (!buckets[i].size) continue;
        printf("bucket %d:", i);
        for (int j = 0; j < buckets[i].size; ++j)
            printf(" %d", buckets[i].keys[j]);
        puts("");
    }
    puts(contains(&buckets[10 % m], 10) ? "true" : "false");
    return 0;
}
```

预留两张表模拟一次扩容。每个桶能装下 4 个键，即使这 4 个键全部冲突也不会丢失元素。

### C++

```cpp
#include <iostream>
#include <utility>
#include <vector>

class HashSet {
    std::vector<std::vector<int>> buckets;
    int count = 0;
    void grow() {
        std::vector<std::vector<int>> next(buckets.size() * 2);
        for (const auto& chain : buckets)
            for (int key : chain) next[key % next.size()].push_back(key);
        buckets = std::move(next);
    }
public:
    HashSet() : buckets(4) {}
    bool contains(int key) const {
        for (int stored : buckets[key % buckets.size()])
            if (stored == key) return true;
        return false;
    }
    void insert(int key) {
        if (contains(key)) return;
        if (4 * (count + 1) > 3 * static_cast<int>(buckets.size())) grow();
        buckets[key % buckets.size()].push_back(key);
        ++count;
    }
    void print() const {
        for (std::size_t i = 0; i < buckets.size(); ++i) if (!buckets[i].empty()) {
            std::cout << "bucket " << i << ':';
            for (int key : buckets[i]) std::cout << ' ' << key;
            std::cout << '\n';
        }
    }
};
int main() {
    HashSet table;
    for (int key : {2, 6, 10, 6, 14}) table.insert(key);
    table.print();
    std::cout << std::boolalpha << table.contains(10) << '\n';
}
```

### Python 3

```python
class HashSet:
    def __init__(self):
        self.buckets = [[] for _ in range(4)]
        self.count = 0

    def contains(self, key):
        return key in self.buckets[key % len(self.buckets)]

    def insert(self, key):
        if self.contains(key):
            return
        if 4 * (self.count + 1) > 3 * len(self.buckets):
            old = self.buckets
            self.buckets = [[] for _ in range(len(old) * 2)]
            for chain in old:
                for stored in chain:
                    self.buckets[stored % len(self.buckets)].append(stored)
        self.buckets[key % len(self.buckets)].append(key)
        self.count += 1

table = HashSet()
for key in (2, 6, 10, 6, 14):
    table.insert(key)
for index, chain in enumerate(table.buckets):
    if chain:
        print(f'bucket {index}:', *chain)
print(str(table.contains(10)).lower())
```

`[[] for _ in range(4)]` 为每个桶创建一份独立列表。若误写为 `[[]] * 4`，往一个桶追加就会改变所有桶里的内容。

### Rust

```rust
fn main() {
    let mut buckets: Vec<Vec<usize>> = vec![vec![]; 4];
    let mut count = 0;
    for key in [2, 6, 10, 6, 14] {
        if buckets[key % buckets.len()].contains(&key) {
            continue;
        }
        if 4 * (count + 1) > 3 * buckets.len() {
            let m = 2 * buckets.len();
            let mut next = vec![vec![]; m];
            for stored in buckets.into_iter().flatten() {
                next[stored % m].push(stored);
            }
            buckets = next;
        }
        let index = key % buckets.len();
        buckets[index].push(key);
        count += 1;
    }
    for (i, chain) in buckets.iter().enumerate() {
        if chain.is_empty() { continue; }
        print!("bucket {i}:");
        for key in chain { print!(" {key}"); }
        println!();
    }
    println!("{}", buckets[10 % buckets.len()].contains(&10));
}
```

`flatten()` 依次取出所有旧桶中的键。新表的桶号只取决于键和新的桶数，搬迁时不增加 `count`。

### Zig

```zig
const std = @import("std");

const Bucket = struct {
    keys: [4]usize = undefined,
    len: usize = 0,

    fn contains(self: *const Bucket, key: usize) bool {
        return std.mem.indexOfScalar(usize, self.keys[0..self.len], key) != null;
    }
    fn append(self: *Bucket, key: usize) void {
        self.keys[self.len] = key;
        self.len += 1;
    }
};

pub fn main() !void {
    var small = [_]Bucket{.{}} ** 4;
    var large = [_]Bucket{.{}} ** 8;
    var buckets: []Bucket = &small;
    var count: usize = 0;
    for ([_]usize{ 2, 6, 10, 6, 14 }) |key| {
        if (buckets[key % buckets.len].contains(key)) continue;
        if (count == 4) return error.TooManyKeys;
        if (4 * (count + 1) > 3 * buckets.len) {
            for (buckets) |*chain| {
                for (chain.keys[0..chain.len]) |stored| {
                    large[stored % large.len].append(stored);
                }
            }
            buckets = &large;
        }
        buckets[key % buckets.len].append(key);
        count += 1;
    }
    for (buckets, 0..) |*chain, i| {
        if (chain.len == 0) continue;
        std.debug.print("bucket {d}:", .{i});
        for (chain.keys[0..chain.len]) |key| std.debug.print(" {d}", .{key});
        std.debug.print("\n", .{});
    }
    std.debug.print("{}\n", .{buckets[10 % buckets.len].contains(10)});
}
```

这里只读 `keys[0..len]`，跳过未初始化的槽位。为演示一次扩容，预留 4 桶和 8 桶两种容量。

### Java

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static List<List<Integer>> emptyTable(int m) {
        List<List<Integer>> table = new ArrayList<>();
        for (int i = 0; i < m; ++i) table.add(new ArrayList<>());
        return table;
    }

    public static void main(String[] args) {
        List<List<Integer>> buckets = emptyTable(4);
        int count = 0;
        for (int key : new int[]{2, 6, 10, 6, 14}) {
            if (buckets.get(key % buckets.size()).contains(key)) continue;
            if (4 * (count + 1) > 3 * buckets.size()) {
                int m = 2 * buckets.size();
                List<List<Integer>> next = emptyTable(m);
                for (List<Integer> chain : buckets)
                    for (int stored : chain) next.get(stored % m).add(stored);
                buckets = next;
            }
            buckets.get(key % buckets.size()).add(key);
            ++count;
        }
        for (int i = 0; i < buckets.size(); ++i) {
            if (buckets.get(i).isEmpty()) continue;
            System.out.print("bucket " + i + ":");
            for (int key : buckets.get(i)) System.out.print(" " + key);
            System.out.println();
        }
        System.out.println(buckets.get(10 % buckets.size()).contains(10));
    }
}
```

最外层列表的长度是桶数。每个内层列表只放同一桶的键，`contains` 比较的是键值。

### Kotlin

```kotlin
fun main() {
    var buckets = Array(4) { mutableListOf<Int>() }
    var count = 0
    for (key in intArrayOf(2, 6, 10, 6, 14)) {
        if (key in buckets[key % buckets.size]) continue
        if (4 * (count + 1) > 3 * buckets.size) {
            val next = Array(2 * buckets.size) { mutableListOf<Int>() }
            for (chain in buckets)
                for (stored in chain) next[stored % next.size].add(stored)
            buckets = next
        }
        buckets[key % buckets.size].add(key)
        count++
    }
    for ((i, chain) in buckets.withIndex()) {
        if (chain.isNotEmpty()) println("bucket $i: ${chain.joinToString(" ")}")
    }
    println(10 in buckets[10 % buckets.size])
}
```

插入前重新取 `buckets.size`。若沿用扩容前的桶号，14 就会被错误地放进桶 2。

## 容易混淆

- **冲突不是键相等**：2 与 6 同桶，但 `2 != 6`。
- **扩容不是原封不动搬桶**：6 从桶 2 移到桶 6，必须重新算索引。
- **平均/期望 O(1) 不是最坏 O(1)**：若键都进同一桶，桶内查找线性增长。
- **拉链法和开放寻址法不是同一套规则**：本课只实现拉链法，后者需要探测空槽并处理删除标记等问题。

## 选择题

桶下标为键对桶数取余，四桶表里键 6 在桶 2。扩容到八桶后，不重新散列而直接按新规则查找 6，会有什么风险？

- A. 没有风险，`6 mod 8` 仍是 2
- B. 查找会去桶 6，而旧键还留在桶 2，产生错误的未命中
- C. 6 会自动变成键 2
- D. 扩容必然删除所有冲突键

**答案：B。** 新桶索引是 `6 mod 8=6`，所以必须把已有键按新容量重排。A 算错取模；C、D 不属于扩容行为。

## 开放题

拉链法怎样处理哈希冲突，负载因子和扩容又怎样影响查找与插入的成本？

## 面试追问

**负载因子是 0.5，能保证每个桶最多只有一个键吗？** 不能。4 个键分到 8 个桶，平均每桶 0.5 个键。课里的键 2 和 10 同在桶 2，6 和 14 同在桶 6。若换成 2、10、18、26，负载因子不变，4 个键却都在桶 2。

**扩容时为什么不能直接在原数组末尾补几个空桶？** 桶数变了，按新规则算出的下标也可能改变。原来 `6 % 4 = 2`，扩容后 `6 % 8 = 6`。若让键 6 留在桶 2，按新规则去桶 6 查找就会漏掉它。需要按新桶数重新确定每个键的位置。

## 参考资料

- [Princeton Algorithms：Hash Tables、拉链法与负载因子](https://algs4.cs.princeton.edu/34hash/)
