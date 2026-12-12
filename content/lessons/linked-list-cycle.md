---
slug: "linked-list-cycle"
title: "快慢指针判环与找入口"
subject: "数据结构与算法"
description: "观察一快一慢两根指针的相遇，并推导为什么重置一根指针后能找到入环节点。"
order: 70
minutes: 22
lab: "floyd-cycle"
objectives: ["用节点身份判断链表是否成环", "逐轮手算快慢指针的位置", "解释相遇点不一定等于入环点"]
prerequisites: ["array-linked-list", "two-pointers-basic"]
---

# 快慢指针判环与找入口

## 链表里的环是什么

若沿 `next` 不断走，最终又回到已经经过的**同一个节点对象**，链表就有环（Cycle）。本课用 `A→B→C→D→E→C`：从头 A 走两步到 C，之后沿 `C→D→E→C` 循环。即使两个节点的值相同，也不能仅凭“值相等”说它们是同一个节点；应比较节点身份或指针地址。

Floyd 快慢指针算法（Floyd's Cycle-Finding Algorithm）让慢指针每轮走 1 条边，快指针每轮走 2 条边。两者都从头开始，但**初始指向相同并不代表检测到了环**，要先移动再检查。若快指针或它的下一节点为 `null`，无法再走两步，说明从头到尾没有环。

## 三轮相遇，再两轮找入口

| 阶段 | 慢指针 | 快指针 | 解释 |
| --- | --- | --- | --- |
| 初始 | A | A | 尚未移动，不算相遇 |
| 检测第 1 轮 | B | C | 快走 A→B→C |
| 检测第 2 轮 | C | E | 快走 C→D→E |
| 检测第 3 轮 | D | D | 两指针相遇，**D 不是入口** |
| 重置一根到 A | A | D | 另一根留在相遇点 |
| 同速第 1 轮 | B | E | 两根都只走一步 |
| 同速第 2 轮 | C | C | 在入口 C 相遇 |

无环预设 `A→B→C→D→E→null` 中，检测两轮后慢指针在 C、快指针在 E；下一轮开始前发现 E 的后继为 null，算法停止并返回“无环”。一节点自环 `A.next=A` 则第一轮移动后相遇于 A，入口就是 A。

## 为什么必然追上，又能回到入口

两根指针进入环后，快指针相对慢指针每轮多走 1 条边。设环长为 `λ`，相对距离按模 `λ` 每轮加 1，最多绕 `λ` 种余数，必会出现相同节点。

找入口的理由可以用距离算清：设从头到入口需 `μ` 步，入口到首次相遇点沿环需 `b` 步。慢指针到相遇点总走了 `t=μ+b+kλ` 步，快指针走 `2t` 步；两者在环同一点意味着相差的 `t` 是环长的整数倍，所以 `μ+b≡0 (mod λ)`。把一根指针放回头，让两边各走 `μ` 步：头侧到入口；相遇点侧从偏移 `b` 再走 `μ`，也回到入口。本例 `μ=2, λ=3, b=1`，刚好 `2+1=3`。

## 面试回答

两根指针都从头出发。先检查快指针和它的后继，任一为空就说明无环。否则慢指针走一步，快指针走两步，移动后若指向同一节点就有环。找入口时，把一根指针放回表头，另一根留在相遇点。先比较，再同步各走一步，第一次指向同一节点的位置就是入口。若入口就在表头，重置后已经相等，无须再走。设可达的不同节点有 n 个，时间 `O(n)`，额外空间 `O(1)`。

## 多语言示例

各段程序都构造 `A→B→C→D→E→C`，预期输出入口 `C`。函数通过节点引用、指针或数组下标标识入口，无环时返回对应的空值。打印节点名字只是为了方便核对，判环过程中不比较名字。

### C

```c
#include <stdio.h>

typedef struct Node {
    char name;
    struct Node *next;
} Node;

Node *cycle_entry(Node *head) {
    Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            Node *seeker = head;
            while (seeker != slow) {
                seeker = seeker->next;
                slow = slow->next;
            }
            return seeker;
        }
    }
    return NULL;
}

int main(void) {
    Node e = {'E', NULL}, d = {'D', &e}, c = {'C', &d};
    Node b = {'B', &c}, a = {'A', &b};
    e.next = &c;
    Node *entry = cycle_entry(&a);
    printf("%c\n", entry ? entry->name : '-');
    return 0;
}
```

### C++

```cpp
#include <iostream>

struct Node { char name; Node* next = nullptr; };

Node* cycleEntry(Node* head) {
    Node* slow = head;
    Node* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            Node* seeker = head;
            while (seeker != slow) {
                seeker = seeker->next;
                slow = slow->next;
            }
            return seeker;
        }
    }
    return nullptr;
}

int main() {
    Node a{'A'}, b{'B'}, c{'C'}, d{'D'}, e{'E'};
    a.next=&b; b.next=&c; c.next=&d; d.next=&e; e.next=&c;
    Node* entry = cycleEntry(&a);
    std::cout << (entry ? entry->name : '-') << '\n';
}
```

### Python 3

```python
class Node:
    def __init__(self, name):
        self.name = name
        self.next = None

def cycle_entry(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            seeker = head
            while seeker is not slow:
                seeker = seeker.next
                slow = slow.next
            return seeker
    return None

a, b, c, d, e = (Node(name) for name in 'ABCDE')
a.next, b.next, c.next, d.next, e.next = b, c, d, e, c
entry = cycle_entry(a)
print(entry.name if entry else '-')  # C
```

Python 用 `is` 比较身份，不用可能重载的 `==`。C++ 的 `Node*` 比较也是节点地址比较；不能只比较 `name`。

### Rust

```rust
fn cycle_entry(next: &[Option<usize>], head: Option<usize>) -> Option<usize> {
    let start = head?;
    let (mut slow, mut fast) = (start, start);
    loop {
        fast = next[next[fast]?]?;
        slow = next[slow]?;
        if slow == fast { break; }
    }
    let mut seeker = start;
    while seeker != slow {
        seeker = next[seeker]?;
        slow = next[slow]?;
    }
    Some(seeker)
}

fn main() {
    let names = ['A', 'B', 'C', 'D', 'E'];
    let next = [Some(1), Some(2), Some(3), Some(4), Some(2)];
    let entry = cycle_entry(&next, Some(0));
    println!("{}", entry.map_or('-', |i| names[i]));
}
```

Rust 版本用数组下标表示节点身份，约定每个非空下标都有效，`next[4] = Some(2)` 表示 E 指向 C。`?` 遇到 `None` 会提前返回无环。数组是输入链表的存储形式，算法只额外保存几个位置。

### Zig

```zig
const std = @import("std");
const Node = struct { name: u8, next: ?*Node = null };

fn cycleEntry(head: ?*Node) ?*Node {
    const start = head orelse return null;
    var slow = start;
    var fast = start;
    while (true) {
        const first = fast.next orelse return null;
        fast = first.next orelse return null;
        slow = slow.next.?;
        if (slow == fast) break;
    }
    var seeker = start;
    while (seeker != slow) {
        seeker = seeker.next.?;
        slow = slow.next.?;
    }
    return seeker;
}

pub fn main() void {
    var e = Node{ .name = 'E' };
    var d = Node{ .name = 'D', .next = &e };
    var c = Node{ .name = 'C', .next = &d };
    var b = Node{ .name = 'B', .next = &c };
    var a = Node{ .name = 'A', .next = &b };
    e.next = &c;
    const name: u8 = if (cycleEntry(&a)) |node| node.name else '-';
    std.debug.print("{c}\n", .{name});
}
```

链在检测期间保持不变。快指针能走完两步时，慢指针一定还能走一步。确认环存在后，两条寻找入口的路径都不会再遇到空后继，这才允许用 `.?` 取出指针。

### Java

```java
public class Main {
    static class Node {
        char name;
        Node next;
        Node(char name) { this.name = name; }
    }

    static Node cycleEntry(Node head) {
        Node slow = head, fast = head;
        while (fast != null && fast.next != null) {
            fast = fast.next.next;
            slow = slow.next;
            if (slow == fast) {
                Node seeker = head;
                while (seeker != slow) {
                    seeker = seeker.next;
                    slow = slow.next;
                }
                return seeker;
            }
        }
        return null;
    }

    public static void main(String[] args) {
        Node a = new Node('A'), b = new Node('B'), c = new Node('C');
        Node d = new Node('D'), e = new Node('E');
        a.next = b; b.next = c; c.next = d; d.next = e; e.next = c;
        Node entry = cycleEntry(a);
        System.out.println(entry == null ? '-' : entry.name);
    }
}
```

### Kotlin

```kotlin
class Node(val name: Char, var next: Node? = null)

fun cycleEntry(head: Node?): Node? {
    val start = head ?: return null
    var slow = start
    var fast = start
    do {
        fast = fast.next?.next ?: return null
        slow = slow.next ?: return null
    } while (slow !== fast)
    var seeker = start
    while (seeker !== slow) {
        seeker = seeker.next ?: return null
        slow = slow.next ?: return null
    }
    return seeker
}

fun main() {
    val e = Node('E')
    val c = Node('C', Node('D', e))
    val a = Node('A', Node('B', c))
    e.next = c
    println(cycleEntry(a)?.name ?: '-')
}
```

Kotlin 用 `!==` 判断两根指针是否指向不同对象。即使节点类以后改成按名字实现 `equals`，这个判断也不会把两个同名节点误当成相遇。

## 易错边界

- **空链表或无环尾部**：快指针无法再走两步时返回空，不能访问空引用的 `next`。
- **把初始重合算作有环**：任意非空链表的两根指针都从 head 出发，必须先移动。
- **拿相遇点直接当入口**：本例相遇于 D、入口为 C。
- **保存经过的节点值去重**：不同节点可能有相同值；按身份保存才有意义，但会额外使用 `O(n)` 空间。

## 选择题

对 `A→B→C→D→E→C`，快慢指针首次相遇在 D。要找入口，下一步应怎么做？

- A. 直接返回 D
- B. 把一根指针重置到 A，另一根留在 D，之后都每轮走一步
- C. 两根都重置到 A，再让快指针走两步
- D. 比较 C 与 D 的节点值谁更小

**答案：B。** 从 A 和 D 同速走两轮会同时到 C。A 把相遇点误作入口；C 只是重新做一遍检测；D 与链表结构无关。

## 开放题

怎样判断一条单链表是否有环，并在有环时找出入口节点，时间和空间开销各是多少？

## 面试追问

**已知两根指针在环里相遇，怎样用常数额外空间算出环长？** 固定相遇点，另一根指针先走一步，计数从 1 开始。只要还没回到相遇点就继续走并计数。以 `C → D → E → C` 为例，从 D 出发经过 E、C、D，恰好走了 3 步。若节点指向自身，走一步就返回，环长为 1。

**把快指针改为每轮走三步，慢指针仍走一步，相遇后还能照搬重置法找入口吗？** 不能保证。例子 `A → B → C → B` 的入口是 B。第一轮慢指针走到 B，快指针走三步也到 B。重置一根到 A 后，同速前进得到 `(B,C)`、`(C,B)`，之后反复交替。快慢距离差从每轮 1 步变成 2 步，只能推出相遇时慢指针所走步数的两倍是环长的整数倍。

## 参考资料

- [cp-algorithms：Floyd 判环与入口证明](https://cp-algorithms.com/others/tortoise_and_hare.html)
- [LeetCode 141：链表环的问题定义](https://leetcode.com/problems/linked-list-cycle/description/)
