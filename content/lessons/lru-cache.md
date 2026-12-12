---
slug: "lru-cache"
title: "LRU 缓存为什么要更新命中顺序"
description: "对比访问序列 A B C A D 的 LRU 与 FIFO，理解哈希索引、双向链表和淘汰边界。"
subject: "数据结构与算法"
order: 209
minutes: 20
lab: "workbench"
objectives: ["手算最近最少使用淘汰", "解释 O(1) 实现的两个结构", "区分 LRU 与先进先出"]
prerequisites: ["array-linked-list"]
---

# 命中也会改变 LRU 的状态

## 面试回答

最近最少使用（Least Recently Used，LRU）缓存在容量不足时淘汰最长时间没有被访问的项。标准实现用哈希表定位节点，用双向链表维护访问顺序：读命中或更新已有键都把节点移动到最近使用端；插入新键超容量时删除另一端。哈希表平均 O(1)，已知节点的链表摘除与插入 O(1)，因此 get/put 平均 O(1)，空间 O(capacity)。先进先出（First In, First Out，FIFO）只看进入顺序，命中不会刷新。

## 用同一个序列区别两种策略

容量 3，下面队列从左到右表示“最早淘汰 → 最新”。

| 访问 | LRU | FIFO |
| --- | --- | --- |
| A | A | A |
| B | A B | A B |
| C | A B C | A B C |
| A（命中） | B C A | A B C |
| D | C A D，淘汰 B | B C D，淘汰 A |

不移动命中项，写出来的就不是 LRU。链表保存顺序，哈希表存 key→节点；如果只有链表，每次找节点 O(n)。如果只有普通哈希表，没有额外顺序记录就不知道该淘汰谁。

## put 的边界比 get 更容易漏

更新已存在键应替换值并刷新顺序，不能增加缓存大小。删除节点后也必须删除哈希表中的索引，避免指向无效节点。容量为 0 时可约定永不保存，或构造时拒绝；接口必须明确。LRU 只是局部性启发式，顺序扫描大量新键仍可能把热点全冲掉；不等于“保证命中率最高”。多线程还需保护哈希表与链表的一致性，不能仅给其中一个结构加锁。

## 多语言示例

从已装满的 `A B C` 出发，执行表格的最后两次访问。第一行预期输出 `B C A`，命中 A 后把它移到末尾。第二行预期输出 `C A D`，新键 D 到来，淘汰排在最前的 B。

示例只演示顺序变化，已知命中的 A 在首位，并且 D 尚未缓存。想验证 FIFO 的结果？跳过第一次刷新，再执行同样的淘汰操作，第二行就会变成 `B C D`。数组搬移最坏要 O(n) 时间，面试要求平均 O(1) 时还需要解释如何定位和移动节点。

### C

```c
#include <stdio.h>

void hit(char *q, int n, int i) {
    char key = q[i];
    for (int j = i; j + 1 < n; ++j) q[j] = q[j + 1];
    q[n - 1] = key;
}

int main(void) {
    char q[] = {'A', 'B', 'C'};
    hit(q, 3, 0);
    printf("%c %c %c\n", q[0], q[1], q[2]);
    for (int j = 0; j < 2; ++j) q[j] = q[j + 1];
    q[2] = 'D';
    printf("%c %c %c\n", q[0], q[1], q[2]);
    return 0;
}
```

`hit` 要求 `0 ≤ i < n`，数组有 n 个有效元素。先保存被命中的键再搬移，否则第一个赋值就会覆盖 A。

### C++

```cpp
#include <iostream>
#include <list>

void hit(std::list<char>& q, std::list<char>::iterator node) {
    q.splice(q.end(), q, node);
}

int main() {
    std::list<char> q{'A', 'B', 'C'};
    auto show = [&q] {
        for (char key : q) std::cout << key << ' ';
        std::cout << '\n';
    };
    hit(q, q.begin());
    show();
    q.pop_front();
    q.push_back('D');
    show();
}
```

`node` 必须指向 `q` 中的一个元素。已知位置时，单节点 `splice` 用常数时间调整链接。一般场景可以用哈希表保存每个键对应的迭代器。打印全部元素仍需扫描整条链表。

### Python 3

```python
from collections import OrderedDict

q = OrderedDict.fromkeys("ABC")
q.move_to_end("A")
print(*q)
q.popitem(last=False)
q["D"] = None
print(*q)
```

`move_to_end` 刷新命中顺序，`popitem(last=False)` 弹出最早的键值对。这里只观察键的先后，因此值都设为 `None`。

### Rust

```rust
fn hit(q: &mut Vec<char>, i: usize) {
    let key = q.remove(i);
    q.push(key);
}

fn main() {
    let mut q = vec!['A', 'B', 'C'];
    hit(&mut q, 0);
    println!("{} {} {}", q[0], q[1], q[2]);
    q.remove(0);
    q.push('D');
    println!("{} {} {}", q[0], q[1], q[2]);
}
```

`i` 必须是有效下标。`remove` 保留其余元素的相对顺序，删除首项需要搬移后面所有元素。

### Zig

```zig
const std = @import("std");

fn hit(q: []u8, i: usize) void {
    const key = q[i];
    var j = i;
    while (j + 1 < q.len) : (j += 1) q[j] = q[j + 1];
    q[q.len - 1] = key;
}

pub fn main() void {
    var q = [_]u8{ 'A', 'B', 'C' };
    hit(&q, 0);
    std.debug.print("{c} {c} {c}\n", .{ q[0], q[1], q[2] });
    for (0..q.len - 1) |i| q[i] = q[i + 1];
    q[q.len - 1] = 'D';
    std.debug.print("{c} {c} {c}\n", .{ q[0], q[1], q[2] });
}
```

在 Zig 0.15.2 中，`hit` 接受可变切片，要求 `i < q.len`。容量固定，插入 D 时复用原数组的最后一格。

### Java

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static void hit(List<Character> q, int i) {
        Character key = q.remove(i);
        q.add(key);
    }

    public static void main(String[] args) {
        List<Character> q = new ArrayList<>(List.of('A', 'B', 'C'));
        hit(q, 0);
        System.out.printf("%c %c %c%n", q.get(0), q.get(1), q.get(2));
        q.remove(0);
        q.add('D');
        System.out.printf("%c %c %c%n", q.get(0), q.get(1), q.get(2));
    }
}
```

`remove(0)` 按下标删除，`ArrayList` 要把后续元素向前移。实现完整缓存时也可以考虑支持访问顺序的 `LinkedHashMap`。

### Kotlin

```kotlin
fun hit(q: MutableList<Char>, i: Int) {
    val key = q.removeAt(i)
    q.add(key)
}

fun main() {
    val q = arrayListOf('A', 'B', 'C')
    hit(q, 0)
    println(q.joinToString(" "))
    q.removeAt(0)
    q.add('D')
    println(q.joinToString(" "))
}
```

`removeAt(i)` 返回刚刚移除的键。把它追加到末尾后，键的总数保持不变。

## 选择题

容量 3，访问 A、B、C、A、D 后 LRU 淘汰谁？

A. A

B. B

C. C

D. D

**答案：B。** 第二次访问 A 已刷新它；B 成为最久未用。A 是此序列 FIFO 的淘汰结果；C 比 B 新；D 是刚插入的键。

## 开放题

容量固定的 LRU 缓存如何决定淘汰哪一项，怎样设计数据结构让读取和写入都达到平均常数时间？

## 面试追问

**容量为 3 的 LRU 里，从最久未用到最新依次是 A、B、C。更新 B 的值，再插入 D，最终还剩哪些键？** 更新时把原来的 B 移到末尾，得到 `A C B`。此时没有新增键，无需淘汰。插入 D 才会挤掉 A，剩下 `C B D`。

**为什么哈希表中只保存键和值，还不足以让 LRU 平均用 O(1) 时间刷新顺序？** 找到值以后，仍要找到它在链表里的位置。若沿链表逐个比对，最坏要扫描整条链。把键映射到节点，就能沿节点的前后指针直接把它摘下，再接到尾端。

## 参考

- [Python OrderedDict 与 LRU 相关操作](https://docs.python.org/3/library/collections.html#ordereddict-objects)
