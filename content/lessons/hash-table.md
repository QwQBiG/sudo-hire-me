---
slug: "hash-table"
title: "哈希表与冲突"
subject: "数据结构与算法"
description: "从五个桶中的键值查找出发，理解冲突、键相等和平均常数时间的条件。"
order: 48
minutes: 15
lab: "hash"
objectives: ["解释哈希定位与键比较各自的作用", "跟踪链地址法中的插入和查找", "说明负载因子、扩容和复杂度前提"]
prerequisites: ["array-linked-list", "complexity"]
---

# 哈希表与冲突

## 面试回答

哈希表（Hash Table）利用哈希函数（Hash Function）把键映射到有限的存储位置，以支持快速插入、查找和删除。不同键可能映射到同一位置，这叫哈希冲突（Hash Collision），必须用链地址法（Separate Chaining）或开放寻址法（Open Addressing）等方式处理。定位后仍要按键的相等规则确认目标。在散列分布合理、负载因子（Load Factor）受控，并把哈希和比较视为常数成本时，操作通常具有期望 O(1) 成本，不能说成无条件的最坏 O(1)。扩容还可能增加单次插入成本。

## 从零理解

假设要根据学号查询姓名，学号是键（Key），姓名是值（Value）。哈希表先根据键计算应去哪里找，再在候选位置确认完整的键。

| 术语 | 含义 |
| --- | --- |
| 哈希函数 | 把键转换为用于定位的哈希值或桶位置 |
| 桶（Bucket） | 收纳映射到同一位置的数据的逻辑位置 |
| 哈希冲突 | 不同键映射到同一位置 |
| 负载因子 | 元素数量与桶数量的比值，常记作 α |

实际实现常先算哈希码（Hash Code），再根据容量选择桶。本课直接用一个简单函数算桶下标，以便观察冲突，不把它推荐为适合所有输入的生产哈希函数。

如果可能的键远多于桶，不同键落到同一桶是正常现象。哈希表并不靠“永远不冲突”来保证正确性，而是必须在发生冲突时仍能区分键。

## 两类处理冲突的方法

链地址法为每个桶维护一组条目，例如链表。一个桶里可以保存多个不同键，查找时逐个比较。

开放寻址法把条目放在表内；候选位置被占用时，按约定的探查规则寻找其他位置。查找和删除也必须遵守同一套规则，不能只随便找个空格放进去。

下面只推演链地址法。表格中的条目按插入顺序展示，便于核对比较次数，不代表所有库都采用这个顺序。[Open Data Structures：哈希表](https://opendatastructures.org/newhtml/ods/latex/hashing.html)

## 逐步推演

### 第一步：确定桶数量和定位规则

表中有 5 个桶，下标为 `0..4`，初始都为空。键限定为非负整数，采用 `h(k) = k % 5`，其中 `%` 在本例表示除以 5 的余数。

| 键 | 计算 | 桶下标 |
| --- | --- | --- |
| 12 | `12 % 5` | 2 |
| 7 | `7 % 5` | 2 |
| 9 | `9 % 5` | 4 |

12 和 7 不是同一个键，却映射到同一个桶。只知道桶下标 2，无法确定要找的是哪一个键。

### 第二步：插入第一个条目

插入键值对 `(12, "Lin")`。先计算桶下标 2，再确认桶中还没有键 12，最后加入条目。

```text
桶 0：空
桶 1：空
桶 2：(12, "Lin")
桶 3：空
桶 4：空
```

当前有 1 个条目，负载因子为 `1 / 5 = 0.2`。桶数与条目数不是同一个量。

### 第三步：保留发生冲突的不同键

继续插入 `(7, "Wu")` 和 `(9, "Xu")`。

```text
桶 0：空
桶 1：空
桶 2：(12, "Lin") → (7, "Wu")
桶 3：空
桶 4：(9, "Xu")
```

插入 7 时，虽然桶 2 已经有条目，但键 7 与键 12 不相等，因此不能覆盖原条目。当前有 3 个条目，负载因子为 `3 / 5 = 0.6`。

如果再次写入键 7，在本课采用的映射接口语义中应更新它对应的值，条目数仍是 3。这与“插入另一个冲突键”不同。

### 第四步：命中同一桶还不等于查找成功

查询键 7，先算 `7 % 5 = 2`，再检查桶内的键。

| 比较对象 | 结果 | 下一步 |
| --- | --- | --- |
| 12 与 7 | 不相等 | 继续检查 |
| 7 与 7 | 相等 | 返回 `"Wu"` |

查询键 17 也会进入桶 2，但与 12、7 都不相等，遍历结束后应返回“未找到”。不能因为桶非空就返回桶里的任意一个值。

### 第五步：容量改变后重新确定位置

为了演示扩容，把桶数量从 5 改为 10，同时把定位规则改为 `h(k) = k % 10`。

| 键 | 原桶下标 | 新桶下标 |
| --- | --- | --- |
| 12 | 2 | 2 |
| 7 | 2 | 7 |
| 9 | 4 | 9 |

需要按新规则组织已有条目，而不是只在旧桶数组后增加空位。新负载因子为 `3 / 10 = 0.3`。本例主动扩容只为展示过程，不是在规定 α 达到 0.6 就必须扩容。

## 冲突与重新散列实验

实验初始包含 `(12, "Lin")、(7, "Wu")、(9, "Xu")`。键限定为 0 到 999 的整数，最多存储 10 个不同键。写入 17 时，它在 5 桶模型中与 12、7 冲突，但三条记录应全部保留；再写入键 7 则只更新其值。

查找结果同时显示桶内实际比较次数。桶数从 5 改为 10 时，已有键全部重新计算余数；12 位于桶 2，7 与 17 位于桶 7。可见扩容能改变分布，但不保证所有冲突都消失。这里手动改变容量只用于观察，不规定生产实现的自动扩容阈值。

## 多语言示例

按顺序插入 `(12, "Lin")`、`(7, "Wu")`、`(9, "Xu")`，在 5 个桶里查 7 和 17。再把已有条目迁移到 10 个桶，重新查 7。输出依次列出桶号、目标键、结果和实际比较次数。

```text
bucket 2, key 7: Wu (2)
bucket 2, key 17: missing (2)
bucket 7, key 7: Wu (1)
```

每个桶用一个小序列按插入顺序存储条目。`put` 遇到相同键时直接改值，遇到不同键则继续查，查完整桶仍没找到才追加。扩容时已知旧键唯一，可以根据新桶号直接追加，省掉重复查重。例子只用非负整数键、正数个桶，C 和 Zig 为每个桶预留了能装下全部 3 条记录的空间。

### C

```c
#include <assert.h>
#include <stdio.h>

typedef struct { int key; const char *name; } Entry;
typedef struct { Entry items[3]; int size; } Bucket;

void append(Bucket *b, Entry e) {
    assert(b->size < 3);
    b->items[b->size++] = e;
}

void put(Bucket table[], int count, int key, const char *name) {
    Bucket *b = &table[key % count];
    for (int i = 0; i < b->size; ++i) {
        if (b->items[i].key == key) {
            b->items[i].name = name;
            return;
        }
    }
    append(b, (Entry){key, name});
}

void lookup(const Bucket table[], int count, int key) {
    int index = key % count;
    const Bucket *b = &table[index];
    int checks = 0;
    const char *result = "missing";
    for (int i = 0; i < b->size; ++i) {
        ++checks;
        if (b->items[i].key == key) {
            result = b->items[i].name;
            break;
        }
    }
    printf("bucket %d, key %d: %s (%d)\n", index, key, result, checks);
}

int main(void) {
    Bucket table[5] = {0}, larger[10] = {0};
    put(table, 5, 12, "Lin");
    put(table, 5, 7, "Wu");
    put(table, 5, 9, "Xu");
    lookup(table, 5, 7);
    lookup(table, 5, 17);

    for (int i = 0; i < 5; ++i) {
        for (int j = 0; j < table[i].size; ++j) {
            Entry e = table[i].items[j];
            append(&larger[e.key % 10], e);
        }
    }
    lookup(larger, 10, 7);
    return 0;
}
```

### C++

```cpp
#include <iostream>
#include <string>
#include <vector>

struct Entry { std::size_t key; std::string name; };
using Table = std::vector<std::vector<Entry>>;

void put(Table& table, std::size_t key, const std::string& name) {
    auto& bucket = table[key % table.size()];
    for (auto& item : bucket) {
        if (item.key == key) {
            item.name = name;
            return;
        }
    }
    bucket.push_back({key, name});
}

void lookup(const Table& table, std::size_t key) {
    std::size_t index = key % table.size(), checks = 0;
    std::string result = "missing";
    for (const auto& item : table[index]) {
        ++checks;
        if (item.key == key) {
            result = item.name;
            break;
        }
    }
    std::cout << "bucket " << index << ", key " << key
              << ": " << result << " (" << checks << ")\n";
}

int main() {
    Table table(5);
    put(table, 12, "Lin");
    put(table, 7, "Wu");
    put(table, 9, "Xu");
    lookup(table, 7);
    lookup(table, 17);

    Table larger(10);
    for (const auto& bucket : table)
        for (const auto& item : bucket)
            larger[item.key % larger.size()].push_back(item);
    lookup(larger, 7);
}
```

### Python 3

```python
def put(table, key, name):
    bucket = table[key % len(table)]
    for i, (old_key, _) in enumerate(bucket):
        if old_key == key:
            bucket[i] = (key, name)
            return
    bucket.append((key, name))

def lookup(table, key):
    index = key % len(table)
    checks = 0
    result = "missing"
    for old_key, name in table[index]:
        checks += 1
        if old_key == key:
            result = name
            break
    print(f"bucket {index}, key {key}: {result} ({checks})")

table = [[] for _ in range(5)]
put(table, 12, "Lin")
put(table, 7, "Wu")
put(table, 9, "Xu")
lookup(table, 7)
lookup(table, 17)

larger = [[] for _ in range(10)]
for bucket in table:
    for key, name in bucket:
        larger[key % len(larger)].append((key, name))
lookup(larger, 7)
```

这里要创建 5 个独立列表。若写成 `[[]] * 5`，每个桶都引用同一个列表，向桶 2 追加的条目也会出现在其他桶里。

### Rust

```rust
type Entry = (usize, &'static str);

fn put(table: &mut [Vec<Entry>], key: usize, name: &'static str) {
    let index = key % table.len();
    let bucket = &mut table[index];
    for (old_key, value) in bucket.iter_mut() {
        if *old_key == key {
            *value = name;
            return;
        }
    }
    bucket.push((key, name));
}

fn lookup(table: &[Vec<Entry>], key: usize) {
    let index = key % table.len();
    let mut checks = 0;
    let mut result = "missing";
    for &(old_key, name) in &table[index] {
        checks += 1;
        if old_key == key {
            result = name;
            break;
        }
    }
    println!("bucket {index}, key {key}: {result} ({checks})");
}

fn main() {
    let mut table = vec![Vec::new(); 5];
    put(&mut table, 12, "Lin");
    put(&mut table, 7, "Wu");
    put(&mut table, 9, "Xu");
    lookup(&table, 7);
    lookup(&table, 17);

    let mut larger = vec![Vec::new(); 10];
    for bucket in table {
        for (key, name) in bucket {
            let index = key % larger.len();
            larger[index].push((key, name));
        }
    }
    lookup(&larger, 7);
}
```

### Zig

```zig
const std = @import("std");
const Entry = struct { key: usize, name: []const u8 };
const Bucket = struct {
    items: [3]Entry = undefined,
    size: usize = 0,

    fn append(self: *Bucket, item: Entry) void {
        std.debug.assert(self.size < self.items.len);
        self.items[self.size] = item;
        self.size += 1;
    }
};

fn put(table: []Bucket, key: usize, name: []const u8) void {
    const b = &table[key % table.len];
    for (b.items[0..b.size]) |*item| {
        if (item.key == key) {
            item.name = name;
            return;
        }
    }
    b.append(.{ .key = key, .name = name });
}

fn lookup(table: []const Bucket, key: usize) void {
    const index = key % table.len;
    const b = &table[index];
    var checks: usize = 0;
    var result: []const u8 = "missing";
    for (b.items[0..b.size]) |item| {
        checks += 1;
        if (item.key == key) {
            result = item.name;
            break;
        }
    }
    std.debug.print("bucket {d}, key {d}: {s} ({d})\n", .{ index, key, result, checks });
}

pub fn main() void {
    var table = [_]Bucket{.{}} ** 5;
    put(&table, 12, "Lin");
    put(&table, 7, "Wu");
    put(&table, 9, "Xu");
    lookup(&table, 7);
    lookup(&table, 17);

    var larger = [_]Bucket{.{}} ** 10;
    for (&table) |*b| {
        for (b.items[0..b.size]) |item| larger[item.key % larger.len].append(item);
    }
    lookup(&larger, 7);
}
```

### Java

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static class Entry {
        final int key;
        String name;

        Entry(int key, String name) {
            this.key = key;
            this.name = name;
        }
    }

    static List<List<Entry>> emptyTable(int count) {
        List<List<Entry>> table = new ArrayList<>();
        for (int i = 0; i < count; i++) table.add(new ArrayList<>());
        return table;
    }

    static void put(List<List<Entry>> table, int key, String name) {
        List<Entry> bucket = table.get(key % table.size());
        for (Entry item : bucket) {
            if (item.key == key) {
                item.name = name;
                return;
            }
        }
        bucket.add(new Entry(key, name));
    }

    static void lookup(List<List<Entry>> table, int key) {
        int index = key % table.size();
        int checks = 0;
        String result = "missing";
        for (Entry item : table.get(index)) {
            checks++;
            if (item.key == key) {
                result = item.name;
                break;
            }
        }
        System.out.printf("bucket %d, key %d: %s (%d)%n", index, key, result, checks);
    }

    public static void main(String[] args) {
        List<List<Entry>> table = emptyTable(5);
        put(table, 12, "Lin");
        put(table, 7, "Wu");
        put(table, 9, "Xu");
        lookup(table, 7);
        lookup(table, 17);

        List<List<Entry>> larger = emptyTable(10);
        for (List<Entry> bucket : table) {
            for (Entry item : bucket) larger.get(item.key % larger.size()).add(item);
        }
        lookup(larger, 7);
    }
}
```

### Kotlin

```kotlin
data class Entry(val key: Int, var name: String)
typealias Table = List<MutableList<Entry>>

fun put(table: Table, key: Int, name: String) {
    val bucket = table[key % table.size]
    for (item in bucket) {
        if (item.key == key) {
            item.name = name
            return
        }
    }
    bucket.add(Entry(key, name))
}

fun lookup(table: Table, key: Int) {
    val index = key % table.size
    var checks = 0
    var result = "missing"
    for (item in table[index]) {
        checks++
        if (item.key == key) {
            result = item.name
            break
        }
    }
    println("bucket $index, key $key: $result ($checks)")
}

fun main() {
    val table = List(5) { mutableListOf<Entry>() }
    put(table, 12, "Lin")
    put(table, 7, "Wu")
    put(table, 9, "Xu")
    lookup(table, 7)
    lookup(table, 17)

    val larger = List(10) { mutableListOf<Entry>() }
    for (bucket in table) {
        for (item in bucket) larger[item.key % larger.size].add(item)
    }
    lookup(larger, 7)
}
```

## 为什么不能无条件说 O(1)

链地址法查找的成本取决于目标桶有多长。在散列分布假设合理、负载因子有界的条件下，期望检查的条目数可保持常数量级；若 n 个键全挤进同一条链，某次查找仍可能需要 O(n) 次比较。

扩容要重新组织已有条目，单次操作可能是 O(n)。采用合适增长策略时，可把这部分成本摊还到一系列插入中。

键本身的成本也不能遗漏：长字符串计算哈希值可能要读取多个字符，键比较也未必是 O(1)。常数时间结论通常隐含对这些操作的成本约定。[Java HashMap 性能说明](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)

## 常见误区

- **“哈希值相同，键就相等。”** 相等键应符合相同哈希的约定，但不同键也可能冲突。
- **“冲突意味着哈希表出错。”** 冲突本身正常，错误是没有正确区分冲突键。
- **“哈希函数就是加密算法。”** 数据结构中的散列主要服务定位；安全哈希还有不同要求。
- **“扩容后原位置都保持不变。”** 容量参与定位时，已有条目可能需要重新安排。
- **“哈希表天然保证遍历有序。”** 是否有序取决于容器的接口和额外机制，不能由哈希定位本身推出。

## 选择题

哈希表采用链地址法，桶下标为 `key mod 5`。已经存入 `(12, "Lin")`，再插入 `(7, "Wu")` 时应该怎样处理？

- A. 直接覆盖键 12，因为二者桶下标相同
- B. 保留两个条目，在桶 2 内按完整键区分
- C. 拒绝插入，因为哈希表不允许冲突
- D. 把键 7 改成 8，避免冲突

**答案：B。** 桶相同只表示候选位置相同，不表示键相等。链地址法允许一个桶保存多个不同键。A 丢失已有映射，C 把冲突误当成非法输入，D 擅自改变了用户提供的键。

## 开放题

哈希表怎样定位一个键、处理冲突，查找在什么条件下可以达到期望 O(1)？

## 面试追问

**如果改用线性探测，删除一个键时能直接把槽位清空吗？** 假设 12 和 7 都映射到槽 2，先插入的 12 占了槽 2，7 顺延到槽 3。若删除 12 后把槽 2 标成“从未使用”，查找 7 就会在这里提前停止。可以给槽 2 留下“已删除”标记，提示查找继续向后探测。

**把桶数增大很多，就能消除冲突吗？** 更多桶要占用更多内存，能否分散键还要看哈希函数。比如用键对桶数取余，键 12 和 22 在 5 个桶时都落到桶 2，扩到 10 个桶后仍在桶 2。判断查找快慢，还得看键在各桶里实际怎么分布。

## 参考资料

- [Open Data Structures：链地址法、探查与复杂度](https://opendatastructures.org/newhtml/ods/latex/hashing.html)
- [Java 官方文档：HashMap、负载因子与性能前提](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)
