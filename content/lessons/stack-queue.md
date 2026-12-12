---
slug: "stack-queue"
title: "栈与队列"
subject: "数据结构与算法"
description: "让同一组数据按两种规则进出，理解后进先出、先进先出和实现边界。"
order: 47
minutes: 13
lab: "stack-queue"
objectives: ["准确描述栈与队列的操作规则", "逐步跟踪入栈出栈和入队出队", "区分抽象接口与底层实现成本"]
prerequisites: ["array-linked-list"]
---

# 栈与队列

## 面试回答

栈（Stack）遵循后进先出（Last In, First Out，LIFO），通常在同一端入栈和出栈；队列（Queue）遵循先进先出（First In, First Out，FIFO），通常从队尾入队、队头出队。它们首先是抽象数据类型（Abstract Data Type，ADT），描述允许的操作和顺序，不限定必须用数组或链表实现。合适实现可以让主要操作达到 O(1)，但需要区分固定容量、扩容的摊还成本，以及是否错误地用整体搬移实现出队。

## 从零理解

把数据看成依次到来的 A、B、C。如果每次取走最近加入的一个，就是栈；如果每次取走等待最久的一个，就是 FIFO 队列。

ADT 规定“能做哪些操作、操作有什么语义”，不直接规定内存布局。

| 结构 | 加入 | 移除并返回 | 只查看不移除 |
| --- | --- | --- | --- |
| 栈 | `push`，入栈 | `pop`，出栈 | `peek` 或 `top`，查看栈顶 |
| 队列 | `enqueue`，入队 | `dequeue`，出队 | `peek` 或 `front`，查看队头 |

具体 API 名称可以不同，判断结构应看行为规则。例如某个库使用 `append` 与 `popleft` 组合实现 FIFO，并不因为名字不同就不再是队列。

双端队列（Double-Ended Queue，Deque）允许两端插入和删除，可以用来实现栈或队列。优先队列（Priority Queue）按优先级选择元素，不承诺普通 FIFO 顺序。

## 读状态前先约定方向

本课把栈写为 `[栈底 ... 栈顶]`，把队列写为 `[队头 ... 队尾]`，均从左到右列出。

```text
栈：[A, B, C]    下一次 pop 返回 C
队列：[A, B, C]  下一次 dequeue 返回 A
```

图中列表相同，移除规则不同。只看容器中有哪些元素，不能确定下一个会返回谁。

## 逐步推演

### 第一步：让 A、B、C 依次进入

从空栈和空队列开始，依次加入 A、B、C。

| 已完成操作 | 栈，左底右顶 | 队列，左头右尾 |
| --- | --- | --- |
| 加入 A | `[A]` | `[A]` |
| 加入 B | `[A, B]` | `[A, B]` |
| 加入 C | `[A, B, C]` | `[A, B, C]` |

此时栈顶是 C，队头是 A。两者都保存 3 个元素，但下一次移除结果已经不同。

### 第二步：各移除一个元素

栈执行一次 pop，队列执行一次 dequeue。

| 结构 | 返回值 | 操作后状态 |
| --- | --- | --- |
| 栈 | C | `[A, B]` |
| 队列 | A | `[B, C]` |

栈返回最近进入的 C，队列返回最早进入且尚未移除的 A。被移除的元素不再属于容器。

### 第三步：插入新的 D

继续往两个容器中加入 D。

| 结构 | 操作后状态 | 只查看下一项 |
| --- | --- | --- |
| 栈 | `[A, B, D]` | D |
| 队列 | `[B, C, D]` | B |

peek 只观察，不删除。刚到的 D 会成为栈下次移除的对象，但不会越过 FIFO 队列里等待中的 B、C。

### 第四步：把剩余元素全部取出

| 第几次继续移除 | 栈返回 | 队列返回 |
| --- | --- | --- |
| 1 | D | B |
| 2 | B | C |
| 3 | A | D |

连同第二步已经移除的元素，完整输出分别是 `C、D、B、A` 与 `A、B、C、D`。栈的输出并不是把所有输入简单整体倒序，因为输入和输出在过程中交错发生。

最后两者都为空。再次移除应遵守 API 的空容器约定，例如抛出异常或返回专门的空结果，不能假装还有一个普通元素。

## 双容器实验

初始栈与队列都包含依次进入的 A、B、C。实验可以同时加入同一个新元素，再分别从两个容器取出数据。竖直栈的顶部是最近加入项；队列从队头开始显示，必要时换行但逻辑顺序不改变。

两个容器的容量均限制为 6，空时不能移除，任一容器满时不能再同时加入。限制用于清晰展示边界，不代表所有栈或队列天然固定容量。两边可独立移除，因此不能仅凭“加入过相同元素”就假设当前长度与内容仍相同。

## 多语言示例

先加入 A、B、C，各取一次，再加入 D，最后依次取空。两行分别记录栈和队列的**完整移除顺序**。

```text
stack: C D B A
queue: A B C D
```

想验证交错操作的影响，可以把加入 D 提前到第一次移除之前。此时栈会先取 D，队列仍先取 A。C 和 Zig 示例特意使用容量为 3 的循环队列，原操作中 D 刚好复用 A 腾出的第 0 个槽。若要提前加入 D，记得同步扩容到 4。

### C

```c
#include <assert.h>
#include <stdio.h>

enum { CAP = 3 };
typedef struct {
    char data[CAP];
    int head, size;
} Queue;

void enqueue(Queue *q, char x) {
    assert(q->size < CAP);
    q->data[(q->head + q->size) % CAP] = x;
    ++q->size;
}

char dequeue(Queue *q) {
    assert(q->size > 0);
    char x = q->data[q->head];
    q->head = (q->head + 1) % CAP;
    --q->size;
    return x;
}

int main(void) {
    char stack[CAP];
    int n = 0;
    Queue q = {0};
    const char input[] = "ABC";
    for (int i = 0; i < 3; ++i) {
        stack[n++] = input[i];
        enqueue(&q, input[i]);
    }
    char first_pop = stack[--n];
    char first_out = dequeue(&q);
    stack[n++] = 'D';
    enqueue(&q, 'D');

    printf("stack: %c", first_pop);
    while (n > 0) printf(" %c", stack[--n]);
    printf("\nqueue: %c", first_out);
    while (q.size > 0) printf(" %c", dequeue(&q));
    putchar('\n');
    return 0;
}
```

### C++

```cpp
#include <iostream>
#include <queue>
#include <stack>
#include <string>

int main() {
    std::stack<char> stack;
    std::queue<char> queue;
    for (char x : std::string("ABC")) {
        stack.push(x);
        queue.push(x);
    }
    char firstPop = stack.top();
    stack.pop();
    char firstOut = queue.front();
    queue.pop();
    stack.push('D');
    queue.push('D');

    std::cout << "stack: " << firstPop;
    while (!stack.empty()) {
        std::cout << ' ' << stack.top();
        stack.pop();
    }
    std::cout << "\nqueue: " << firstOut;
    while (!queue.empty()) {
        std::cout << ' ' << queue.front();
        queue.pop();
    }
    std::cout << '\n';
}
```

C++ 标准库的 `pop()` 只移除元素。要拿到返回值，需要像上面这样先读取 `top()` 或 `front()` 再移除。

### Python 3

```python
from collections import deque

stack = list("ABC")
queue = deque("ABC")
first_pop = stack.pop()
first_out = queue.popleft()
stack.append("D")
queue.append("D")

print("stack:", first_pop, end="")
while stack:
    print(f" {stack.pop()}", end="")
print("\nqueue:", first_out, end="")
while queue:
    print(f" {queue.popleft()}", end="")
print()
```

### Rust

```rust
use std::collections::VecDeque;

fn main() {
    let mut stack = vec!['A', 'B', 'C'];
    let mut queue = VecDeque::from(['A', 'B', 'C']);
    let first_pop = stack.pop().expect("nonempty stack");
    let first_out = queue.pop_front().expect("nonempty queue");
    stack.push('D');
    queue.push_back('D');

    print!("stack: {first_pop}");
    while let Some(x) = stack.pop() { print!(" {x}"); }
    print!("\nqueue: {first_out}");
    while let Some(x) = queue.pop_front() { print!(" {x}"); }
    println!();
}
```

### Zig

```zig
const std = @import("std");
const cap = 3;

const Queue = struct {
    data: [cap]u8 = undefined,
    head: usize = 0,
    size: usize = 0,

    fn enqueue(self: *Queue, x: u8) void {
        std.debug.assert(self.size < cap);
        self.data[(self.head + self.size) % cap] = x;
        self.size += 1;
    }

    fn dequeue(self: *Queue) u8 {
        std.debug.assert(self.size > 0);
        const x = self.data[self.head];
        self.head = (self.head + 1) % cap;
        self.size -= 1;
        return x;
    }
};

pub fn main() void {
    var stack: [cap]u8 = undefined;
    var n: usize = 0;
    var q = Queue{};
    for ("ABC") |x| {
        stack[n] = x;
        n += 1;
        q.enqueue(x);
    }
    n -= 1;
    const first_pop = stack[n];
    const first_out = q.dequeue();
    stack[n] = 'D';
    n += 1;
    q.enqueue('D');

    std.debug.print("stack: {c}", .{first_pop});
    while (n > 0) {
        n -= 1;
        std.debug.print(" {c}", .{stack[n]});
    }
    std.debug.print("\nqueue: {c}", .{first_out});
    while (q.size > 0) std.debug.print(" {c}", .{q.dequeue()});
    std.debug.print("\n", .{});
}
```

### Java

```java
import java.util.ArrayDeque;
import java.util.Deque;

public class Main {
    public static void main(String[] args) {
        Deque<Character> stack = new ArrayDeque<>();
        Deque<Character> queue = new ArrayDeque<>();
        for (char x : "ABC".toCharArray()) {
            stack.addLast(x);
            queue.addLast(x);
        }
        char firstPop = stack.removeLast();
        char firstOut = queue.removeFirst();
        stack.addLast('D');
        queue.addLast('D');

        System.out.print("stack: " + firstPop);
        while (!stack.isEmpty()) System.out.print(" " + stack.removeLast());
        System.out.print("\nqueue: " + firstOut);
        while (!queue.isEmpty()) System.out.print(" " + queue.removeFirst());
        System.out.println();
    }
}
```

### Kotlin

```kotlin
import java.util.ArrayDeque

fun main() {
    val stack = ArrayDeque<Char>()
    val queue = ArrayDeque<Char>()
    for (x in "ABC") {
        stack.addLast(x)
        queue.addLast(x)
    }
    val firstPop = stack.removeLast()
    val firstOut = queue.removeFirst()
    stack.addLast('D')
    queue.addLast('D')

    print("stack: $firstPop")
    while (stack.isNotEmpty()) print(" " + stack.removeLast())
    print("\nqueue: $firstOut")
    while (queue.isNotEmpty()) print(" " + queue.removeFirst())
    println()
}
```

Java 和 Kotlin 都用双端队列。加入时都调 `addLast`，移除时比较 `removeLast` 和 `removeFirst`，就能看到同一种容器如何表达两种规则。

## 实现为什么影响复杂度

数组栈通常在末尾 push、pop，不需要搬移前面的元素。如果使用动态数组，扩容可能让单次 push 变为 O(n)，采用合适增长策略时 push 可摊还为 O(1)。

链表栈可以在表头插入和删除。链表队列维护 head 与 tail 后，可以在队尾加入、队头移除；从一个元素变为空时，要同时维护好两个引用。

循环队列（Circular Queue）可复用数组中已经腾出的槽位。假设容量为 4，位置从 0 到 3，下一位置可用 `(位置 + 1) % 4` 计算；从 3 前进会回到 0，而不是无限向后增长。

实现还必须区分“空”和“满”，例如额外保存元素数量，或保留一个不用的槽位。只看到 head 与 tail 相等，不足以推断状态，必须结合具体约定。

如果用普通连续数组的“删除第 0 项并搬移后续元素”实现出队，每次可能花 O(n)。Python 文档明确区分了列表头部删除与 deque 两端操作的成本。[Python collections.deque](https://docs.python.org/3/library/collections.html#collections.deque)

## 规则与应用如何对应

撤销操作通常先撤销最近完成的动作，适合栈的顺序。嵌套括号匹配也需要先匹配最近尚未闭合的左括号。

需要按到达顺序处理的任务可用 FIFO 队列。实际操作系统或服务系统也可能采用优先级、公平性等其他调度策略，不能把所有“排队”都理解成严格 FIFO。

## 常见误区

- **“栈就是递归，队列就是线程池。”** 它们是通用数据结构；这些应用可能使用它们，但不等同于它们。
- **“peek 和 pop 都只是读取。”** pop 会改变容器，peek 不移除元素。
- **“用数组就不能实现队列。”** 循环数组是常见实现，关键是索引和容量管理。
- **“返回 -1 就能通用地表示空。”** 若 -1 本来就是合法数据，会产生歧义；接口应明确区分空状态。

## 选择题

空栈依次执行 `push(A)、push(B)、pop()、push(C)、pop()`。两次 pop 的返回值依次是什么？

- A. A、B
- B. A、C
- C. B、A
- D. B、C

**答案：D。** 加入 A、B 后，第一次 pop 取出栈顶 B，剩下 A；再加入 C，第二次 pop 取出 C，仍剩下 A。选择 A 或 B 都把栈误当成了 FIFO 队列。

## 开放题

栈和队列分别按什么顺序取出元素，为什么说它们的操作是 O(1) 时还要看具体实现？

## 面试追问

**用数组实现栈，入栈一定是最坏 O(1) 吗？** 固定容量且有空位时，只要写入栈顶并更新下标。若用动态数组，容量刚好用满时可能要先复制 n 个元素，再写入一个新元素。采用容量翻倍策略时，单次最坏 O(n)，连续入栈的均摊成本为 O(1)。

**用两个栈实现队列，什么时候才把元素从输入栈倒进输出栈？** 需要出队而输出栈为空时，才把输入栈的元素全部倒过去。A、B、C 依次入队，倒栈后先取出 A。此时 D 入队，要留在输入栈，等 B、C 都出队后才能倒过去。每个元素最多转移一次，因此出队单次最坏 O(n)，均摊 O(1)。

## 参考资料

- [Open Data Structures：栈、队列与双端队列接口](https://opendatastructures.org/newhtml/ods/latex/intro.html)
- [Python 官方文档：deque 与两端操作复杂度](https://docs.python.org/3/library/collections.html#collections.deque)
