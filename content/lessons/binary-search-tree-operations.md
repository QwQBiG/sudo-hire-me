---
slug: "binary-search-tree-operations"
title: "二叉搜索树的查找、插入与删除"
subject: "数据结构与算法"
description: "在一棵具体的搜索树上追踪比较路径与删除三种节点情况，理解复杂度为何依赖树高。"
order: 57
minutes: 24
lab: "workbench"
objectives: ["用左小右大不变量追踪查找与插入", "区分删除叶子、单孩子、双孩子", "解释普通 BST 退化与平衡树的不同"]
prerequisites: ["tree-traversal", "binary-search-boundary"]
---

# 二叉搜索树的查找、插入与删除

## 左边小，右边大

二叉搜索树（Binary Search Tree，BST）是满足顺序约束的二叉树：本课规定键**互不重复**，每个节点的**整个左子树**的键都小于它，整个右子树都大于它。不是只比较直接左右孩子。若允许重复键，必须事先约定“替换旧值、计数、或统一放一侧”，否则插入与查找行为不明确。

初始按 `8,4,12,2,6,10,14` 插入，得到：

```text
        8
      /   \
     4     12
    / \   /  \
   2   6 10  14
```

中序遍历（左子树→根→右子树）得到 `2,4,6,8,10,12,14`。**中序有序**是 BST 的结果，不是所有普通二叉树都自动有序。

## 逐步推演

### 查找 6

从根 8 比较：`6<8` 走左到 4；`6>4` 走右到 6，命中。若找 5，则走 `8→4→6→左侧空链接`，说明当前树里没有 5。每一步只排除一个子树，不扫描同层所有节点。

### 插入 5

沿查找 5 的相同路径 `8→4→6`；6 的左链接为空，把新节点 5 接在那里。插入后 4 的右子树里有 6 和 5，且 `4<5<6<8`，整个子树约束仍成立。

### 删除有两个孩子的 4

此时 4 的左孩子是 2，右孩子是 6（6 的左孩子为 5）。不能直接把 4 的某一个孩子抬上去而丢掉另一个。本课选**中序后继**：右子树中最小的键 5。把 4 位置的键（以及关联值，若有）改为 5，再从 6 的左侧删除原来的 5 节点。

### 检查新树

根 8 的左孩子现在是 5，5 的孩子为 2、6；右侧仍是 12、10、14。中序序列变为 `2,5,6,8,10,12,14`，正好少了原来的 4，没有两个 5。

### 对照另两种删除

在**原树**中，删叶子 2 只需把 `4.left` 设空。插入 5 后若**另作一次独立操作**删除 6，6 只有左孩子 5，可让 `4.right` 直接指向 5。三种删除情形不能在同一棵树的连续状态里随意混用；前两种是与删除 4 不同的假设分支。

## 为什么 O(log n) 不是无条件保证

查找、插入和删除都只沿一条从根向下的路径做常数次工作，或在双孩子删除时再沿右子树找后继，代价是 `O(h)`，`h` 为树高。树近似平衡时 `h=O(log n)`；按 `1,2,3,4,5` 依次插入**普通未平衡 BST**，会形成一直向右的链，`h=O(n)`。AVL 树、红黑树等平衡 BST 才提供自己的高度保证，不能把它们的复杂度直接记到普通 BST 上。

## 面试回答

假设键不重复，二叉搜索树（BST）的左子树键都小于根，右子树键都大于根。查找时按比较结果向左或向右，插入时沿同一路径找到空位。删除叶子直接断开链接，只有一个孩子时用孩子接替，有两个孩子时可用右子树中最小的键替换，再删除原来的后继节点。每种操作最多沿一条从根到叶的路径进行。设树高为 `h`，操作耗时 `O(h)`，平衡时是 `O(log n)`，退化成链时最坏是 `O(n)`。

## 多语言示例

各程序用 `8,4,12,2,6,10,14` 建树，查找 6，插入 5，最后删除 4。预期先输出 `true`（Python 为 `True`），再输出中序序列 `2 5 6 8 10 12 14`。重复键直接忽略。实际保存键值对时，后继替换要一起处理对应的值。

### C

```c
#include <stdio.h>

typedef struct Node {
    int key;
    struct Node *left, *right;
} Node;

static Node *insert(Node *root, Node *item) {
    if (!root) return item;
    if (item->key < root->key) root->left = insert(root->left, item);
    if (item->key > root->key) root->right = insert(root->right, item);
    return root;
}

static int contains(Node *p, int key) {
    while (p && p->key != key)
        p = key < p->key ? p->left : p->right;
    return p != NULL;
}

static Node *erase(Node *p, int key) {
    if (!p) return NULL;
    if (key < p->key) p->left = erase(p->left, key);
    else if (key > p->key) p->right = erase(p->right, key);
    else {
        if (!p->left) return p->right;
        if (!p->right) return p->left;
        Node *s = p->right;
        while (s->left) s = s->left;
        p->key = s->key;
        p->right = erase(p->right, s->key);
    }
    return p;
}

static void inorder(Node *p) {
    if (!p) return;
    inorder(p->left);
    printf("%d ", p->key);
    inorder(p->right);
}

int main(void) {
    const int keys[] = {8,4,12,2,6,10,14};
    Node nodes[8] = {0}, *root = NULL;
    for (int i = 0; i < 7; ++i) {
        nodes[i].key = keys[i];
        root = insert(root, &nodes[i]);
    }
    puts(contains(root, 6) ? "true" : "false");
    nodes[7].key = 5;
    root = insert(root, &nodes[7]);
    root = erase(root, 4);
    inorder(root);
    putchar('\n');
}
```

节点由 `main` 中的数组持有，删除时断开链接即可，不能对数组元素调用 `free`。若改为逐个动态分配，还要释放摘下的节点及最后留下的树。


### C++

```cpp
#include <iostream>
#include <initializer_list>

struct Node { int key; Node* left = nullptr; Node* right = nullptr; };

Node* insert(Node* root, int key) {
    if (!root) return new Node{key};
    if (key < root->key) root->left = insert(root->left, key);
    else if (key > root->key) root->right = insert(root->right, key);
    return root;
}
bool contains(Node* root, int key) {
    while (root) {
        if (key == root->key) return true;
        root = key < root->key ? root->left : root->right;
    }
    return false;
}
Node* erase(Node* root, int key) {
    if (!root) return nullptr;
    if (key < root->key) root->left = erase(root->left, key);
    else if (key > root->key) root->right = erase(root->right, key);
    else {
        if (!root->left) { Node* right = root->right; delete root; return right; }
        if (!root->right) { Node* left = root->left; delete root; return left; }
        Node* successor = root->right;
        while (successor->left) successor = successor->left;
        root->key = successor->key;
        root->right = erase(root->right, successor->key);
    }
    return root;
}
void printInorder(Node* root) {
    if (!root) return;
    printInorder(root->left);
    std::cout << root->key << ' ';
    printInorder(root->right);
}
void destroy(Node* root) {
    if (!root) return;
    destroy(root->left); destroy(root->right); delete root;
}
int main() {
    Node* root = nullptr;
    for (int key : {8, 4, 12, 2, 6, 10, 14}) root = insert(root, key);
    std::cout << std::boolalpha << contains(root, 6) << '\n';
    root = insert(root, 5);
    root = erase(root, 4);
    printInorder(root); std::cout << '\n';
    destroy(root);
}
```

### Python 3

```python
class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None

def insert(root, key):
    if root is None:
        return Node(key)
    if key < root.key:
        root.left = insert(root.left, key)
    elif key > root.key:
        root.right = insert(root.right, key)
    return root

def contains(root, key):
    while root is not None:
        if key == root.key:
            return True
        root = root.left if key < root.key else root.right
    return False

def erase(root, key):
    if root is None:
        return None
    if key < root.key:
        root.left = erase(root.left, key)
    elif key > root.key:
        root.right = erase(root.right, key)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        successor = root.right
        while successor.left is not None:
            successor = successor.left
        root.key = successor.key
        root.right = erase(root.right, successor.key)
    return root

def inorder(root, output):
    if root is not None:
        inorder(root.left, output)
        output.append(root.key)
        inorder(root.right, output)

root = None
for key in (8, 4, 12, 2, 6, 10, 14):
    root = insert(root, key)
print(contains(root, 6))  # True
root = erase(insert(root, 5), 4)
result = []
inorder(root, result)
print(*result)  # 2 5 6 8 10 12 14
```

### Rust

```rust
type Link = Option<Box<Node>>;
struct Node { key: i32, left: Link, right: Link }

fn insert(root: &mut Link, key: i32) {
    match root {
        None => *root = Some(Box::new(Node { key, left: None, right: None })),
        Some(p) if key < p.key => insert(&mut p.left, key),
        Some(p) if key > p.key => insert(&mut p.right, key),
        _ => {}
    }
}

fn contains(mut root: &Link, key: i32) -> bool {
    while let Some(p) = root {
        if key == p.key { return true; }
        root = if key < p.key { &p.left } else { &p.right };
    }
    false
}

fn erase(root: Link, key: i32) -> Link {
    let mut p = root?;
    if key < p.key { p.left = erase(p.left, key); }
    else if key > p.key { p.right = erase(p.right, key); }
    else {
        if p.left.is_none() { return p.right; }
        if p.right.is_none() { return p.left; }
        let mut s = p.right.as_deref().unwrap();
        while let Some(child) = s.left.as_deref() { s = child; }
        p.key = s.key;
        p.right = erase(p.right, p.key);
    }
    Some(p)
}

fn inorder(root: &Link) {
    if let Some(p) = root {
        inorder(&p.left);
        print!("{} ", p.key);
        inorder(&p.right);
    }
}

fn main() {
    let mut root = None;
    for &k in &[8, 4, 12, 2, 6, 10, 14] { insert(&mut root, k); }
    println!("{}", contains(&root, 6));
    insert(&mut root, 5);
    root = erase(root, 4);
    inorder(&root);
    println!();
}
```

查找只借用树。删除则取得子树所有权，返回新的子树根。`root?` 在空树时直接返回 `None`。

### Zig

```zig
const std = @import("std");
const Node = struct { key: i32, left: ?*Node = null, right: ?*Node = null };

fn insert(root: ?*Node, item: *Node) *Node {
    const p = root orelse return item;
    if (item.key < p.key) p.left = insert(p.left, item);
    if (item.key > p.key) p.right = insert(p.right, item);
    return p;
}

fn contains(root: ?*Node, key: i32) bool {
    var cur = root;
    while (cur) |p| {
        if (key == p.key) return true;
        cur = if (key < p.key) p.left else p.right;
    }
    return false;
}

fn erase(root: ?*Node, key: i32) ?*Node {
    const p = root orelse return null;
    if (key < p.key) {
        p.left = erase(p.left, key);
    } else if (key > p.key) {
        p.right = erase(p.right, key);
    } else {
        if (p.left == null) return p.right;
        var s = p.right orelse return p.left;
        while (s.left) |child| s = child;
        p.key = s.key;
        p.right = erase(p.right, s.key);
    }
    return p;
}

fn inorder(root: ?*Node) void {
    const p = root orelse return;
    inorder(p.left);
    std.debug.print("{d} ", .{p.key});
    inorder(p.right);
}

pub fn main() void {
    var nodes: [8]Node = undefined;
    var root: ?*Node = null;
    for ([_]i32{ 8, 4, 12, 2, 6, 10, 14 }, 0..) |key, i| {
        nodes[i] = .{ .key = key };
        root = insert(root, &nodes[i]);
    }
    std.debug.print("{}\n", .{contains(root, 6)});
    nodes[7] = .{ .key = 5 };
    root = insert(root, &nodes[7]);
    root = erase(root, 4);
    inorder(root);
    std.debug.print("\n", .{});
}
```

`?*Node` 允许链接为空。节点数组活到 `main` 结束，所有指针的使用都在这个范围内。输出写到标准错误流。

### Java

```java
public class Main {
    static class Node {
        int key;
        Node left, right;
        Node(int k) { key = k; }
    }
    static Node insert(Node p, int key) {
        if (p == null) return new Node(key);
        if (key < p.key) p.left = insert(p.left, key);
        if (key > p.key) p.right = insert(p.right, key);
        return p;
    }
    static boolean contains(Node p, int key) {
        while (p != null && p.key != key)
            p = key < p.key ? p.left : p.right;
        return p != null;
    }
    static Node erase(Node p, int key) {
        if (p == null) return null;
        if (key < p.key) p.left = erase(p.left, key);
        else if (key > p.key) p.right = erase(p.right, key);
        else {
            if (p.left == null) return p.right;
            if (p.right == null) return p.left;
            Node s = p.right;
            while (s.left != null) s = s.left;
            p.key = s.key;
            p.right = erase(p.right, s.key);
        }
        return p;
    }
    static void inorder(Node p) {
        if (p == null) return;
        inorder(p.left);
        System.out.print(p.key + " ");
        inorder(p.right);
    }
    public static void main(String[] args) {
        Node root = null;
        for (int key : new int[]{8,4,12,2,6,10,14}) root = insert(root, key);
        System.out.println(contains(root, 6));
        root = insert(root, 5);
        root = erase(root, 4);
        inorder(root);
        System.out.println();
    }
}
```

用返回值更新 `root`，这样即使删掉只有一个孩子的根，也能接住替代它的节点。

### Kotlin

```kotlin
class Node(var key: Int, var left: Node? = null, var right: Node? = null)

fun insert(p: Node?, key: Int): Node {
    if (p == null) return Node(key)
    if (key < p.key) p.left = insert(p.left, key)
    if (key > p.key) p.right = insert(p.right, key)
    return p
}

fun contains(root: Node?, key: Int): Boolean {
    var p = root
    while (p != null) {
        if (key == p.key) return true
        p = if (key < p.key) p.left else p.right
    }
    return false
}

fun erase(p: Node?, key: Int): Node? {
    if (p == null) return null
    when {
        key < p.key -> p.left = erase(p.left, key)
        key > p.key -> p.right = erase(p.right, key)
        else -> {
            if (p.left == null) return p.right
            var s = p.right ?: return p.left
            while (true) s = s.left ?: break
            p.key = s.key
            p.right = erase(p.right, s.key)
        }
    }
    return p
}

fun inorder(p: Node?) {
    if (p == null) return
    inorder(p.left)
    print("${p.key} ")
    inorder(p.right)
}

fun main() {
    var root: Node? = null
    for (k in intArrayOf(8, 4, 12, 2, 6, 10, 14)) root = insert(root, k)
    println(contains(root, 6))
    root = insert(root, 5)
    root = erase(root, 4)
    inorder(root)
    println()
}
```

`p.right ?: return p.left` 在没有右孩子时直接返回左孩子，否则得到一个非空的后继候选。

## 选择题

从空的普通二叉搜索树开始，依次插入 `1,2,…,n`，不做平衡调整。查找键 `n` 经过的节点数属于哪种增长量级？

- A. `O(1)`，因为二叉树最多两个孩子
- B. `O(log n)`，所有 BST 自动平衡
- C. `O(n)`，树可能退化成单侧链
- D. `O(n²)`，因为每层都扫描全部节点

**答案：C。** 每次新键都比已有键大，会落在最右侧，使树高随节点数线性增长。A、B 忽略树高；D 误把沿一条路径查找当成逐层全扫。

## 开放题

二叉搜索树如何查找、插入和删除键，哪些因素决定这些操作的时间复杂度？

## 面试追问

**删除有两个孩子的节点时，为什么右子树的最小节点容易摘掉？** 它没有左孩子，否则还可以向左走到更小的键。因此最多只需把它的右孩子接到原来的位置。例如右子树根为 9，左孩子为 6，6 的右孩子为 7。取走后继 6 后，要让 9 的左链接指向 7。

**按递增顺序插入 n 个不同的键构造普通二叉搜索树，总时间是多少？** 不做平衡调整时，树会变成一条右链。第 i 次插入要经过已有的 `i−1` 个节点，总比较次数按 `0+1+…+(n−1)` 增长，建树时间为 `Θ(n²)`。建好后单次查找的最坏时间才是 `Θ(n)`。

## 参考资料

- [Princeton Algorithms：Binary Search Trees 的查找、删除与树高代价](https://algs4.cs.princeton.edu/32bst/)
