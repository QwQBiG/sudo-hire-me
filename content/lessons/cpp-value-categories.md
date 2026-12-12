---
slug: "cpp-value-categories"
title: "左值右值与 std::move 的常见误判"
description: "按表达式判断 lvalue、prvalue、xvalue，说明具名右值引用为什么是左值以及 move 何时才真正搬资源。"
subject: "C++ 语言机制"
order: 215
minutes: 20
lab: "workbench"
objectives: ["按表达式而不是变量类型判断类别", "解释 std::move 只是转换", "判断三个普通引用的绑定条件"]
prerequisites: ["cpp-move-semantics"]
---

# 右值引用变量的名字，仍然是左值表达式

## 面试回答

以 C++17 为例，值类别（Value Category）是表达式的属性。声明 `int&& r = 4;` 时，`4` 是用于初始化对象的纯右值（prvalue）。之后单独写名字 `r`，它标识一个已有对象，是左值（lvalue）。`std::move(r)` 仍指向同一对象，但把它转换成允许复用其资源的亡值（xvalue）。这个转换本身不搬动资源，后续操作才决定是否发生移动。

## 用同一 int 对照

令 `int x=3; int&& r=4;`，不涉及模板转发或 const 限制。

| 表达式 | 类别 | 可绑定 int& | 可绑定 const int& | 可绑定 int&& |
| --- | --- | --- | --- | --- |
| x | lvalue | 是 | 是 | 否 |
| 42 | prvalue | 否 | 是 | 是 |
| std::move(x) | xvalue | 否 | 是 | 是 |
| r | lvalue | 是 | 是 | 否 |

不要用“能不能出现在等号左边”定义左值：const int 对象的名字也是左值，但不可赋值。标量赋值可以处理右值，却不意味着它有堆资源可搬。

## 实验代码

```cpp
#include <iostream>
#include <string>
#include <utility>
int main() {
    std::string a="hello";
    auto&& reference=std::move(a);
    std::cout << a << '\n';
    std::string b=std::move(reference);
    std::cout << b << '\n';
}
```

预期两行都是 hello。绑定 reference 不调用 string 的移动构造；初始化 b 才调用。移动后 a 处于有效但值未指定的状态（Valid but Unspecified State），不要断言所有实现中必为空，也不要未经前置条件检查就调用需要特定状态的操作。

## 面试追问

**用 `std::move(s)` 初始化另一个字符串，若 s 是 const 对象，会移动吗？** 对 `const std::string s`，转换后仍保留 `const`。通常的移动构造函数要求 `std::string&&`，无法绑定这个结果，因而会选择接收 `const std::string&` 的复制构造函数。

**形参写成 `T&&` 就只能接收右值吗？** 在 `template<class T> void f(T&& x)` 中，若 T 由实参推导，形参是转发引用（Forwarding Reference）。传入一个 `int` 左值时，T 推导为 `int&`，引用折叠后形参也是 `int&`。本课实验的 `int&&` 没有这种类型推导。

**返回局部对象时写 `return std::move(x);` 更快吗？** 这样写可能阻碍命名返回值优化（Named Return Value Optimization，NRVO）。对满足条件的同类型局部对象，优先直接写 `return x;`。

## 开放题

C++ 的左值、纯右值、亡值描述的是类型还是表达式？为什么具名的右值引用 `r` 和 `std::move(r)` 可以有不同的值类别？

## 选择题

`int&& r=5;` 后表达式 r 的类别是什么？

A. lvalue

B. prvalue

C. xvalue

D. 由编译器随机选择

**答案：A。** 具名对象通过名字使用是左值；`std::move(r)` 才产生这里的 xvalue。B/C 混淆声明类型与表达式，D 不符合语言规则。

## 参考

- [C++ 标准草案：值类别](https://eel.is/c++draft/basic.lval)
