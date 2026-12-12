---
slug: "binary-tree-level-order"
title: "二叉树按层遍历"
subject: "数据结构与算法"
description: "用队列分清每层的边界，解释为什么必须在处理当前层之前固定队列长度。"
order: 61
minutes: 18
lab: "workbench"
objectives: ["按左到右输出每一层节点", "用队列长度固定当前层边界", "分析空树、时间和最大队列空间"]
prerequisites: ["tree-traversal", "stack-queue", "graph-bfs"]
---

# 二叉树按层遍历

## 从“一个总序列”到“每层一组”

仍用前面树遍历课的二叉树，但本题不问前序、中序、后序；要求从上到下、每层从左到右返回分组：

```text
        A
       / \
      B   C
     / \   \
    D   E   F
```

正确输出是 `[[A],[B,C],[D,E,F]]`，不是仅把所有节点摊平成 `A,B,C,D,E,F`。层序遍历（Level-Order Traversal）使用先进先出队列（First In, First Out，FIFO）：先入队的节点先出队，处理父节点时再把它的左、右孩子依次入队。

**关键是冻结本层节点数。** 每轮外层循环开始时，队列中刚好是当前层所有尚待处理节点；先记 `count=queue.size`，只处理这 `count` 个。处理时入队的孩子属于**下一层**，不能在同一轮里继续处理。

## 逐步推演

### 根节点入队

初始队列 `[A]`，外层循环冻结 `count=1`，当前层结果 `[]`。空树则不入队，直接返回空列表 `[]`，不会产生一个空层 `[[]]`。

### 处理第一层 A

取 A，当前层收集 `[A]`；先把左孩子 B、再把右孩子 C 入队，队列变 `[B,C]`。本轮冻结数为 1，虽然队列还有两项，本层已经处理完，输出第一组 `[A]`。

### 处理第二层 B 和 C

新一轮冻结 `count=2`。取 B，收集 `[B]`，把 D、E 入队，队列从 `[C]` 变 `[C,D,E]`。再取 C，收集 `[B,C]`，把 F 入队，队列变 `[D,E,F]`。本轮仅取了原先的两项，所以第二组是 `[B,C]`。

### 处理第三层并结束

冻结 `count=3`，依次取 D、E、F；它们没有孩子，第三组 `[D,E,F]`，队列为空。输出 `[[A],[B,C],[D,E,F]]`。

## 面试回答

二叉树层序遍历用队列保存待处理节点。每轮开始先记录当前队列长度，恰好取这么多个节点组成一层，并按左、右顺序将孩子入队；新增孩子留到下一轮。每个节点入队和出队各一次，时间 `O(n)`；队列最多容纳一层附近的节点，空间 `O(w)`，其中 `w` 为最大层宽，最坏可到 `O(n)`。若把输出结果也计入，另需 `O(n)` 空间。空树返回空层列表。

## 多语言示例

七个程序都构造上图并按层输出 `A / B C / D E F`，斜线表示换层。这里没有共享子节点或环。使用下标的版本将 A 到 F 编号为 0 到 5，C 的左孩子为空，右孩子是 F。

### C

```c
#include <stdio.h>

static void levels(int root) {
    if (root == -1) return;
    const int child[6][2] = {
        {1,2}, {3,4}, {-1,5}, {-1,-1}, {-1,-1}, {-1,-1}
    };
    int q[6] = {root}, head = 0, tail = 1;
    while (head < tail) {
        int end = tail;
        while (head < end) {
            int u = q[head++];
            printf("%c ", "ABCDEF"[u]);
            for (int i = 0; i < 2; ++i) {
                int v = child[u][i];
                if (v != -1) q[tail++] = v;
            }
        }
        putchar('\n');
    }
}

int main(void) { levels(0); }
```

`end` 是本轮开始时的队尾，孩子入队只移动 `tail`。这里为整棵树预留了 6 格，推广到 n 个节点会占 `O(n)` 空间。若要只保留待处理节点，可以使用循环队列。


### C++

```cpp
#include <iostream>
#include <queue>
#include <vector>

struct Node { char value; Node* left = nullptr; Node* right = nullptr; };

std::vector<std::vector<char>> levels(Node* root) {
    std::vector<std::vector<char>> result;
    if (root == nullptr) return result;
    std::queue<Node*> ready;
    ready.push(root);
    while (!ready.empty()) {
        int count = static_cast<int>(ready.size());
        std::vector<char> level;
        for (int i = 0; i < count; ++i) {
            Node* node = ready.front(); ready.pop();
            level.push_back(node->value);
            if (node->left) ready.push(node->left);
            if (node->right) ready.push(node->right);
        }
        result.push_back(level);
    }
    return result;
}

int main() {
    Node a{'A'}, b{'B'}, c{'C'}, d{'D'}, e{'E'}, f{'F'};
    a.left=&b; a.right=&c; b.left=&d; b.right=&e; c.right=&f;
    for (const auto& level : levels(&a)) {
        for (char value : level) std::cout << value << ' ';
        std::cout << '\n';
    }
}
```

### Python 3

```python
from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

def levels(root):
    if root is None:
        return []
    ready = deque([root])
    result = []
    while ready:
        count = len(ready)
        level = []
        for _ in range(count):
            node = ready.popleft()
            level.append(node.value)
            if node.left is not None:
                ready.append(node.left)
            if node.right is not None:
                ready.append(node.right)
        result.append(level)
    return result

root = Node('A', Node('B', Node('D'), Node('E')), Node('C', None, Node('F')))
for level in levels(root):
    print(*level)
```

### Rust

```rust
use std::collections::VecDeque;

fn main() {
    let children = [
        [Some(1), Some(2)], [Some(3), Some(4)], [None, Some(5)],
        [None, None], [None, None], [None, None],
    ];
    let mut q = VecDeque::from([0_usize]);
    while !q.is_empty() {
        let count = q.len();
        for _ in 0..count {
            let u = q.pop_front().unwrap();
            print!("{} ", b"ABCDEF"[u] as char);
            for &v in children[u].iter().flatten() { q.push_back(v); }
        }
        println!();
    }
}
```

`flatten()` 按顺序跳过 `None`，所以即使 C 没有左孩子，也能把右孩子 F 入队。

### Zig

```zig
const std = @import("std");

pub fn main() void {
    const child = [_][2]?usize{
        .{ 1, 2 }, .{ 3, 4 }, .{ null, 5 },
        .{ null, null }, .{ null, null }, .{ null, null },
    };
    var q: [child.len]usize = undefined;
    q[0] = 0;
    var head: usize = 0;
    var tail: usize = 1;
    while (head < tail) {
        const end = tail;
        while (head < end) : (head += 1) {
            const u = q[head];
            std.debug.print("{c} ", .{"ABCDEF"[u]});
            for (child[u]) |entry| {
                if (entry) |v| {
                    q[tail] = v;
                    tail += 1;
                }
            }
        }
        std.debug.print("\n", .{});
    }
}
```

与 C 版本一样，队列为每个节点预留一格。`null` 表示没有孩子，输出写到标准错误流。

### Java

```java
import java.util.ArrayDeque;

public class Main {
    public static void main(String[] args) {
        int[][] child = {{1,2}, {3,4}, {-1,5}, {-1,-1}, {-1,-1}, {-1,-1}};
        ArrayDeque<Integer> q = new ArrayDeque<>();
        q.addLast(0);
        while (!q.isEmpty()) {
            int count = q.size();
            for (int i = 0; i < count; i++) {
                int u = q.removeFirst();
                System.out.print("ABCDEF".charAt(u) + " ");
                for (int v : child[u]) if (v != -1) q.addLast(v);
            }
            System.out.println();
        }
    }
}
```

### Kotlin

```kotlin
import java.util.ArrayDeque

fun main() {
    val child = arrayOf(
        intArrayOf(1, 2), intArrayOf(3, 4), intArrayOf(-1, 5),
        intArrayOf(-1, -1), intArrayOf(-1, -1), intArrayOf(-1, -1)
    )
    val q = ArrayDeque<Int>()
    q.addLast(0)
    while (q.isNotEmpty()) {
        repeat(q.size) {
            val u = q.removeFirst()
            print("ABCDEF"[u] + " ")
            for (v in child[u]) if (v != -1) q.addLast(v)
        }
        println()
    }
}
```

`repeat(q.size)` 的实参只在调用前求值一次，和先把长度存到 `count` 再循环效果相同。

## 错误反例

若在处理 A 的那轮写成“只要队列不空就继续取”，B、C 刚入队便会被取走，又把 D、E、F 加进来，最后所有节点混成一层。若改用栈，后入的右孩子可能先于左孩子处理，也不符合题目的从左到右。

## 选择题

处理第二层 `[B,C]` 时，取出 B 后队列是 `[C,D,E]`。下一步应怎样做？

- A. 只取 C，完成第二层；D、E 等下一轮
- B. 把 D、E 也都取出，因为它们已在队列里
- C. 先取 E，因为它最后入队
- D. 立即返回，不处理 C

**答案：A。** 本层开始时队列长度为 2，所以本轮只处理 B、C。新增的 D、E 与稍后加入的 F 属于第三层。

## 开放题

怎样从上到下逐层输出二叉树的节点，如何分清相邻两层并估算遍历开销？

## 面试追问

**二叉树最大层宽为 w，层序遍历时队列最多只有 w 个节点吗？** 可能更多。假设这一层有 4 个节点，前两个各有两个孩子，后两个没有孩子。处理完前两个，队列还剩本层的 2 个节点，又加入下一层的 4 个节点，共 6 个。若其他层都不超过 4 个节点，就有 `w = 4`。队列同时只涉及相邻两层，长度至多 `2w`，所以辅助空间仍可做到 `O(w)`。

**只想得到二叉树从右侧能看到的节点，怎样改层序遍历？** 仍按左孩子、右孩子的顺序入队。每轮固定本层的 `count`，只记录这一轮第 `count` 个出队的节点。例如三层依次为 `[A]`、`[B,C]`、`[D,E,F]`，从右侧能看到 A、C、F。

## 参考资料

- [LeetCode 102：Binary Tree Level Order Traversal 的按层输出与队列提示](https://leetcode.com/problems/binary-tree-level-order-traversal/description/)
