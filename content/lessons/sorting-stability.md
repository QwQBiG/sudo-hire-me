---
slug: "sorting-stability"
title: "排序、稳定性与代价"
subject: "数据结构与算法"
description: "让相同键带着原始编号排序，观察为何结果有序仍可能改变记录的先后。"
order: 52
minutes: 20
lab: "sorting"
objectives: ["用具体数据解释排序稳定性", "推导插入排序和选择排序的一轮操作", "区分时间复杂度、额外空间和稳定性"]
prerequisites: ["array-linked-list", "complexity"]
---

# 排序、稳定性与代价

## 面试回答

排序（Sorting）按键重排元素；稳定排序（Stable Sort）保留相等键的原有相对次序。只右移严格更大键的插入排序（Insertion Sort）稳定，最好时间 Θ(n)、最坏 Θ(n²)；直接交换最小值的选择排序（Selection Sort）比较次数始终为 Θ(n²)，这种实现不稳定。两者的原地版本额外空间均为 O(1)。典型数组归并排序（Merge Sort）稳定且时间为 Θ(n log n)，但需 O(n) 辅助数组；典型原地快速排序（Quicksort）平均时间 O(n log n)、最坏 O(n²)，通常不稳定。选择前要说明稳定性、数据规模与有序程度、额外空间和最坏情况要求。

## 从一个看似排好的结果开始

假设每条记录有一个用于比较的整数键，字母是它在原输入中的编号：

```text
输入：2a  2b  1  3
```

`2a` 与 `2b` 的键都为 2。只按键看，`1  2b  2a  3` 和 `1  2a  2b  3` 都已升序；若这些是“同分考生”，两种结果的同分先后却不同。稳定性讨论的是相等键记录的**相对次序**，不是排序结果有没有序。[MIT OpenCourseWare：Stable Sorting](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/resources/lec11/)

比较时只看整数键，字母不参与大小判断。若把字母也放进比较键，`2a` 与 `2b` 就不再是“相等键”，也无法用这组数据检验稳定性。

## 插入排序：把新元素放进已排序前缀

插入排序在第 i 轮之前，保证下标 `0..i-1` 的前缀已排序。取出下标 i 的元素，向左比较；只有左侧键**严格大于**它，才把左侧元素向右搬移一格，最后填入空位。

| 轮次 | 取出的元素 | 搬移后放入 | 整个数组 |
| --- | --- | --- | --- |
| 初始 | 无 | 第一个元素可视为已排序 | `2a  2b  1  3` |
| i=1 | `2b` | 与 `2a` 相等，不搬移 | `2a  2b  1  3` |
| i=2 | `1` | `2b`、`2a` 各右移一格 | `1  2a  2b  3` |
| i=3 | `3` | 左边的键不大于 3 | `1  2a  2b  3` |

这里 `2b` 不会越过相等的 `2a`。条件若误写成“大于或等于就搬移”，相等键也会被跨过，稳定性的结论便不再成立。可以用循环不变量（Loop Invariant）说明正确性：开始时长度为 1 的前缀有序；每轮把一个元素插到有序前缀的正确位置；最后整个数组有序。[MIT OpenCourseWare：Insertion Sort, Merge Sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-3-insertion-sort-merge-sort/)

```javascript
function insertionSort(items) {
  const a = items.slice();
  for (let i = 1; i < a.length; i++) {
    const current = a[i];
    let j = i - 1;
    while (j >= 0 && a[j].key > current.key) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = current;
  }
  return a;
}
```

代码返回新数组，因此**这段代码整体**还要为副本使用 O(n) 空间；如果允许直接修改输入数组，排序核心只需一个临时元素及下标，额外空间 O(1)。讨论“原地”时必须说清是否把复制输入的空间计入。输入基本有序时搬移少；若完全逆序，每个新元素都要越过前缀中的多个元素。

## 选择排序：找到最小值后交换

本课的选择排序在第 i 轮扫描剩余位置，找到最小键的一个位置，再与位置 i 交换。为避免额外交换，相等键时保留先发现的最小位置。

对 `2a  2b  1  3` 的第一轮，最小键 1 在下标 2，于是把 `1` 和下标 0 的 `2a` 交换：

```text
2a  2b  1  3
 ↓       ↓
1   2b  2a 3
```

后续两轮按键完成排序，但 `2b` 已排在原本更早的 `2a` 前面。选择排序的**这种直接交换实现**不稳定；不能由“选择最小值”几个字断言所有变体都必须不稳定。保持稳定的选择排序变体可以把最小元素取出，再整体移动中间记录，但移动代价不同。[MIT OpenCourseWare：Stable Sorting](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/resources/lec11/)

## 三种代价不要混为一谈

以下 n 为元素数，比较操作视为 O(1)；空间指不计输入与最终输出的常规辅助空间。归并、快速排序的结果与具体实现有关，表中只讨论注明的典型版本。

| 算法与实现 | 最好时间 | 平均时间 | 最坏时间 | 额外空间 | 稳定性 |
| --- | --- | --- | --- | --- | --- |
| 原地插入排序，仅在左键更大时搬移 | Θ(n) | Θ(n²) | Θ(n²) | O(1) | 稳定 |
| 原地选择排序，最小元素直接交换到前端 | Θ(n²) | Θ(n²) | Θ(n²) | O(1) | 不稳定 |
| 数组归并排序，合并时相等键先取左侧 | Θ(n log n) | Θ(n log n) | Θ(n log n) | O(n) | 稳定 |
| 常见原地划分的快速排序 | O(n log n) | O(n log n) | O(n²) | 递归栈，依划分而变 | 通常不稳定 |

选择排序不管输入是否已经有序，每轮仍扫描剩余部分，因此比较次数为 `(n−1)+(n−2)+…+1 = n(n−1)/2`。它最多进行 n−1 次“非自身”交换，但比较少与交换少是不同指标。插入排序在已排序输入中通常每轮只做一次边界比较，总体为 Θ(n)；在逆序输入中比较和搬移总数都可达 Θ(n²)。[OpenDSA：Sorting Algorithms](https://opendsa-server.cs.vt.edu/ODSA/Books/CSC3280/html/SortingEmpirical.html)

归并排序先把问题拆成较小子数组，再线性合并；“相等先取左侧”是稳定性的关键。如果合并时相等键先取右侧，可能打破原顺序。经典数组合并需要额外数组；不能把“递归深度 O(log n)”误当成总辅助空间。快速排序的划分若长期极不均衡，时间可能退化到 O(n²)；不同主元选择与实现会改变平均、最坏以及栈深分析。[MIT OpenCourseWare：Insertion Sort, Merge Sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-3-insertion-sort-merge-sort/)

## 多语言示例

把每条记录写成 `(键, 标签)`，标签用来辨认原始记录。下面都直接修改输入序列，预期输出 `1 2a 2b 3`。把循环里的严格大于改成大于等于，再用相同输入运行，就会得到 `1 2b 2a 3`。两次数字都排好了，只有第一次保留了同分者的顺序。

排序核心只用固定数量的临时变量。为显示结果而拼接的字符串单独算作输出开销。

### C

```c
#include <stdio.h>

typedef struct {
    int key;
    const char *label;
} Item;

void insertion_sort(Item a[], size_t n) {
    for (size_t i = 1; i < n; ++i) {
        Item current = a[i];
        size_t j = i;
        while (j > 0 && a[j - 1].key > current.key) {
            a[j] = a[j - 1];
            --j;
        }
        a[j] = current;
    }
}

int main(void) {
    Item a[] = {{2, "2a"}, {2, "2b"}, {1, "1"}, {3, "3"}};
    size_t n = sizeof a / sizeof a[0];
    insertion_sort(a, n);
    for (size_t i = 0; i < n; ++i)
        printf("%s%c", a[i].label, i + 1 == n ? '\n' : ' ');
    return 0;
}
```

`j` 是空位的下标。先检查 `j > 0` 再计算 `j - 1`，以免无符号下标从零回绕。

### C++

```cpp
#include <iostream>
#include <vector>

struct Item {
    int key;
    const char* label;
};

void insertionSort(std::vector<Item>& a) {
    for (std::size_t i = 1; i < a.size(); ++i) {
        Item current = a[i];
        std::size_t j = i;
        while (j > 0 && a[j - 1].key > current.key) {
            a[j] = a[j - 1];
            --j;
        }
        a[j] = current;
    }
}

int main() {
    std::vector<Item> a{{2, "2a"}, {2, "2b"}, {1, "1"}, {3, "3"}};
    insertionSort(a);
    for (std::size_t i = 0; i < a.size(); ++i)
        std::cout << a[i].label << (i + 1 == a.size() ? '\n' : ' ');
}
```

`current` 保存一份值。若改为指向 `a[i]` 的引用，第一次右移就会改写这个位置，丢掉准备插入的元素。

### Python 3

```python
def insertion_sort(a):
    for i in range(1, len(a)):
        current = a[i]
        j = i
        while j > 0 and a[j - 1][0] > current[0]:
            a[j] = a[j - 1]
            j -= 1
        a[j] = current

items = [(2, '2a'), (2, '2b'), (1, '1'), (3, '3')]
insertion_sort(items)
print(*(label for key, label in items))
```

比较元组的第 0 项。若直接比较整个元组，同分时还会按标签排序。试着调换输入中 2a 和 2b 的位置，稳定排序应当让 2b 先出现。

### Rust

```rust
fn insertion_sort(a: &mut [(i32, &str)]) {
    for i in 1..a.len() {
        let current = a[i];
        let mut j = i;
        while j > 0 && a[j - 1].0 > current.0 {
            a[j] = a[j - 1];
            j -= 1;
        }
        a[j] = current;
    }
}

fn main() {
    let mut a = [(2, "2a"), (2, "2b"), (1, "1"), (3, "3")];
    insertion_sort(&mut a);
    println!("{}", a.map(|x| x.1).join(" "));
}
```

本例的元组由整数和字符串切片组成，可以按值复制。排序只比较 `.0`，输出只显示 `.1`。

### Zig

```zig
const std = @import("std");
const Item = struct { key: i32, label: []const u8 };

fn insertionSort(a: []Item) void {
    var i: usize = 1;
    while (i < a.len) : (i += 1) {
        const current = a[i];
        var j = i;
        while (j > 0 and a[j - 1].key > current.key) {
            a[j] = a[j - 1];
            j -= 1;
        }
        a[j] = current;
    }
}

pub fn main() void {
    var a = [_]Item{
        .{ .key = 2, .label = "2a" }, .{ .key = 2, .label = "2b" },
        .{ .key = 1, .label = "1" }, .{ .key = 3, .label = "3" },
    };
    insertionSort(&a);
    for (a, 0..) |item, i| {
        if (i > 0) std.debug.print(" ", .{});
        std.debug.print("{s}", .{item.label});
    }
    std.debug.print("\n", .{});
}
```

外层从 1 开始并在访问前检查 `i < a.len`。空切片和单元素切片都不需要任何搬移。

### Java

```java
public class Main {
    record Item(int key, String label) {}

    static void insertionSort(Item[] a) {
        for (int i = 1; i < a.length; ++i) {
            Item current = a[i];
            int j = i;
            while (j > 0 && a[j - 1].key() > current.key()) {
                a[j] = a[j - 1];
                --j;
            }
            a[j] = current;
        }
    }

    public static void main(String[] args) {
        Item[] a = {
            new Item(2, "2a"), new Item(2, "2b"),
            new Item(1, "1"), new Item(3, "3")
        };
        insertionSort(a);
        for (int i = 0; i < a.length; ++i) {
            if (i > 0) System.out.print(" ");
            System.out.print(a[i].label());
        }
        System.out.println();
    }
}
```

可用 Java 17 及以上版本运行。数组里搬移的是记录引用，记录内部的键和标签始终一起移动。

### Kotlin

```kotlin
data class Item(val key: Int, val label: String)

fun insertionSort(a: Array<Item>) {
    for (i in 1 until a.size) {
        val current = a[i]
        var j = i
        while (j > 0 && a[j - 1].key > current.key) {
            a[j] = a[j - 1]
            --j
        }
        a[j] = current
    }
}

fun main() {
    val a = arrayOf(Item(2, "2a"), Item(2, "2b"), Item(1, "1"), Item(3, "3"))
    insertionSort(a)
    println(a.joinToString(" ") { it.label })
}
```

`val a` 固定了变量所引用的数组。排序仍能改写数组里的位置，调用结束后直接读取原数组即可。

## 在实验里看什么

网站同时对同一组数据运行上述插入排序与直接交换的选择排序。每按一次“下一轮”，两边各完成一次外层循环；它不是按真实运行时间同步。先用相同键数据观察第一轮后的 `2a` 与 `2b`，再切换“已经有序”和“逆序”，比较键比较次数与数据搬移、交换次数。

计数只服务于当前四个元素的具体实现，不是性能基准测试。插入排序的“搬移次数”只计把已有元素右移；选择排序的“交换次数”计两位置交换，二者不能直接相加或拿数值大小判断谁一定更快。

## 常见误区

- **“输出升序就说明算法稳定。”** 同键元素可能被换序，必须给相等键加可识别编号。
- **“选择排序的交换少，所以时间是 O(n)。”** 寻找每轮最小值仍要做二次量级比较。
- **“插入排序始终是 O(n²)。”** 对已经有序的输入，这种实现仅需线性比较与常数额外空间。
- **“任何归并排序都自然稳定。”** 合并时相等键的取出规则也要满足稳定性。
- **“空间 O(1) 是代码无条件成立的。”** 如果先复制输入并保留副本，就要把复制占用的 O(n) 空间计入该函数。

## 选择题

对 `2a、2b、1` 只按整数键升序排序，哪种结果能证明所用实现不稳定？

- A. `1、2a、2b`
- B. `1、2b、2a`
- C. `2a、2b、1`
- D. `2b、2a、1`

**答案：B。** B 已按键升序，但两个键为 2 的记录相对次序从 `2a` 在前变为 `2b` 在前，违反稳定性。A 既有序又保持相对次序；C、D 没按键完成升序，不能拿它们证明一个“已完成排序”的稳定性结果。

## 开放题

排序的稳定性是什么意思，比较常见排序算法时你还会考虑哪些时间和空间代价？

## 面试追问

**要按分数从高到低排列，同分时按姓名升序，分两次排序该先排什么？** 先按姓名升序，再对分数做稳定的降序排序。假设按姓名排完是 `A 90、B 95、C 90`，第二次排序得到 `B 95、A 90、C 90`，同分的 A 仍在 C 前面。[Python Sorting HOW TO：Sort Stability](https://docs.python.org/3/howto/sorting.html#sort-stability-and-complex-sorts)

**记录很多，直接用原地快速排序合适吗？** 先看同分记录能否打乱，以及能否接受最坏 Θ(n²) 的时间。若同分时要保留报名顺序，且允许 O(n) 辅助空间，可以用数组归并排序。合并时遇到同分，先取左半段的记录，就能保留原有次序，最坏时间为 Θ(n log n)。

## 参考资料

- [MIT OpenCourseWare：Insertion Sort, Merge Sort](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-3-insertion-sort-merge-sort/)
- [MIT OpenCourseWare：Stable Sorting](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/resources/lec11/)
- [Python 文档：Sort Stability and Complex Sorts](https://docs.python.org/3/howto/sorting.html#sort-stability-and-complex-sorts)
