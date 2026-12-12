---
slug: "rust-send-sync"
title: "Send 和 Sync 到底允许跨线程做什么"
description: "比较 String Rc Cell RefCell 与 Arc 的类型边界，理解移动所有权和共享引用是两种能力。"
subject: "Rust 语言机制"
order: 219
minutes: 20
lab: "workbench"
objectives: ["分别解释 Send 与 Sync", "按泛型载荷判断 Arc 边界", "区分内部可变性与线程同步"]
prerequisites: ["rust-borrowing-lifetimes", "mutex-vs-semaphore"]
---

# Send 能发送值，Sync 能共享引用

## 面试回答

Rust 的 `Send` 表示能安全地跨线程转移所有权，`Sync` 表示能安全地跨线程共享引用，即 `T: Sync` 当且仅当 `&T: Send`。`Arc<T>` 的原子操作保护引用计数，跨线程共享还要求内部的 `T` 满足 `Send` 和 `Sync`。`RefCell<T>` 用非原子操作维护借用状态，没有实现 `Sync`，所以 `Arc<RefCell<i32>>` 不能这样共享。多个线程要共同修改一个整数，可以使用 `Arc<Mutex<i32>>`。

## 固定载荷后再列规则

下面只讨论安全标准类型，载荷是 i32 或 String。

| 类型 | Send | Sync | 为什么 |
| --- | --- | --- | --- |
| String | 是 | 是 | 可转交所有权，共享引用不直接修改 |
| `Rc<String>` | 否 | 否 | 非原子共享计数 |
| `Cell<i32>` | 是 | 否 | 可整体转交，共享修改不含线程同步 |
| `RefCell<i32>` | 是 | 否 | 动态借用检查不等于跨线程锁 |
| `Arc<String>` | 是 | 是 | 计数原子且载荷满足边界 |
| `Arc<RefCell<i32>>` | 否 | 否 | Arc 的相应实现需要载荷满足 Send+Sync |

`Cell<i32>` 可以整个移交给另一个线程，移交后原线程就不再拥有它。若要让两个线程同时持有指向同一对象的 `&Cell<i32>`，则需要它实现 `Sync`，而 `Cell<i32>` 不具备这项能力。

## 实验代码

```rust
use std::sync::{Arc, Mutex};
fn main() {
    let count = Arc::new(Mutex::new(0));
    let child = Arc::clone(&count);
    let handle = std::thread::spawn(move || {
        *child.lock().unwrap() += 1;
    });
    handle.join().unwrap();
    println!("{}", *count.lock().unwrap());
}
```

预期 1。Arc 管理共享拥有，Mutex 管理排他访问，join 等待子线程结束；三者职责不同。unwrap 在这里简化错误处理，生产代码还需考虑线程 panic 与锁中毒（Poisoning），不能说类型检查消除了所有失败。

## 面试追问

**实现了 Sync 就能保证并发业务逻辑正确吗？** 它保证共享引用可以安全地跨线程使用。比如两个线程各自读取原子计数器再分别写回旧值加一，单次读写安全，整个过程仍可能丢失一次更新。类型满足 Sync 也不排除死锁。

**Send 要求值可以复制吗？** 不要求。比如 `String` 没有实现 `Copy`，仍可以把所有权移交给另一线程。手动编写 `unsafe impl Send` 或 `unsafe impl Sync` 时，实现者必须证明类型内部的操作满足对应的安全条件。

## 开放题

Rust 的 `Send` 和 `Sync` 分别允许什么？为什么把 `RefCell<T>` 放进 `Arc` 还不能放心地跨线程共享修改？

## 选择题

为什么 `Arc<RefCell<i32>>` 不能替代 `Arc<Mutex<i32>>` 做多线程共享修改？

A. Arc 不是引用计数

B. RefCell 的运行时借用检查不提供跨线程同步，载荷不满足 Arc 的边界

C. i32 不支持 Send

D. Mutex 只能用于单线程

**答案：B。** A 错，Arc 正是原子引用计数；C 错，i32 可转交与共享；D 错，Mutex 用于相应同步。容器外壳不能把不安全载荷自动变安全。

## 参考

- [Rust 官方书：Send 与 Sync](https://doc.rust-lang.org/book/ch16-04-extensible-concurrency-sync-and-send.html)
- [Rust 标准库：Arc 的线程安全条件](https://doc.rust-lang.org/std/sync/struct.Arc.html#thread-safety)
