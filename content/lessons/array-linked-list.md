---
slug: "array-linked-list"
title: "数组与链表"
subject: "数据结构与算法"
description: "把同一次插入拆成搬移元素和修改链接，理解两种存储结构的真实代价。"
order: 44
minutes: 15
lab: "sequence"
objectives: ["说明连续存储与链接存储的区别", "跟踪数组和链表的插入过程", "带着位置是否已知的前提比较复杂度"]
prerequisites: ["memory-units", "complexity"]
---

# 数组与链表

## 面试回答

数组（Array）把等大小的元素槽位连续存储，可以用起始地址和下标直接计算位置，因此下标访问通常是 O(1)。单链表（Singly Linked List）通过节点中的后继链接组织顺序，按下标查找通常需要 O(n) 遍历。数组中间插入一般要移动后续元素，最坏要移动 O(n) 个元素。单链表在已知前驱节点时，可以用 O(1) 次链接修改完成插入。不能省略查找位置的成本，也不能把链表插入无条件说成 O(1)。选择时还要考虑额外指针、内存分配与缓存局部性。

## 从零理解

两种结构都能表达有顺序的数据，例如 `10、20、30`。区别在于顺序怎样保存在内存中。

连续数组的顺序来自位置：元素 `a[i + 1]` 的槽位紧跟 `a[i]`。单链表的顺序来自链接：一个节点（Node）保存数据和 `next`，后者指向下一个节点。

```text
数组：下标       0     1     2
      元素     [10]  [20]  [30]

链表：head → A(10) → B(20) → C(30) → null
```

`head` 保存首节点的引用；`null` 表示没有后继。A、B、C 只是方便讲解的节点名称，不是连续的物理地址。

如果数组存的是对象引用，连续的是引用槽位，不保证这些引用指向的对象也相邻。这里讨论的是连续数组模型，不把任何语言所有被称为“数组”的容器都直接视为相同实现。

## 为什么访问成本不同

若每个数组元素槽位占 s 字节，下标 i 的地址就是 `base + i × s`，不需要先访问前面的所有元素。

单链表通常不能根据 head 直接算出第 i 个节点在哪里。必须依次读取 `next`，经过前面的节点后才能到达目标。

| 操作 | 连续数组 | 只有 head 的单链表 |
| --- | --- | --- |
| 按下标访问第 i 项 | O(1) | O(i + 1)，最坏 O(n) |
| 查找某个未知位置的值 | 最坏 O(n) | 最坏 O(n) |
| 在开头插入 | 一般 O(n) 搬移 | O(1) 链接修改 |
| 已知前驱后插入一个节点 | 一般 O(n) 搬移 | O(1) 链接修改 |

表中假设元素读写或移动为常数成本，数组已有足够容量；链表插入的链接复杂度不包含任意复杂的分配器内部成本。

## 逐步推演

### 第一步：明确相同目标和初始状态

在 `10、20、30` 的 10 与 20 之间插入 15。数组容量为 4，当前长度为 3。链表的前驱节点 A 已经给定，不再额外搜索。

| 结构 | 初始状态 |
| --- | --- |
| 数组 | `[10, 20, 30, 空]`，长度 3 |
| 单链表 | `head → A(10) → B(20) → C(30) → null` |

两种结构的目标逻辑序列都是 `10、15、20、30`，但维护顺序的动作不同。

### 第二步：数组从后向前腾出槽位

先把下标 2 的 30 移到下标 3，再把下标 1 的 20 移到下标 2。

| 操作 | 槽位 0 | 槽位 1 | 槽位 2 | 槽位 3 |
| --- | --- | --- | --- | --- |
| 初始 | 10 | 20 | 30 | 空 |
| `a[3] = a[2]` | 10 | 20 | 30 | 30 |
| `a[2] = a[1]` | 10 | 20 | 20 | 30 |
| `a[1] = 15` | 10 | 15 | 20 | 30 |

最后把长度更新为 4。中间出现的重复值是搬移过程中的暂存状态，不是最终结果。

如果先执行 `a[2] = a[1]`，原来的 30 会被覆盖，后面再从下标 2 复制就只能拿到 20。因此这里要从后向前搬移。

### 第三步：链表先接后继，再接前驱

分配新节点 N，保存 15。先令 `N.next = A.next`，再令 `A.next = N`。

```text
初始：A → B → C → null，N 尚未接入
一：  A → B → C → null，N → B
二：  A → N → B → C → null
```

第一步保存通向 B 的路径，第二步把 N 接到 A 后面。B、C 不需要改变其数据或移动位置。

若反过来先改 `A.next = N`，再写 `N.next = A.next`，N 就会指向自己；这说明指针修改顺序也是正确性的一部分。

### 第四步：把操作次数放回前提中

本例数组移动 2 个旧元素，再写入 15；如果在长度 n 的数组开头插入，通常要移动 n 个元素。

链表在已经拿到 A 的前提下，只修改常数个链接。但如果输入是“找到值为 10 的节点后插入”，仍要先遍历寻找它，最坏 O(n)。

| 问题给定的条件 | 链表插入相关成本 |
| --- | --- |
| 已知合法前驱节点 | O(1) 次链接操作 |
| 只有 head 和目标值 | 最坏 O(n) 查找，再 O(1) 次链接操作 |

这两种题目的答案不矛盾，因为它们给定的输入条件不同。

## 两种插入实验

实验固定原序列为 `10、20、30`，新值为 15；可分别观察下标 0、1、2、3 处的插入。数组容量为 4，搬移从后向前进行；已有元素移动完毕，再写入 15。链表则先让 `N.next` 保存原后继，再让前驱链接指向 N。

头部插入没有普通前驱节点，因此第二次修改的是 `head = N`。尾部插入让 `N.next = null`，数组此时不需要搬移旧元素。两边最终逻辑顺序相同，数据的存储方式和维护顺序的动作不同；实验不把节点名称当成连续内存地址。

## 多语言示例

把 15 插在 10 和 20 之间。数组有 4 个槽位，只有前 `n = 3` 个有效，插入位置是下标 1。单链表已知前驱 `head`。两段插入逻辑之后都从头打印，预期输出如下。

```text
array: 10 15 20 30
list: 10 15 20 30
```

数组先把 30、20 各右移一格，最后填入 15。若改成通用插入函数，写入前要确认 `0 ≤ pos ≤ n` 且 `n < 容量`。链表中打印整个结果要走一遍所有节点，这部分耗时不计入已知前驱时的插入成本。

### C

```c
#include <stdio.h>

typedef struct Node {
    int value;
    struct Node *next;
} Node;

int main(void) {
    int a[4] = {10, 20, 30};
    int n = 3, pos = 1;
    for (int i = n; i > pos; --i) a[i] = a[i - 1];
    a[pos] = 15;
    ++n;

    Node last = {30, NULL}, middle = {20, &last}, head = {10, &middle};
    Node added = {15, head.next};
    head.next = &added;

    printf("array:");
    for (int i = 0; i < n; ++i) printf(" %d", a[i]);
    printf("\nlist:");
    for (Node *p = &head; p != NULL; p = p->next) printf(" %d", p->value);
    putchar('\n');
    return 0;
}
```

### C++

```cpp
#include <iostream>

struct Node {
    int value;
    Node* next;
};

int main() {
    int a[4] = {10, 20, 30};
    int n = 3, pos = 1;
    for (int i = n; i > pos; --i) a[i] = a[i - 1];
    a[pos] = 15;
    ++n;

    Node last{30, nullptr}, middle{20, &last}, head{10, &middle};
    Node added{15, head.next};
    head.next = &added;

    std::cout << "array:";
    for (int i = 0; i < n; ++i) std::cout << ' ' << a[i];
    std::cout << "\nlist:";
    for (Node* p = &head; p; p = p->next) std::cout << ' ' << p->value;
    std::cout << '\n';
}
```

### Python 3

```python
class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

a = [10, 20, 30, None]
n, pos = 3, 1
for i in range(n, pos, -1):
    a[i] = a[i - 1]
a[pos] = 15
n += 1

head = Node(10, Node(20, Node(30)))
added = Node(15, head.next)
head.next = added

print("array:", *a[:n])
print("list:", end="")
p = head
while p is not None:
    print(f" {p.value}", end="")
    p = p.next
print()
```

### Rust

```rust
struct Node {
    value: i32,
    next: Option<Box<Node>>,
}

fn main() {
    let mut a = [10, 20, 30, 0];
    let mut n = 3;
    let pos = 1;
    for i in (pos..n).rev() {
        a[i + 1] = a[i];
    }
    a[pos] = 15;
    n += 1;

    let last = Node { value: 30, next: None };
    let middle = Node { value: 20, next: Some(Box::new(last)) };
    let mut head = Node { value: 10, next: Some(Box::new(middle)) };
    let added = Node { value: 15, next: head.next.take() };
    head.next = Some(Box::new(added));

    print!("array:");
    for x in &a[..n] { print!(" {x}"); }
    print!("\nlist:");
    let mut current = Some(&head);
    while let Some(node) = current {
        print!(" {}", node.value);
        current = node.next.as_deref();
    }
    println!();
}
```

`head.next.take()` 取走旧后继并在原位置留下 `None`，旧链的所有权随即转给新节点。接回新节点后，仍然只有一条链持有 20 和 30。

### Zig

```zig
const std = @import("std");
const Node = struct { value: i32, next: ?*Node = null };

pub fn main() void {
    var a = [_]i32{ 10, 20, 30, 0 };
    var n: usize = 3;
    const pos = 1;
    var i = n;
    while (i > pos) : (i -= 1) a[i] = a[i - 1];
    a[pos] = 15;
    n += 1;

    var last = Node{ .value = 30 };
    var middle = Node{ .value = 20, .next = &last };
    var head = Node{ .value = 10, .next = &middle };
    var added = Node{ .value = 15, .next = head.next };
    head.next = &added;

    std.debug.print("array:", .{});
    for (a[0..n]) |x| std.debug.print(" {d}", .{x});
    std.debug.print("\nlist:", .{});
    var current: ?*Node = &head;
    while (current) |node| {
        std.debug.print(" {d}", .{node.value});
        current = node.next;
    }
    std.debug.print("\n", .{});
}
```

### Java

```java
public class Main {
    static class Node {
        final int value;
        Node next;

        Node(int value, Node next) {
            this.value = value;
            this.next = next;
        }
    }

    public static void main(String[] args) {
        int[] a = {10, 20, 30, 0};
        int n = 3, pos = 1;
        for (int i = n; i > pos; i--) a[i] = a[i - 1];
        a[pos] = 15;
        n++;

        Node head = new Node(10, new Node(20, new Node(30, null)));
        Node added = new Node(15, head.next);
        head.next = added;

        System.out.print("array:");
        for (int i = 0; i < n; i++) System.out.print(" " + a[i]);
        System.out.print("\nlist:");
        for (Node p = head; p != null; p = p.next) System.out.print(" " + p.value);
        System.out.println();
    }
}
```

### Kotlin

```kotlin
class Node(val value: Int, var next: Node? = null)

fun main() {
    val a = intArrayOf(10, 20, 30, 0)
    var n = 3
    val pos = 1
    for (i in n downTo pos + 1) a[i] = a[i - 1]
    a[pos] = 15
    n++

    val head = Node(10, Node(20, Node(30)))
    val added = Node(15, head.next)
    head.next = added

    print("array:")
    for (i in 0 until n) print(" " + a[i])
    print("\nlist:")
    var p: Node? = head
    while (p != null) {
        print(" " + p.value)
        p = p.next
    }
    println()
}
```

## 扩容与删除还要注意什么

动态数组（Dynamic Array）可在容量不足时申请更大空间并搬移元素。采用合适的几何增长策略时，末尾追加可获得摊还 O(1) 成本，但触发扩容的单次追加仍可能是 O(n)。[Open Data Structures：数组结构](https://opendatastructures.org/newhtml/ods/latex/arrays.html)

单链表删除某个节点通常需要修改其前驱的 `next`，所以仅有目标节点引用未必足够。双向链表（Doubly Linked List）增加 `prev` 链接，能方便地回到前驱，但也增加每个节点的存储和维护成本。

连续存储常有较好的空间局部性。链表节点需要链接字段，且分散分配可能增加访存成本；复杂度相同不表示实际速度相同。

## 常见误区

- **“链表任意插入删除都是 O(1)。”** 先确认是否已知所需节点及前驱，是否还要查找。
- **“数组只能固定长度，不能追加。”** 固定大小底层数组可以支持动态数组容器，但扩容需要额外工作。
- **“链表中的相邻节点一定物理相邻。”** 相邻关系由链接表示，不要求地址连续。
- **“数组随机访问快，因此查找任意值也是 O(1)。”** 已知下标与只知道值是不同的问题。

## 选择题

一个只保存 head 的单链表有 n 个节点。要求在下标 `n - 1` 的节点后插入新节点，但没有给出尾节点引用。最坏时间复杂度是什么？

- A. O(1)，因为只改链接
- B. O(log n)，因为链表有顺序
- C. O(n)，因为需要先遍历到目标节点
- D. O(n²)，因为所有节点都要移动

**答案：C。** 找到末节点需要线性遍历，随后接入新节点只需常数次链接修改。A 漏掉定位成本，B 把逻辑顺序误当成能直接二分定位，D 把链表误当成需要整体搬移的存储。

## 开放题

数组和单链表在按下标访问、插入元素时各有什么代价，为什么？

## 面试追问

**怎样让单链表在末尾追加节点只需 O(1) 次指针操作？** 维护尾指针 `tail`。给 `A → B` 追加 C 时，先让 B 的 `next` 指向 C，再把 `tail` 移到 C。若原链表为空，首个节点要同时成为 `head` 和 `tail`。

**单链表同时维护头尾指针，能在 O(1) 时间内删除尾节点吗？** 只维护头尾指针的单链表仍需找到前驱。删除 `A → B → C` 的 C 时，要把 B 的 `next` 置空并让 B 成为新尾。C 没有指向 B 的链接，只能从头查找，最坏要走 Θ(n) 步。

## 参考资料

- [Open Data Structures：基于数组的列表与动态扩容](https://opendatastructures.org/newhtml/ods/latex/arrays.html)
- [Open Data Structures：单链表与双向链表](https://opendatastructures.org/newhtml/ods/latex/linkedlists.html)
