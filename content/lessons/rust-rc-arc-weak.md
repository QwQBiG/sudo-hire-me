---
slug: "rust-rc-arc-weak"
title: "Rc Arc Weak 的计数和循环引用"
description: "跟踪 clone downgrade upgrade 与 drop，理解最后一个强引用释放载荷和弱引用不能复活对象。"
subject: "Rust 语言机制"
order: 220
minutes: 18
lab: "workbench"
objectives: ["区分 clone 句柄与复制载荷", "解释 Weak 升级的可选结果", "识别强引用环"]
prerequisites: ["rust-ownership", "rust-send-sync"]
---

# clone 的是拥有权句柄，不是里面的 String

## 名称与职责

Rc 表示引用计数句柄（Reference Counted），Arc 表示原子引用计数句柄（Atomically Reference Counted），Weak 表示弱观察句柄；区别是拥有关系与计数同步，不是三个不同版本的字符串复制。

## 面试回答

克隆 `Rc` 或 `Arc` 会增加一个强引用，两个句柄指向同一份数据。`Rc` 用非原子计数，`Arc` 用原子计数。通常最后一个强引用释放时，数据才会被销毁。若两个节点彼此强引用，外部句柄全部释放后，双方的强引用计数仍各至少为 1。把只需观察的方向改成 `Weak`，它就不会增加强引用计数。访问时通过 `upgrade()` 尝试取得强引用，失败时得到 `None`。

## 可核对的计数轨迹

| 操作 | 强引用 | 显式弱句柄 | 载荷 |
| --- | ---: | ---: | --- |
| new | 1 | 0 | 存活 |
| clone | 2 | 0 | 同一个载荷 |
| downgrade | 2 | 1 | 存活 |
| drop 第一个强句柄 | 1 | 1 | 存活 |
| drop 最后一个强句柄 | 0 | 1 | 已 drop |
| upgrade | 0 | 1 | None，不复活 |

实现可能含隐式弱计数，表只显示用户显式 Weak，不把它当内存布局说明。Weak 仍关联分配的计数信息，不代表 T 仍存在。

## 实验代码

```rust
use std::rc::Rc;
fn main() {
    let a = Rc::new(String::from("hello"));
    let b = Rc::clone(&a);
    let w = Rc::downgrade(&a);
    println!("{}", Rc::strong_count(&a));
    drop(a);
    println!("{}", b.as_str());
    drop(b);
    println!("{}", w.upgrade().is_none());
}
```

预期 `2`、`hello`、`true`。将这里 Rc 改为 Arc 不意味着载荷可无锁修改，也不意味着引用计数解决了循环问题。

## 面试追问

**Rust 中父节点用 `Rc` 持有子节点，怎样让子节点能找到父节点，又不延长父节点的寿命？** 子节点保留由 `Rc::downgrade(&parent)` 得到的 `Weak`。使用前调用 `upgrade()`，若父节点还在，就能拿到 `Some` 包裹的强引用，父节点已销毁则得到 `None`。弱引用保留的计数信息不能复活已销毁的数据。

**Rust 里两份 Arc 指向同一个值，销毁其中一份，另一份和 Weak 分别还能用吗？** 假设没有并发修改，强引用数从 2 降到 1，剩下的 `Arc` 仍能访问该值，`Weak::upgrade` 也能成功。若先释放升级得到的临时强引用，再销毁最后一份 `Arc`，这个值就会被销毁，之后再升级只得到 `None`。

## 开放题

Rust 中克隆 `Rc` 或 `Arc` 复制的是哪一部分？强引用环为什么可能造成泄漏，`Weak` 能怎样帮助处理？

## 选择题

两个节点互相 Rc 强引用，外部句柄全释放后会怎样？

A. 一定自动识别环并回收

B. 一定编译失败

C. 可能计数互相维持，载荷无法自动释放

D. Arc 能自动解决同样的环

**答案：C。** 引用计数不是追踪式垃圾回收。A/D 都假设自动环检测，B 错在安全类型并不禁止所有引用环。应该依据关系语义引入 Weak，而不是随意移除所有权。

## 参考

- [Rust 官方书：引用环与 Weak](https://doc.rust-lang.org/book/ch15-06-reference-cycles.html)
