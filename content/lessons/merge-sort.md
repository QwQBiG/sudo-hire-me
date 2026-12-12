---
slug: "merge-sort"
title: "归并排序：分开再有序合并"
subject: "数据结构与算法"
description: "让两个相同键带着原编号参与归并，观察稳定性来自相等时先取左边。"
order: 54
minutes: 20
lab: "workbench"
objectives: ["手算拆分和两路合并", "解释相等键时的稳定性条件", "说明 O(n log n) 时间与 O(n) 辅助空间"]
prerequisites: ["sorting-stability", "recursion"]
---

# 归并排序：分开再有序合并

## 把大问题拆成两个已排序半边

归并排序（Merge Sort）的递归思路是：把数组分成左右两半，分别排好序，再把**两个有序序列**合并成一个有序序列。本课用记录 `4a,2,4b,1`：数字是比较键，a、b 是原始身份标签，不参与大小比较。最终应为 `1,2,4a,4b`，两个键为 4 的记录保持原相对顺序。

合并时只比较两个半边当前最前面的元素。较小者进入输出；若键相等，**先取左半边**。因为最初左半边记录在右半边记录之前，这条相等时的规则保住跨半边的原有先后。若各半边的递归排序也稳定，整个归并排序才稳定。

## 逐步推演

### 一分为二

`[4a,2,4b,1]` 拆成左 `[4a,2]`、右 `[4b,1]`；各自再拆成单元素 `[4a] [2] [4b] [1]`。单元素天然有序，递归在长度不超过 1 时停止。

### 合并左半边

比较 `[4a]` 与 `[2]` 的首项，键 `2<4`，先取 2；再取剩余的 4a，得到左有序段 `[2,4a]`。

### 合并右半边

比较 `[4b]` 与 `[1]`，先取 1，再取 4b，得到右有序段 `[1,4b]`。此时两个长度为 2 的半边都已排序，才能做最后归并。

### 最后归并前两次比较

比较左首 2 与右首 1，取 1；再比较左首 2 与右首 4b，取 2。输出前缀 `[1,2]`，剩余左 `[4a]`、右 `[4b]`。

### 相等键先取左侧

比较 4a 与 4b，键都为 4；按 `左键≤右键就取左`，先放 4a，再放 4b。结果 `[1,2,4a,4b]`。若相等时总先取右侧，会变成 `[1,2,4b,4a]`，仍按键有序，却**不稳定**。

## 时间、空间和边界

每层归并总共处理 `n` 个元素，拆分深度约为 `log₂n`，所以时间 `O(n log n)`，最好与最坏在这个基本实现里都是这个量级。用一块与输入等长的辅助数组存合并结果，额外数组空间 `O(n)`；递归调用栈 `O(log n)`，被前者涵盖。单独两个有序段的合并是 `O(n)`，不能误把整个归并排序说成 `O(n)`。

空数组和单元素数组无需合并。这里是**数组上的典型自顶向下实现**；链表归并可以采用不同链接策略，不能把本课的数组辅助空间无条件推广到一切归并排序实现。

## 面试回答

归并排序递归拆分数组至长度为 0 或 1，再按顺序把两个已排序半边线性合并。数组版每层工作 `O(n)`、深度 `O(log n)`，时间 `O(n log n)`，通常需要 `O(n)` 辅助数组。相同键在合并时先取左半边、且子问题处理也稳定，整个排序稳定；若相等时先取右边，则结果虽有序但可能改变相等键的原相对次序。

## 多语言示例

输入 `4a,2,4b,1`，按数字键比较，身份标签只用于输出。预期得到 `1 2 4a 4b`。仅把比较左右数字键的 `<=` 改成 `<` 后再运行，对比两条 4 的顺序。

七个版本都用左闭右开区间 `[lo, hi)`。`left == mid` 表示左半段已经用完，`right == hi` 表示右半段已经用完。先判断边界，再读两边的键。所有递归调用共用一个与输入等长的缓冲区 `aux`，每次合并后只写回当前区间。

### C

```c
#include <stdio.h>

typedef struct {
    int key;
    const char *tag;
} Item;

void merge_sort(Item a[], Item aux[], size_t lo, size_t hi) {
    if (hi - lo <= 1) return;
    size_t mid = lo + (hi - lo) / 2;
    merge_sort(a, aux, lo, mid);
    merge_sort(a, aux, mid, hi);

    size_t left = lo, right = mid;
    for (size_t k = lo; k < hi; ++k) {
        if (left == mid) aux[k] = a[right++];
        else if (right == hi) aux[k] = a[left++];
        else if (a[left].key <= a[right].key) aux[k] = a[left++];
        else aux[k] = a[right++];
    }
    for (size_t k = lo; k < hi; ++k) a[k] = aux[k];
}

int main(void) {
    Item a[] = {{4, "a"}, {2, ""}, {4, "b"}, {1, ""}};
    enum { n = sizeof a / sizeof a[0] };
    Item aux[n];
    merge_sort(a, aux, 0, n);
    for (size_t i = 0; i < n; ++i)
        printf("%d%s%c", a[i].key, a[i].tag, i + 1 == n ? '\n' : ' ');
    return 0;
}
```

### C++

```cpp
#include <iostream>
#include <vector>

struct Item { int key; char tag; };

void mergeSort(std::vector<Item>& a, std::vector<Item>& aux, int lo, int hi) {
    if (hi - lo <= 1) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, aux, lo, mid);
    mergeSort(a, aux, mid, hi);
    int left = lo, right = mid;
    for (int k = lo; k < hi; ++k) {
        if (left == mid) aux[k] = a[right++];
        else if (right == hi) aux[k] = a[left++];
        else if (a[left].key <= a[right].key) aux[k] = a[left++];
        else aux[k] = a[right++];
    }
    for (int k = lo; k < hi; ++k) a[k] = aux[k];
}

int main() {
    std::vector<Item> a{{4,'a'},{2,' '},{4,'b'},{1,' '}};
    std::vector<Item> aux(a.size());
    mergeSort(a, aux, 0, static_cast<int>(a.size()));
    for (std::size_t i = 0; i < a.size(); ++i) {
        const Item& item = a[i];
        if (i > 0) std::cout << ' ';
        std::cout << item.key;
        if (item.tag != ' ') std::cout << item.tag;
    }
    std::cout << '\n';
}
```

### Python 3

```python
items = [(4, 'a'), (2, ''), (4, 'b'), (1, '')]
aux = [None] * len(items)

def merge_sort(lo, hi):
    if hi - lo <= 1:
        return
    mid = lo + (hi - lo) // 2
    merge_sort(lo, mid)
    merge_sort(mid, hi)
    left, right = lo, mid
    for k in range(lo, hi):
        if left == mid:
            aux[k] = items[right]; right += 1
        elif right == hi:
            aux[k] = items[left]; left += 1
        elif items[left][0] <= items[right][0]:
            aux[k] = items[left]; left += 1
        else:
            aux[k] = items[right]; right += 1
    for k in range(lo, hi):
        items[k] = aux[k]

merge_sort(0, len(items))
print(' '.join(str(key) + tag for key, tag in items))  # 1 2 4a 4b
```

### Rust

```rust
#[derive(Clone, Copy)]
struct Item {
    key: i32,
    tag: &'static str,
}

fn merge_sort(a: &mut [Item], aux: &mut [Item], lo: usize, hi: usize) {
    if hi - lo <= 1 { return; }
    let mid = lo + (hi - lo) / 2;
    merge_sort(a, aux, lo, mid);
    merge_sort(a, aux, mid, hi);

    let (mut left, mut right) = (lo, mid);
    for k in lo..hi {
        if left < mid && (right == hi || a[left].key <= a[right].key) {
            aux[k] = a[left];
            left += 1;
        } else {
            aux[k] = a[right];
            right += 1;
        }
    }
    a[lo..hi].copy_from_slice(&aux[lo..hi]);
}

fn main() {
    let mut a = [
        Item { key: 4, tag: "a" }, Item { key: 2, tag: "" },
        Item { key: 4, tag: "b" }, Item { key: 1, tag: "" },
    ];
    let mut aux = a;
    let n = a.len();
    merge_sort(&mut a, &mut aux, 0, n);
    for (i, item) in a.iter().enumerate() {
        if i > 0 { print!(" "); }
        print!("{}{}", item.key, item.tag);
    }
    println!();
}
```

### Zig

```zig
const std = @import("std");
const Item = struct { key: i32, tag: []const u8 };

fn mergeSort(a: []Item, aux: []Item, lo: usize, hi: usize) void {
    if (hi - lo <= 1) return;
    const mid = lo + (hi - lo) / 2;
    mergeSort(a, aux, lo, mid);
    mergeSort(a, aux, mid, hi);

    var left = lo;
    var right = mid;
    for (lo..hi) |k| {
        if (left < mid and (right == hi or a[left].key <= a[right].key)) {
            aux[k] = a[left];
            left += 1;
        } else {
            aux[k] = a[right];
            right += 1;
        }
    }
    @memcpy(a[lo..hi], aux[lo..hi]);
}

pub fn main() void {
    var a = [_]Item{
        .{ .key = 4, .tag = "a" }, .{ .key = 2, .tag = "" },
        .{ .key = 4, .tag = "b" }, .{ .key = 1, .tag = "" },
    };
    var aux: [a.len]Item = undefined;
    mergeSort(&a, &aux, 0, a.len);
    for (a, 0..) |item, i| {
        if (i > 0) std.debug.print(" ", .{});
        std.debug.print("{d}{s}", .{ item.key, item.tag });
    }
    std.debug.print("\n", .{});
}
```

### Java

```java
public class Main {
    static class Item {
        final int key;
        final String tag;
        Item(int key, String tag) {
            this.key = key;
            this.tag = tag;
        }
    }

    static void mergeSort(Item[] a, Item[] aux, int lo, int hi) {
        if (hi - lo <= 1) return;
        int mid = lo + (hi - lo) / 2;
        mergeSort(a, aux, lo, mid);
        mergeSort(a, aux, mid, hi);

        int left = lo, right = mid;
        for (int k = lo; k < hi; k++) {
            if (left == mid) aux[k] = a[right++];
            else if (right == hi) aux[k] = a[left++];
            else if (a[left].key <= a[right].key) aux[k] = a[left++];
            else aux[k] = a[right++];
        }
        System.arraycopy(aux, lo, a, lo, hi - lo);
    }

    public static void main(String[] args) {
        Item[] a = {new Item(4, "a"), new Item(2, ""),
                    new Item(4, "b"), new Item(1, "")};
        mergeSort(a, new Item[a.length], 0, a.length);
        for (int i = 0; i < a.length; i++) {
            if (i > 0) System.out.print(" ");
            System.out.print(a[i].key + a[i].tag);
        }
        System.out.println();
    }
}
```

### Kotlin

```kotlin
data class Item(val key: Int, val tag: String)

fun mergeSort(a: Array<Item>, aux: Array<Item>, lo: Int, hi: Int) {
    if (hi - lo <= 1) return
    val mid = lo + (hi - lo) / 2
    mergeSort(a, aux, lo, mid)
    mergeSort(a, aux, mid, hi)

    var left = lo
    var right = mid
    for (k in lo until hi) {
        if (left < mid && (right == hi || a[left].key <= a[right].key)) {
            aux[k] = a[left++]
        } else {
            aux[k] = a[right++]
        }
    }
    aux.copyInto(a, lo, lo, hi)
}

fun main() {
    val a = arrayOf(Item(4, "a"), Item(2, ""), Item(4, "b"), Item(1, ""))
    mergeSort(a, a.copyOf(), 0, a.size)
    println(a.joinToString(" ") { it.key.toString() + it.tag })
}
```

## 选择题

最后合并 `[2,4a]` 与 `[1,4b]` 时，若两个 4 相等却先取右边，会怎样？

- A. 结果不再按键升序
- B. 结果仍按键升序，但 4b 会跑到 4a 前，失去稳定性
- C. 时间复杂度自动变成 `O(n²)`
- D. 递归无法终止

**答案：B。** 只按数字键比较，两个 4 的先后不影响有序性，却影响原本的记录顺序。其他选项与取相等元素的方向无关。

## 开放题

归并排序怎样把数组排好序，什么细节决定稳定性，时间和空间成本分别是多少？

## 面试追问

**两个半段排好后，怎样用一次比较判断可以跳过归并？** 若左段最大键 `a[mid-1].key` 不大于右段最小键 `a[mid].key`，两段拼起来就已经有序。相等时左记录本来就在前，直接返回也稳定。在递归调用之后加这条判断，完全有序的输入只需要线性时间，最坏时间仍为 O(n log n)。

**每一层都要合并 n 个元素，为什么辅助数组不用开到 n log n？** 各层使用的是同一块空间。子区间完成归并就把结果写回原数组，父区间可以覆盖缓冲区里的旧内容。所有层累计处理的元素数和同一时刻需要存放的元素数不同。

## 参考资料

- [Princeton Algorithms：Mergesort 的归并与稳定性](https://algs4.cs.princeton.edu/22mergesort/)
