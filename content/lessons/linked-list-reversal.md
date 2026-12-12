---
slug: "linked-list-reversal"
title: "单链表反转的三根指针"
subject: "数据结构与算法"
description: "亲手把 next 链接逐个改向，理解为何必须先保存后继以及新头在哪里。"
order: 69
minutes: 18
lab: "linked-reversal"
objectives: ["说明 prev、curr、next 的职责", "逐轮重连四节点链表", "处理空链表与单节点边界"]
prerequisites: ["array-linked-list", "pointer-reference-basics"]
---

# 单链表反转的三根指针

## 要反转的是链接，不是值

单链表（Singly Linked List）`head → A → B → C → D → null` 要变成 `head → D → C → B → A → null`。可以把节点值抄到数组再倒着写回，但那改变的是值，并没有反转节点之间的 `next` 关系；如果外部还持有节点引用，语义可能不同。本课要求**原地重连节点**，不新建节点。

准备三根指针：`prev` 指向已反转部分的头，`curr` 指向当前节点，`saved` 暂存当前节点原来的后继。起初 `prev=null`、`curr=A`。每轮必须按顺序做三件事：

1. `saved = curr.next`：保存还未处理的链。
2. `curr.next = prev`：把当前节点接到已反转部分前端。
3. `prev = curr; curr = saved`：推进到下一个原节点。

若先执行第 2 步，再去找原来的 `curr.next`，后继已经被覆盖，B、C、D 可能再也找不到。尾节点 D 的 `saved` 是 `null`，第三步后 `curr=null`，循环结束；此时 `prev=D` 才是**新头**，旧 `head=A` 已成为尾部。

## 四轮状态核对

| 处理节点 | 改写后的链接 | 处理完的 prev | 下一个 curr | 已反转部分 |
| --- | --- | --- | --- | --- |
| A | `A.next=null` | A | B | `A→null` |
| B | `B.next=A` | B | C | `B→A→null` |
| C | `C.next=B` | C | D | `C→B→A→null` |
| D | `D.next=C` | D | null | `D→C→B→A→null` |

循环不变量是：`prev` 是已反转前缀的头，`curr` 是尚未处理后缀的首节点；两部分的所有原节点都还在，且不重复。`saved` 在改写 `next` 的瞬间保住后缀入口。实验把“保存、重连、推进”拆成三个按钮，可观察每次的实际链接变化。

## 面试回答

反转无环单链表时，维护 `prev=null` 与 `curr=head`。每轮先保存 `curr.next`，再令 `curr.next=prev`，最后推进 `prev` 和 `curr`。当 `curr` 到 `null`，`prev` 就是新头。每个节点处理一次，时间 `O(n)`、额外空间 `O(1)`。空链表返回 `null`，单节点反转后仍是自身。若输入可能有环，应先检测并按约定处理，否则无法保证得到以 `null` 结尾的链表。

## 多语言示例

用四个独立节点组成 `A → B → C → D`，反转后预期输出 `D C B A`。观察每种语言如何先拿到旧后继，再把当前节点接到反转后的链头。建链需要 4 个节点，反转过程中没有新建节点。

### C

```c
#include <stdio.h>

typedef struct Node {
    char value;
    struct Node *next;
} Node;

Node *reverse(Node *curr) {
    Node *prev = NULL;
    while (curr) {
        Node *saved = curr->next;
        curr->next = prev;
        prev = curr;
        curr = saved;
    }
    return prev;
}

int main(void) {
    Node d = {'D', NULL}, c = {'C', &d}, b = {'B', &c}, a = {'A', &b};
    for (Node *p = reverse(&a); p; p = p->next)
        printf("%c%c", p->value, p->next ? ' ' : '\n');
    return 0;
}
```

四个节点都属于 `main`，调用 `reverse` 返回时它们仍然存活。若在函数内部创建普通局部节点再返回其地址，就没有这一保证。

### C++

```cpp
#include <iostream>

struct Node { char value; Node* next = nullptr; };

Node* reverse(Node* head) {
    Node* prev = nullptr;
    Node* curr = head;
    while (curr != nullptr) {
        Node* saved = curr->next;
        curr->next = prev;
        prev = curr;
        curr = saved;
    }
    return prev;
}

int main() {
    Node a{'A'}, b{'B'}, c{'C'}, d{'D'};
    a.next = &b; b.next = &c; c.next = &d;
    for (Node* p = reverse(&a); p != nullptr; p = p->next)
        std::cout << p->value << (p->next ? ' ' : '\n');
}
```

### Python 3

```python
class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

def reverse(head):
    prev, curr = None, head
    while curr is not None:
        saved = curr.next
        curr.next = prev
        prev, curr = curr, saved
    return prev

head = Node('A', Node('B', Node('C', Node('D'))))
head = reverse(head)
while head is not None:
    print(head.value, end=' ' if head.next else '\n')
    head = head.next
```

Python 的 `prev, curr = curr, saved` 先取得右侧的两个值，再给左侧名字赋值。原后继已放进 `saved`，改写 `curr.next` 不会丢掉它。

### Rust

```rust
type Link = Option<Box<Node>>;
struct Node { value: char, next: Link }

fn reverse(mut curr: Link) -> Link {
    let mut prev = None;
    while let Some(mut node) = curr {
        curr = node.next.take();
        node.next = prev;
        prev = Some(node);
    }
    prev
}

fn main() {
    let mut head = None;
    for value in ['D', 'C', 'B', 'A'] {
        head = Some(Box::new(Node { value, next: head }));
    }
    let mut p = reverse(head);
    while let Some(node) = p {
        print!("{}{}", node.value, if node.next.is_some() { " " } else { "\n" });
        p = node.next;
    }
}
```

`node.next.take()` 把后继的所有权移给 `curr`，并把原来的位置留下为 `None`。下一行把 `prev` 接到这个位置。这段代码只移动拥有节点的 `Box`，没有克隆整条链。

### Zig

```zig
const std = @import("std");
const Node = struct { value: u8, next: ?*Node = null };

fn reverse(head: ?*Node) ?*Node {
    var prev: ?*Node = null;
    var curr = head;
    while (curr) |node| {
        const saved = node.next;
        node.next = prev;
        prev = node;
        curr = saved;
    }
    return prev;
}

pub fn main() void {
    var d = Node{ .value = 'D' };
    var c = Node{ .value = 'C', .next = &d };
    var b = Node{ .value = 'B', .next = &c };
    var a = Node{ .value = 'A', .next = &b };
    var p = reverse(&a);
    while (p) |node| {
        std.debug.print("{c}{c}", .{ node.value, @as(u8, if (node.next == null) '\n' else ' ') });
        p = node.next;
    }
}
```

### Java

```java
public class Main {
    static class Node {
        char value;
        Node next;
        Node(char value, Node next) { this.value = value; this.next = next; }
    }

    static Node reverse(Node curr) {
        Node prev = null;
        while (curr != null) {
            Node saved = curr.next;
            curr.next = prev;
            prev = curr;
            curr = saved;
        }
        return prev;
    }

    public static void main(String[] args) {
        Node head = null;
        for (char c : "DCBA".toCharArray()) head = new Node(c, head);
        for (Node p = reverse(head); p != null; p = p.next)
            System.out.print(p.value + (p.next == null ? "\n" : " "));
    }
}
```

### Kotlin

```kotlin
class Node(val value: Char, var next: Node? = null)

fun reverse(head: Node?): Node? {
    var curr = head
    var prev: Node? = null
    while (curr != null) {
        val saved = curr.next
        curr.next = prev
        prev = curr
        curr = saved
    }
    return prev
}

fun main() {
    var head: Node? = null
    for (c in "DCBA") head = Node(c, head)
    var p = reverse(head)
    while (p != null) {
        print(p.value)
        p = p.next
        if (p == null) println() else print(" ")
    }
}
```

Java 和 Kotlin 的建链循环每次把新节点放在最前面，所以要先处理 D，最后处理 A。反转后，调用方需要把返回值当作新头。

## 边界与错误反例

- **空链表**：`curr` 一开始就是 `null`，循环不执行，返回 `null`。
- **单节点**：先存 `null`，再让它的 `next` 指向 `null`，返回同一节点。
- **忘记改 head**：原 A 仍被当作入口时只会看到 `A→null`；调用方必须接收函数返回的新头。
- **先重连后保存**：覆盖了原后继，剩余节点失联。这个错误通常不会在编译期报错。

## 选择题

原地反转 `A→B→C→D→null`，初始 `prev=null`。处理 A 时，若先令 `A.next=prev`，再执行 `saved=A.next`，会发生什么？

- A. saved 得到 B，仍能继续处理
- B. saved 得到 null，原来的 B 入口被覆盖
- C. A 会自动变成新头 D
- D. 链表会立即被排序

**答案：B。** 初始 `prev=null`，先改写会使 `A.next=null`；再读取只能得到 null，后续 B、C、D 无法从当前指针继续访问。

## 开放题

怎样原地反转一条无环单链表，如何保证改动指针时不会丢失后面的节点？

## 面试追问

**把无环链表 A → B → C 原地反转后，原来保存的 B 引用还能用吗？** 在节点仍然存活、允许保留别名的实现里，引用仍然指向原节点 B。它的值没变，但 `B.next` 从 C 改成了 A，沿该引用遍历会看到 `B → A`。这也是原地改链接与只交换节点值的差别。

**如果输入有环，反转循环一定停不下来吗？** 不一定。以 `A → B → A` 为例，第一次访问 A 就把 `A.next` 改成了 `null`。经过 B 再次回到 A 时，保存的后继是 `null`，但这轮又把 `A.next` 指向了 B。于是循环在三轮后退出，返回的 A 仍在环中。能退出和结果正确是两件事。

## 参考资料

- [LeetCode 206：Reverse Linked List 的原地反转问题](https://leetcode.com/problems/reverse-linked-list/description/)
