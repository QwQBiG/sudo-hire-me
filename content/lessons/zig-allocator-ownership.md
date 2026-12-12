---
slug: "zig-allocator-ownership"
title: "Zig 为什么把 allocator 交给调用者"
description: "从显式分配与 defer free 理解资源归属、失败路径和 slice 不代表自动释放的对象。"
subject: "Zig 语言机制"
order: 221
minutes: 20
lab: "workbench"
objectives: ["解释 allocator 参数的意义", "将成功分配与释放成对审查", "识别返回已释放 slice 的错误"]
prerequisites: ["zig-error-union-defer"]
---

# 谁选择分配器，谁负责释放，分别说清楚

## 面试回答

显式传入分配器（Allocator），让调用者可以按需要选择通用分配器、固定缓冲区或分区分配器（Arena Allocator）。切片（Slice）只记录指针和长度，不能说明谁负责释放。比如 Zig 0.15.2 的函数用 `allocator.alloc` 申请内存并把整块缓冲区交给调用者，成功后应由调用者在用完时执行一次 `allocator.free(buf)`。函数内部若在返回前还可能失败，可用 `errdefer` 清理错误路径。若在函数内用 `defer` 无条件释放，返回的切片就会悬空。

## 四条路径逐个检查

1. 分配失败：尚无 buf，try 返回错误，不执行未登记的释放。
2. 分配成功并正常返回：在离开作用域时 defer free，资源归还。
3. 分配成功但后续失败：已登记的 defer 仍执行；若接口成功时转交所有权，通常需要 errdefer 只在错误退出时清理。
4. 返回 buf 但同一作用域 defer free(buf)：返回 slice 已指向失效存储，是接口错误，不因为 slice 还保留长度就有效。

网页可以关闭 defer，再退出函数，对比占用是否归零；它显示规则，不执行真实悬空访问。

## 实验代码

```zig
const std = @import("std");
fn makeCopy(allocator: std.mem.Allocator, text: []const u8) ![]u8 {
    const buf = try allocator.alloc(u8, text.len);
    @memcpy(buf, text);
    return buf;
}
test "caller releases returned storage" {
    const allocator = std.testing.allocator;
    const buf = try makeCopy(allocator, "hi");
    defer allocator.free(buf);
    try std.testing.expectEqualStrings("hi", buf);
}
```

makeCopy 成功时把释放责任交给调用者，不能在函数内 defer free(buf)。可用 `zig test file.zig` 检查正常路径；std.testing.allocator 能帮助检测测试中的泄漏，网页没有运行该测试。本函数分配后只有 memcpy 和返回，无后续可失败步骤，所以无需为不存在的错误路径加 errdefer。

## 面试追问

**Zig 服务处理请求时会生成许多临时对象，什么时候适合用一个 arena 管理它们？** 如果对象都只在同一次请求内使用，可以每个请求用一个 arena，请求结束时统一释放。若某个对象要跨请求保留，就应把它复制到寿命更长的存储里。长期共用一个从不重置的 arena 会使临时数据不断积累。

**在 Zig 中把动态分配的切片 `buf` 赋给 `copy`，两者都要释放吗？** 只分配了一次。赋值复制的是指针和长度，两份切片都指向同一块内存。按约定由一个拥有者释放一次，之后两份切片都不能再访问原来的数据。

## 开放题

Zig 接口为什么经常要求调用者传入分配器？如果函数返回一段分配得到的 slice，双方要约定什么才能避免泄漏或悬空？

## 选择题

Zig 函数成功分配一个非空切片 `buf`，在函数内登记 `defer allocator.free(buf)`，然后执行 `return buf;`。这段代码有什么问题？

A. defer 要等程序结束才执行

B. 返回后 buf 指向已释放存储

C. slice 返回自动深拷贝字节

D. allocator 一定拒绝编译

**答案：B。** defer 在当前作用域退出执行；A 错，C 混淆视图与拥有者，D 假设编译器证明所有手工资源关系。应转交有效资源并让调用者按契约释放。

## 参考

- [Zig 0.15.2：Choosing an Allocator、defer、errdefer](https://ziglang.org/documentation/0.15.2/)
