---
slug: "heap-priority-queue"
title: "堆与优先队列"
subject: "数据结构与算法"
description: "从数组下标画出最小堆，取走堆顶后亲手恢复堆序。"
order: 58
minutes: 18
lab: "heap"
objectives: ["解释完全二叉树和最小堆的不变量", "逐步推导删除堆顶后的下沉", "区分堆与有序数组"]
prerequisites: ["array-linked-list", "tree-traversal", "complexity"]
---

# 堆与优先队列

## 面试回答

用二叉最小堆（Min-Heap）实现优先队列（Priority Queue），让键小的元素优先。数组按层保存一棵完全二叉树，每个父节点的键都不大于孩子，所以看根就能取到最小值，时间 O(1)。插入时在末尾追加并向上调整。删除最小值时用末尾元素补到根，向下与更小的孩子比较，必要时交换。不计底层数组扩容，两种调整最多走一条根到叶的路径，最坏都花 O(log n) 时间。

## 从数组看到树

最小堆可以保存为 `[2, 4, 3, 8, 6, 5, 7]`。下标从 0 开始，位置 i 的左、右孩子分别在 `2i+1` 和 `2i+2`；非根节点的父亲在 `⌊(i−1)/2⌋`。

```text
           2(0)
       /          \
     4(1)        3(2)
    /   \        /   \
  8(3)  6(4)   5(5)  7(6)
```

括号是数组下标。结构是**完全二叉树**：除最后一层外每层满，最后一层从左到右填入。堆序只要求父节点不大于直接孩子，例如根的两个孩子是 4 和 3，仍然合法；不能推断左子树中所有元素小于右子树。[Python 官方文档：Heap Queue Algorithm](https://docs.python.org/3/library/heapq.html)

## 取走最小值，为什么要下沉

删除根 `2` 后，如果把数组整体左移，会得到 `[4,3,8,6,5,7]`。这仍然能画成完全二叉树，但根 4 比左孩子 3 大，堆序被破坏了，还花了线性时间搬移元素。更好的做法是先用最后的 `7` 填根，缩短数组，再与两个孩子中较小者交换，直到父子关系恢复。

| 步骤 | 数组 | 观察 |
| --- | --- | --- |
| 初始 | `[2,4,3,8,6,5,7]` | 根 2 是最小值 |
| 移走 2，末尾 7 补根 | `[7,4,3,8,6,5]` | 7 大于两个孩子 |
| 7 与较小孩子 3 交换 | `[3,4,7,8,6,5]` | 7 仍大于自己的孩子 5 |
| 7 与 5 交换 | `[3,4,5,8,6,7]` | 到达叶子，堆序恢复 |

每次只沿一条父子路径下沉。完全二叉树有 n 个节点时高度为 Θ(log n)，所以删除堆顶的最坏时间是 O(log n)，额外空间可为 O(1)。插入则把元素放在数组末尾并向上比较、交换，称为上浮（Sift Up），同样是 O(log n)。

## 堆不等于排好序的数组

在 `[2,4,3,8,6,5,7]` 中，`4` 出现在 `3` 前面，数组并非升序；只有根必为全局最小。若要依次得到所有元素，需要反复删除堆顶。直接读取最小值不应与删除最小值混为一谈：前者 O(1)，后者要修复堆序。对一批已有元素自底向上建堆可在 O(n) 时间完成，不等同于逐个插入的 O(n log n) 上界。[Python 官方文档：Heap Queue Algorithm](https://docs.python.org/3/library/heapq.html)

堆常用于任务调度、前 k 个元素、最短路径等需要反复取最小值的场景。但优先级相同的两个任务未必按进入顺序出队；需要稳定行为时，可以把单调递增的到达序号作为第二比较键。

## 在实验里检查

先从根看父子不变量，再逐步取走最小值。每步查看树和底部数组的同一个下标，观察为什么必须选择**较小的子节点**交换。切换另一组初始堆，自己先预测下一步，再点击验证。比较计数仅属于这段具体模拟，并非耗时测量。

## 多语言示例

从已经满足堆序的 `[2,4,3,8,6,5,7]` 删除一次最小值。第一行预期输出 `2`，第二行输出剩余元素的数组布局 `3 4 5 8 6 7`。注意 8 仍在 6 前面。这里手写下沉，孩子相等时选左边。

读代码时记住两个条件。在下标从 0 开始、有效长度为 n 的堆里，`i < floor(n / 2)` 表示 i 至少有左孩子。右孩子却可能不存在，访问前还要单独检查。例子中 7 下沉到下标 2 时，只有下标 5 的左孩子，不能再去读下标 6。

### C

```c
#include <stdbool.h>
#include <stdio.h>

bool pop_min(int h[], size_t *n, int *out) {
    if (*n == 0) return false;
    *out = h[0];
    --*n;
    if (*n == 0) return true;
    h[0] = h[*n];
    size_t i = 0;
    while (i < *n / 2) {
        size_t j = 2 * i + 1;
        if (j + 1 < *n && h[j + 1] < h[j]) ++j;
        if (h[i] <= h[j]) break;
        int tmp = h[i]; h[i] = h[j]; h[j] = tmp;
        i = j;
    }
    return true;
}

int main(void) {
    int h[] = {2, 4, 3, 8, 6, 5, 7}, value;
    size_t n = sizeof h / sizeof h[0];
    if (!pop_min(h, &n, &value)) return 1;
    printf("%d\n", value);
    for (size_t i = 0; i < n; ++i) printf("%d ", h[i]);
    putchar('\n');
    return 0;
}
```

`n` 是堆的有效长度，删除后数组本身还有 7 格，但最后一格已不属于堆。返回 `false` 表示空堆，此时不要读取 `out`。

### C++

```cpp
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>

int popMin(std::vector<int>& h) {
    if (h.empty()) throw std::out_of_range("empty heap");
    int value = h.front();
    h.front() = h.back();
    h.pop_back();
    std::size_t i = 0;
    while (i < h.size() / 2) {
        std::size_t j = 2 * i + 1;
        if (j + 1 < h.size() && h[j + 1] < h[j]) ++j;
        if (h[i] <= h[j]) break;
        std::swap(h[i], h[j]);
        i = j;
    }
    return value;
}

int main() {
    std::vector<int> h{2, 4, 3, 8, 6, 5, 7};
    std::cout << popMin(h) << '\n';
    for (int value : h) std::cout << value << ' ';
    std::cout << '\n';
}
```

### Python 3

```python
def pop_min(h):
    if not h:
        raise IndexError("empty heap")
    value = h[0]
    last = h.pop()
    if not h:
        return value
    h[0] = last
    i = 0
    while i < len(h) // 2:
        j = 2 * i + 1
        if j + 1 < len(h) and h[j + 1] < h[j]:
            j += 1
        if h[i] <= h[j]:
            break
        h[i], h[j] = h[j], h[i]
        i = j
    return value


h = [2, 4, 3, 8, 6, 5, 7]
print(pop_min(h))
print(*h)
```

`h.pop()` 删除末尾元素。若原来只有一个元素，这次调用后列表已经为空，再写 `h[0]` 就会越界。

### Rust

```rust
fn pop_min(h: &mut Vec<i32>) -> Option<i32> {
    if h.is_empty() { return None; }
    let value = h.swap_remove(0);
    let mut i = 0;
    while i < h.len() / 2 {
        let mut j = 2 * i + 1;
        if j + 1 < h.len() && h[j + 1] < h[j] { j += 1; }
        if h[i] <= h[j] { break; }
        h.swap(i, j);
        i = j;
    }
    Some(value)
}

fn main() {
    let mut h = vec![2, 4, 3, 8, 6, 5, 7];
    if let Some(value) = pop_min(&mut h) { println!("{value}"); }
    for x in h { print!("{x} "); }
    println!();
}
```

`swap_remove(0)` 取出下标 0 的值，用末尾元素补位并缩短向量。它只完成补位，下沉仍需自己实现。

### Zig

```zig
const std = @import("std");

fn popMin(h: []i32, n: *usize) ?i32 {
    if (n.* == 0) return null;
    const value = h[0];
    n.* -= 1;
    if (n.* == 0) return value;
    h[0] = h[n.*];
    var i: usize = 0;
    while (i < n.* / 2) {
        var j = 2 * i + 1;
        if (j + 1 < n.* and h[j + 1] < h[j]) j += 1;
        if (h[i] <= h[j]) break;
        std.mem.swap(i32, &h[i], &h[j]);
        i = j;
    }
    return value;
}

pub fn main() void {
    var h = [_]i32{ 2, 4, 3, 8, 6, 5, 7 };
    var n: usize = h.len;
    const value = popMin(&h, &n) orelse return;
    std.debug.print("{d}\n", .{value});
    for (h[0..n]) |x| std.debug.print("{d} ", .{x});
    std.debug.print("\n", .{});
}
```

### Java

```java
import java.util.NoSuchElementException;

public class Main {
    private final int[] h = {2, 4, 3, 8, 6, 5, 7};
    private int n = h.length;

    int popMin() {
        if (n == 0) throw new NoSuchElementException("empty heap");
        int value = h[0];
        h[0] = h[--n];
        int i = 0;
        while (i < n / 2) {
            int j = 2 * i + 1;
            if (j + 1 < n && h[j + 1] < h[j]) ++j;
            if (h[i] <= h[j]) break;
            int tmp = h[i]; h[i] = h[j]; h[j] = tmp;
            i = j;
        }
        return value;
    }

    public static void main(String[] args) {
        Main heap = new Main();
        System.out.println(heap.popMin());
        for (int i = 0; i < heap.n; i++) System.out.print(heap.h[i] + " ");
        System.out.println();
    }
}
```

### Kotlin

```kotlin
fun popMin(h: MutableList<Int>): Int {
    if (h.isEmpty()) throw NoSuchElementException("empty heap")
    val value = h[0]
    val last = h.removeAt(h.lastIndex)
    if (h.isEmpty()) return value
    h[0] = last
    var i = 0
    while (i < h.size / 2) {
        var j = 2 * i + 1
        if (j + 1 < h.size && h[j + 1] < h[j]) j++
        if (h[i] <= h[j]) break
        val tmp = h[i]
        h[i] = h[j]
        h[j] = tmp
        i = j
    }
    return value
}

fun main() {
    val h = arrayListOf(2, 4, 3, 8, 6, 5, 7)
    println(popMin(h))
    println(h.joinToString(" "))
}
```

## 常见误区

- **“最小堆的数组是升序的。”** 堆只保证局部父子关系，非根元素的全局先后没有保证。
- **“孩子下标是 2i 和 2i+1。”** 这是从 1 开始编号时常见的写法；本课从 0 开始，必须加 1 和加 2。
- **“删除根后拿任意元素补上即可。”** 末尾元素补根保持完全二叉树形状，然后仍须下沉修复堆序。

## 选择题

对下标从 0 开始、数组表示的二叉最小堆，删除根后的第一步通常是什么？

- A. 直接返回下标 1，数组不用变化
- B. 用数组末尾元素补根，再向下恢复堆序
- C. 把所有元素整体左移一格，结束
- D. 交换根的两个孩子，结束

**答案：B。** 末尾补根保留完全二叉树的存储形状，之后沿较小孩子方向下沉。A 只适用于读取根的值，不能完成删除；C、D 都没有保证父子堆序恢复。

## 开放题

怎样用最小堆实现优先队列，查看最小值、插入元素和删除最小值各要花多少时间？

## 面试追问

**从最后一个非叶节点开始，依次向根做下沉调整，为什么建堆的时间上界能从 O(n log n) 收紧到 O(n)？**

看所有节点合计最多下沉多少层。n 个节点中，最多 `⌊n/2⌋` 个节点能下沉至少 1 层，最多 `⌊n/4⌋` 个能下沉至少 2 层，依此类推。把每一层可能发生的下沉次数相加，小于 `n/2 + n/4 + n/8 + … = n`，所以建堆用时 O(n)。

**删除最小值后，根是 7，左右孩子分别是 4 和 3。既然都比 7 小，能随便挑一个交换吗？** 若先换 4，根会变成 4，但右孩子 3 仍比它小。接下来沿左子树调整也修不到右边。换较小的 3 才能一次修好这一层，随后只需追踪 7 所在的子树。

## 参考资料

- [Python 官方文档：Heap Queue Algorithm](https://docs.python.org/3/library/heapq.html)
