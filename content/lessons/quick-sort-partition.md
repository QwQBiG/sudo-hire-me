---
slug: "quick-sort-partition"
title: "快速排序的原地分区"
subject: "数据结构与算法"
description: "用末元素作 pivot 手算 Lomuto 分区，分清 pivot 已就位与整个数组已排序。"
order: 55
minutes: 21
lab: "quick-partition"
objectives: ["维持小于区、不小于区与待检查区的不变量", "手算交换和 pivot 最终位置", "解释固定末元素 pivot 的最坏情况"]
prerequisites: ["sorting-stability", "merge-sort"]
---

# 快速排序的原地分区

## 先解决一个更小的目标

快速排序（Quicksort）的关键不是一次就把全数组排好，而是先选一个基准值（Pivot），做分区（Partition）：让它左侧都**小于**它，右侧都**不小于**它，并把 pivot 放到最终下标。然后只需递归排序左右两个子区间。

本课固定使用 **Lomuto 分区的一种严格小于变体**：选当前子数组的末元素作 pivot。对 `[8,3,6,2,5]`，pivot 是 5；扫描前四项后得到 `[3,2,6,8,5]`，最后把 5 与位置 2 的 6 交换，得到 `[3,2,5,8,6]`。5 已在最终位置，但左右两段 `[3,2]`、`[8,6]` 仍没排好。这与“分区后整数组已排序”截然不同。

## 三段边界不变量

令 `i` 为“小于区”的下一个位置，`j` 为当前待检查位置；在扫描过程中始终保持：

```text
[0,i)       均 < pivot
[i,j)       均 >= pivot
[j,last)    尚未检查
[last]      pivot 本身
```

若 `a[j]<pivot`，交换 `a[i]` 与 `a[j]`，再让 `i++`；否则只让 `j++`。因此一次操作后上面的三段性质仍成立。扫描完，`i` 就是 pivot 应放的位置；交换 `a[i]` 与末元素。处理子数组 `[lo,hi]` 时，把区间起点 0 改成 `lo` 即可。

## 一轮手算

| 检查 | 动作 | 数组 | i 的新值 |
| --- | --- | --- | --- |
| 8 | `8≥5`，不交换 | `[8,3,6,2,5]` | 0 |
| 3 | `3<5`，交换下标 0、1 | `[3,8,6,2,5]` | 1 |
| 6 | `6≥5`，不交换 | `[3,8,6,2,5]` | 1 |
| 2 | `2<5`，交换下标 1、3 | `[3,2,6,8,5]` | 2 |
| 扫描结束 | 交换下标 2 与末位 | `[3,2,5,8,6]` | pivot 下标 2 |

实验让你先判断当前值应归“小于”还是“不小于”，选择错误时不推进；重复值预设里，与 pivot 相等的值留在右侧。下次递归分别处理 `[3,2]` 和 `[8,6]`，**不再包含**下标 2 的 pivot。

## 面试回答

Lomuto 分区可选末元素作 pivot，扫描其他元素，用 `i` 划出 `<pivot` 的区域，用 `j` 逐个检查：小于则与 `i` 交换并扩大左区，不小于则留在右区；最后把 pivot 换到 `i`。一次分区 `O(n)` 时间、`O(1)` 额外空间，只保证 pivot 位置正确，不保证两侧各自有序。快速排序递归处理 pivot 两侧；分区近似均衡时 `O(n log n)`，固定末元素遇到已排序或大量相等元素时可退化为 `O(n²)`，递归栈最坏 `O(n)`。这种原地交换版本通常不稳定。

## 与归并排序的关键区别

归并先把两个半边排好，再用辅助空间合并；快排先在原数组里分区，再分别处理两边。典型数组归并排序稳定、时间最坏 `O(n log n)`、需 `O(n)` 辅助数组；本课的快排分区原地、但整体最坏可能 `O(n²)` 且通常不稳定。换成随机 pivot 可改善对固定输入的**期望**表现，但不消灭所有随机结果下的最坏情况；重复键很多时可考虑三路分区，把等于 pivot 的区域单独处理。

## 多语言示例

输入 `[8,3,6,2,5]`。先独立做一次分区并打印基准下标、当前数组，再递归排序两侧。预期输出三行。

```text
pivot index 2
3 2 5 8 6
2 3 5 6 8
```

分区要求区间非空，递归排序在区间为空或长度为 1 时直接结束。下标参数使用闭区间 `[lo,hi]`，约定数组长度在索引类型范围内。Rust 和 Zig 用切片表示子数组，切片内的下标从 0 开始。

### C

```c
#include <stdio.h>

void swap(int *x, int *y) {
    int t = *x;
    *x = *y;
    *y = t;
}

int partition(int a[], int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; ++j) {
        if (a[j] < pivot) {
            swap(&a[i], &a[j]);
            ++i;
        }
    }
    swap(&a[i], &a[hi]);
    return i;
}

void quick_sort(int a[], int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quick_sort(a, lo, p - 1);
    quick_sort(a, p + 1, hi);
}

void show(const int a[], int n) {
    for (int i = 0; i < n; ++i) printf("%d%c", a[i], i + 1 == n ? '\n' : ' ');
}

int main(void) {
    int a[] = {8, 3, 6, 2, 5};
    int p = partition(a, 0, 4);
    printf("pivot index %d\n", p);
    show(a, 5);
    quick_sort(a, 0, p - 1);
    quick_sort(a, p + 1, 4);
    show(a, 5);
    return 0;
}
```

### C++

```cpp
#include <iostream>
#include <utility>
#include <vector>

int partitionLomuto(std::vector<int>& a, int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; ++j) {
        if (a[j] < pivot) std::swap(a[i++], a[j]);
    }
    std::swap(a[i], a[hi]);
    return i;
}
void quickSort(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partitionLomuto(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}
void print(const std::vector<int>& a) {
    for (std::size_t i = 0; i < a.size(); ++i)
        std::cout << a[i] << (i + 1 == a.size() ? '\n' : ' ');
}
int main() {
    std::vector<int> a{8, 3, 6, 2, 5};
    int p = partitionLomuto(a, 0, static_cast<int>(a.size()) - 1);
    std::cout << "pivot index " << p << '\n';
    print(a);
    quickSort(a, 0, p - 1);
    quickSort(a, p + 1, static_cast<int>(a.size()) - 1);
    print(a);
}
```

### Python 3

```python
def partition(a, lo, hi):
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i

def quick_sort(a, lo, hi):
    if lo >= hi:
        return
    p = partition(a, lo, hi)
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)

a = [8, 3, 6, 2, 5]
p = partition(a, 0, len(a) - 1)
print('pivot index', p)  # pivot index 2
print(*a)                # 3 2 5 8 6
quick_sort(a, 0, p - 1)
quick_sort(a, p + 1, len(a) - 1)
print(*a)                # 2 3 5 6 8
```

### Rust

```rust
fn partition(a: &mut [i32]) -> usize {
    let last = a.len() - 1;
    let pivot = a[last];
    let mut i = 0;
    for j in 0..last {
        if a[j] < pivot {
            a.swap(i, j);
            i += 1;
        }
    }
    a.swap(i, last);
    i
}

fn quick_sort(a: &mut [i32]) {
    if a.len() < 2 { return; }
    let p = partition(a);
    quick_sort(&mut a[..p]);
    quick_sort(&mut a[p + 1..]);
}

fn show(a: &[i32]) {
    for (i, x) in a.iter().enumerate() {
        if i > 0 { print!(" "); }
        print!("{x}");
    }
    println!();
}

fn main() {
    let mut a = [8, 3, 6, 2, 5];
    let p = partition(&mut a);
    println!("pivot index {p}");
    show(&a);
    quick_sort(&mut a[..p]);
    quick_sort(&mut a[p + 1..]);
    show(&a);
}
```

`a[..p]` 的右端不包含 `p`。即使基准落在第 0 位，左切片也只是空切片，避免了无符号下标减一。

### Zig

```zig
const std = @import("std");

fn partition(a: []i32) usize {
    const last = a.len - 1;
    const pivot = a[last];
    var i: usize = 0;
    for (0..last) |j| {
        if (a[j] < pivot) {
            std.mem.swap(i32, &a[i], &a[j]);
            i += 1;
        }
    }
    std.mem.swap(i32, &a[i], &a[last]);
    return i;
}

fn quickSort(a: []i32) void {
    if (a.len < 2) return;
    const p = partition(a);
    quickSort(a[0..p]);
    quickSort(a[p + 1 ..]);
}

fn show(a: []const i32) void {
    for (a, 0..) |x, i| {
        if (i > 0) std.debug.print(" ", .{});
        std.debug.print("{d}", .{x});
    }
    std.debug.print("\n", .{});
}

pub fn main() void {
    var a = [_]i32{ 8, 3, 6, 2, 5 };
    const p = partition(&a);
    std.debug.print("pivot index {d}\n", .{p});
    show(&a);
    quickSort(a[0..p]);
    quickSort(a[p + 1 ..]);
    show(&a);
}
```

### Java

```java
public class Main {
    static void swap(int[] a, int i, int j) {
        int temp = a[i];
        a[i] = a[j];
        a[j] = temp;
    }

    static int partition(int[] a, int lo, int hi) {
        int pivot = a[hi], i = lo;
        for (int j = lo; j < hi; j++) {
            if (a[j] < pivot) {
                swap(a, i, j);
                i++;
            }
        }
        swap(a, i, hi);
        return i;
    }

    static void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }

    static void show(int[] a) {
        for (int i = 0; i < a.length; i++) {
            if (i > 0) System.out.print(" ");
            System.out.print(a[i]);
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int[] a = {8, 3, 6, 2, 5};
        int p = partition(a, 0, a.length - 1);
        System.out.println("pivot index " + p);
        show(a);
        quickSort(a, 0, p - 1);
        quickSort(a, p + 1, a.length - 1);
        show(a);
    }
}
```

### Kotlin

```kotlin
fun IntArray.swap(i: Int, j: Int) {
    val temp = this[i]
    this[i] = this[j]
    this[j] = temp
}

fun partition(a: IntArray, lo: Int, hi: Int): Int {
    val pivot = a[hi]
    var i = lo
    for (j in lo until hi) {
        if (a[j] < pivot) {
            a.swap(i, j)
            i++
        }
    }
    a.swap(i, hi)
    return i
}

fun quickSort(a: IntArray, lo: Int, hi: Int) {
    if (lo >= hi) return
    val p = partition(a, lo, hi)
    quickSort(a, lo, p - 1)
    quickSort(a, p + 1, hi)
}

fun main() {
    val a = intArrayOf(8, 3, 6, 2, 5)
    val p = partition(a, 0, a.lastIndex)
    println("pivot index $p")
    println(a.joinToString(" "))
    quickSort(a, 0, p - 1)
    quickSort(a, p + 1, a.lastIndex)
    println(a.joinToString(" "))
}
```

## 错误反例

- “分区返回后数组已经排序”：本例 `[3,2,5,8,6]` 明显没有。
- 递归区间继续包含 pivot：可能重复处理已就位元素，边界写错时甚至无法缩小问题。
- 把 `a[j]==pivot` 当成“小于”：那是另一种 `<=` 约定，左右区间不变量必须一起改写，不能只改一处代码。
- 固定末元素处理已排序 `[1,2,3,4,5]`：每次 pivot 都落在一端，递归大小是 `n-1` 与 0，出现平方级工作。

## 选择题

对 `[8,3,6,2,5]` 以末尾元素为基准做一次 Lomuto 分区，得到 `[3,2,5,8,6]`，下标从 0 开始。哪一项可确定？

- A. 整数组已经升序
- B. 下标 2 的 5 已在最终排序位置，左边都小于它、右边都不小于它
- C. 左段 `[3,2]` 必然已排序
- D. 快排在任意输入上都只需 `O(n log n)`

**答案：B。** 分区只确定 pivot 和两侧的大小关系。A、C 被当前数组直接反驳；D 忽略固定 pivot 的退化情况。

## 开放题

以末元素为基准时，快速排序怎样完成一轮 Lomuto 分区，分区结果会怎样影响递归开销？

## 面试追问

**Lomuto 分区返回已经就位的基准下标，为什么递归时要把它排除在两个子区间之外？** 以 `[3, 2, 5, 8, 6]` 为例，基准 5 左边都比它小，右边都不小于它，5 已经就位。若递归时仍把基准算进左区间，在 `[1, 2, 3]` 上选到末尾的 3 时，左区间就会和原区间一样大，递归无法结束。

**Lomuto 分区只把严格小于基准的元素移到左侧，随机选基准能解决全相等数组的退化吗？** 不能。按本课的严格小于规则，基准无论选哪个，左区间都为空，右区间仍有 n − 1 个元素。每轮只排除一个元素，总时间为 Θ(n²)。三路分区把小于、等于、大于基准的元素分开，全相等时一轮扫描就能完成排序。

## 参考资料

- [Clemson University：Lomuto 分区的末元素 pivot 与严格小于变体](https://malloy.people.clemson.edu/courses/3120-2025fall/slidesVids/oct17/paper.pdf)
- [Princeton Algorithms：Quicksort 的分区与最坏情况](https://algs4.cs.princeton.edu/23quicksort/)
