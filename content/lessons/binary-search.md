---
slug: "binary-search"
title: "二分查找"
subject: "数据结构与算法"
description: "每一步都排除一半，靠的是什么？从区间到代码，走完一次查找。"
order: 50
minutes: 15
lab: "binary-search"
objectives: ["确定闭区间的边界","解释每次排除的理由","处理找到和找不到两种结果"]
prerequisites: ["array-linked-list", "complexity"]
---

# 二分查找：每一步为什么能排除一半

## 面试回答

在升序数组中做二分查找（Binary Search），我会维护闭区间（Closed Interval）`[left, right]`，初始为 `[0, n-1]`。若中间值小于目标，左半边连同中点都太小，令 `left = mid + 1`。若中间值大于目标，令 `right = mid - 1`。相等就返回下标，区间变空就说明不存在。每次未命中都至少排除一半候选，数组能常数时间按下标访问，所以最坏时间为 `O(log n)`，迭代的额外空间为 `O(1)`。

## 从零理解：为什么能排除一整段

数组是 `[2, 5, 8, 12, 16, 23, 38]`，目标是 `16`。数组下标从 `0` 开始，因此找到后应该返回 `4`。

顺序查找从 `2` 开始逐个检查，需要看五个元素。二分先看中间的 `12`。因为数组有序，`12` 左边的值都不大于 `12`，不可能等于 `16`，可以一起排除。

关键不是“猜中间”，而是**用有序性证明整段位置不可能包含答案**。本课要求数组按升序排列，允许重复；比较规则在查找期间保持一致。

## 先把区间约定说清楚

闭区间 `[left, right]` 表示两个端点仍是候选位置。初始化为 `left = 0`、`right = 数组长度 - 1`。

中间位置使用 `mid = left + floor((right - left) / 2)`，其中 `floor` 表示向下取整。

例如 `[4, 5]` 的中点为 `4 + floor(1 / 2) = 4`。向下取整让结果保持整数下标；本课始终使用这一约定，不在更新边界时混入其他区间写法。

| 比较结果 | 得到的结论 | 下一步 |
| --- | --- | --- |
| `a[mid] < target` | `mid` 及其左侧都太小 | `left = mid + 1` |
| `a[mid] > target` | `mid` 及其右侧都太大 | `right = mid - 1` |
| `a[mid] == target` | 当前下标就是一个答案 | 返回 `mid` |

只要 `left <= right`，区间里就还有候选位置。`left > right` 表示区间已经空了，目标不存在。

## 一步一步找 16

| 轮次 | left | right | mid | a[mid] | 判断与操作 |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 6 | 3 | 12 | `12 < 16`，令 `left = 4` |
| 2 | 4 | 6 | 5 | 23 | `23 > 16`，令 `right = 4` |
| 3 | 4 | 4 | 4 | 16 | 命中，返回下标 `4` |

第二轮结束后只剩下一个元素，但仍然需要检查。若循环条件误写为 `left < right`，这个位置就可能被遗漏。

再找不存在的 `15`：先排除下标 `0..3`，再排除 `5..6`，最后发现 `16 > 15`，令 `right = 3`。此时 `left = 4 > right = 3`，返回 `-1`。

## 为什么不会漏掉答案

每轮开始都保持一个约定：**如果目标存在且还没返回，那么至少一个目标位置仍在当前区间中**。这叫循环不变量（Loop Invariant）。

初始区间覆盖整个数组，约定成立。每次根据有序性排除不可能的那一侧，约定继续成立。当区间为空时，原数组中也就不存在目标。

同时，每轮未命中都会排除 `mid`，候选元素数量严格减少。因此这个过程不会永远停在同一个区间。

## 多语言示例

先在 `[2, 5, 8, 12, 16, 23, 38]` 里查 `16` 和 `15`，最后在空数组里查 `16`。三行输出依次是 `4`、`-1`、`-1`。第一行是下标，后两行都是未命中，但空数组连一次比较都不需要。

各版本假设数组按非递减顺序排列，长度能用所选的有符号下标类型表示。试着把目标换成 `2`，看看最后只剩下标 `0` 时，循环还会不会执行。

### C

```c
#include <stdio.h>

int search(const int a[], int n, int target) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main(void) {
    const int a[] = {2, 5, 8, 12, 16, 23, 38};
    int n = (int)(sizeof a / sizeof a[0]);
    printf("%d\n", search(a, n, 16));
    printf("%d\n", search(a, n, 15));
    printf("%d\n", search(NULL, 0, 16));
    return 0;
}
```

传入 `NULL` 时长度为零，循环不会解引用指针。若用无符号数算 `0 - 1`，结果会绕回该类型的最大值，闭区间就不能按预期判空。

### C++

```cpp
#include <iostream>
#include <vector>

int search(const std::vector<int>& a, int target) {
    int left = 0, right = static_cast<int>(a.size()) - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main() {
    const std::vector<int> a{2, 5, 8, 12, 16, 23, 38};
    std::cout << search(a, 16) << '\n' << search(a, 15) << '\n'
              << search({}, 16) << '\n';
}
```

先把可表示的长度转成 `int`，再减一。用常量引用传入数组，避免一次查找先复制整个容器。

### Python 3

```python
def search(a, target):
    left, right = 0, len(a) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1


a = [2, 5, 8, 12, 16, 23, 38]
print(search(a, 16))
print(search(a, 15))
print(search([], 16))
```

`//` 向下取整。查找后先检查返回值，再用它取元素，否则在非空列表上 `a[-1]` 会悄悄取出最后一项。

### Rust

```rust
fn search(a: &[i32], target: i32) -> isize {
    let (mut left, mut right) = (0, a.len() as isize - 1);
    while left <= right {
        let mid = left + (right - left) / 2;
        let value = a[mid as usize];
        if value == target { return mid; }
        if value < target { left = mid + 1; }
        else { right = mid - 1; }
    }
    -1
}

fn main() {
    let a = [2, 5, 8, 12, 16, 23, 38];
    println!("{}", search(&a, 16));
    println!("{}", search(&a, 15));
    println!("{}", search(&[], 16));
}
```

边界可以为负，因此用 `isize`。只有进入循环后，才能确定 `mid` 落在数组里并把它转成 `usize`。实际接口也常用 `Option<usize>` 区分找到和缺失。

### Zig

```zig
const std = @import("std");

fn search(a: []const i32, target: i32) isize {
    var left: isize = 0;
    var right = @as(isize, @intCast(a.len)) - 1;
    while (left <= right) {
        const mid = left + @divTrunc(right - left, 2);
        const value = a[@intCast(mid)];
        if (value == target) return mid;
        if (value < target) left = mid + 1 else right = mid - 1;
    }
    return -1;
}

pub fn main() void {
    const a = [_]i32{ 2, 5, 8, 12, 16, 23, 38 };
    std.debug.print("{d}\n{d}\n{d}\n", .{
        search(&a, 16), search(&a, 15), search(&.{}, 16),
    });
}
```

进入循环时 `right - left` 非负，所以 `@divTrunc` 向零取整与这里的向下取整一致。`std.debug.print` 将结果写到标准错误流。

### Java

```java
public class Main {
    static int search(int[] a, int target) {
        int left = 0, right = a.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (a[mid] == target) return mid;
            if (a[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] a = {2, 5, 8, 12, 16, 23, 38};
        System.out.println(search(a, 16));
        System.out.println(search(a, 15));
        System.out.println(search(new int[0], 16));
    }
}
```

写成 `(left + right) / 2` 时两个较大的下标相加可能溢出。用差值的一半加回 `left`，结果不会大于 `right`。

### Kotlin

```kotlin
fun search(a: IntArray, target: Int): Int {
    var left = 0
    var right = a.lastIndex
    while (left <= right) {
        val mid = left + (right - left) / 2
        if (a[mid] == target) return mid
        if (a[mid] < target) left = mid + 1 else right = mid - 1
    }
    return -1
}

fun main() {
    val a = intArrayOf(2, 5, 8, 12, 16, 23, 38)
    println(search(a, 16))
    println(search(a, 15))
    println(search(intArrayOf(), 16))
}
```

`lastIndex` 等于 `size - 1`。空数组的 `lastIndex` 是 `-1`，所以第一次判断 `0 <= -1` 就退出。

## 实验代码

下面的 JavaScript 函数接收按升序排列的有限数值数组和有限数值目标，返回一个命中下标，未命中返回 `-1`。代码不在每次调用中重新验证有序性，因为完整检查本身需要 `O(n)` 时间。

```javascript
function binarySearch(values, target) {
  let left = 0;
  let right = values.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (values[mid] === target) return mid;
    if (values[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}

console.log(binarySearch([2, 5, 8, 12, 16, 23, 38], 16));
console.log(binarySearch([2, 5, 8, 12, 16, 23, 38], 15));
console.log(binarySearch([], 16));
```

```text
4
-1
-1
```

空数组的初始状态是 `left = 0`、`right = -1`，循环一次也不进入，不会访问越界位置。

## 复杂度是怎样得到的

每次未命中后，候选数量至多缩小到原来的一半。大致经历 `n → n/2 → n/4 → ... → 1`，轮次数量与 `log₂ n` 同阶。每轮只做常数次访问和比较，因此最坏时间为 `O(log n)`。

这个结论要求按下标访问和单次比较都为 `O(1)`。普通链表无法直接跳到中间节点，不能把数组上的时间结论原样套过去。迭代版只保留几个变量，额外空间为 `O(1)`；递归版还要计算调用栈空间。

如果输入尚未排序，准备有序数组也有成本。仅做一次查找时，先排序再二分未必划算；对同一份稳定数据反复查找时，排序成本才可能被多次查询分摊。

## 常见误区

- **“有一处逆序也差不多能用。”** 一次逆序就可能破坏排除依据，算法可能丢掉真正的目标。
- **“把 `left = mid + 1` 改成 `left = mid` 没关系。”** 在闭区间写法中，区间可能不再缩小，例如两个候选位置时。
- **“找到重复值就一定找到第一个。”** 这份代码只承诺返回一个命中位置。Java 的 `Arrays.binarySearch` 也不保证命中哪个重复值。[接口说明](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html#binarySearch(int%5B%5D,int))
- **“二分插入也是 `O(log n)`。”** 找插入位置可以是 `O(log n)`，数组中移动元素仍可能需要 `O(n)`。[Python bisect 文档](https://docs.python.org/3/library/bisect.html#performance-notes)

## 选择题

在 `[2, 5, 8, 12, 16, 23, 38]` 中用闭区间二分查找 `16`。初始 `left=0`、`right=6`，每轮排除已确认不匹配的中点。第一轮比较后的正确状态是什么？

- A. `left = 3, right = 6`，保留已经排除的 `12`
- B. `left = 4, right = 6`，保留下标 `4..6`
- C. `left = 0, right = 2`，继续在较小的一侧查找
- D. 直接返回 `4`，因为目标一定紧挨着中点

**答案：B。** 中点为下标 `3`，值为 `12`。目标更大，所以排除下标 `0..3`。A 没有按闭区间规则排除中点；C 方向相反；D 没有检查 `a[4]`，不能提前断言命中。

## 开放题

二分查找怎样缩小区间才不会漏掉目标，迭代实现的时间和空间复杂度各是多少？

## 面试追问

**如果有重复值，怎样找第一个等于目标的位置？** 在闭区间里查找，先把答案初始化为 `-1`。在 `[2, 5, 5, 5, 8]` 中找 5，第一次命中下标 2，先记下它，再令 `right = mid - 1` 继续查左半段。每次命中都更新答案，最终返回下标 1。若从未命中，就返回 `-1`。

**在升序数组上用闭区间二分，中点向下取整。中间值小于目标时，为什么不能把左端点直接移到中点？** 在 `[12, 16]` 里找 16，闭区间初始为 `[0, 1]`，中点向下取整得到 0。若令 `left = mid`，左端点仍为 0，下一轮仍会比较 12，循环无法结束。既然已经排除了下标 0，就应令 `left = mid + 1`。

## 参考资料

- [Princeton Algorithms：BinarySearch 示例](https://algs4.cs.princeton.edu/11model/BinarySearch.java.html)
- [Python：bisect 的插入位置语义与复杂度](https://docs.python.org/3/library/bisect.html)
- [Java：Arrays.binarySearch 的输入与重复值约定](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html)
