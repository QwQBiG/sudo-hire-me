---
slug: "cpp-virtual-destructor"
title: "C++ 多态基类为什么需要虚析构"
description: "沿 Base 指针删除 Derived 对象，推导两个析构函数的顺序与缺少 virtual 的风险。"
subject: "C++ 语言机制"
order: 185
minutes: 16
lab: "workbench"
objectives: ["判断经基类指针 delete 时的前提", "推导派生类与基类析构顺序", "解释没有虚析构时不能猜测输出"]
prerequisites: ["oop-polymorphism", "cpp-raii"]
---

# C++ 虚析构：删除的到底是哪种对象

## 指针类型与真实对象不同

虚析构函数（Virtual Destructor）让通过基类指针销毁派生类对象时，析构调用沿真实对象类型正确派发。以 C++11 及以后、普通 `delete` 表达式为范围：若 `Base *` 实际指向 `new Derived` 创建的对象，基类与派生类类型不同，通常要求基类有虚析构；否则该 `delete` 是未定义行为（C++20 起存在特定 destroying `operator delete` 例外，本课不使用）。不能把“常看到只打印 Base”当成语言保证。[C++ working draft：delete 表达式](https://eel.is/c++draft/expr.delete)

## 一段合法代码的输出

```cpp
#include <iostream>

struct Base {
    virtual ~Base() { std::cout << "Base destroyed\n"; }
};

struct Derived : Base {
    ~Derived() override { std::cout << "Derived destroyed\n"; }
};

int main() {
    Base *p = new Derived;
    delete p;
}
```

预期输出两行：先 `Derived destroyed`，再 `Base destroyed`。删除表达式识别最派生对象，先执行 `Derived` 的析构体，再按对象构造层次的逆序完成基类子对象的析构。`override` 帮助检查 `Derived` 的析构是否重写了虚析构。[C++ working draft：析构顺序](https://eel.is/c++draft/class.dtor)

## 逐步推演

### 创建真实对象

`new Derived` 创建一个完整 `Derived` 对象，其中包含 `Base` 基类子对象；`p` 的**静态类型**是 `Base *`，但所指对象的**动态类型**是 `Derived`。

### 通过基类指针删除

`delete p` 需要销毁动态类型对象。由于 `Base::~Base()` 是虚函数，析构调用找到最派生类版本。

### 按层次逆序收尾

先运行 `Derived::~Derived()` 的输出，再运行 `Base::~Base()` 的输出；最后释放与该 `new` 匹配的存储。

### 对照缺少 virtual

只删去 `Base` 析构函数前的 `virtual`，保留 `~Derived() override`，编译器就会报错。因为基类不再提供可重写的虚析构函数，派生类的 `override` 承诺无法兑现。[C++ 标准草案：虚函数与 override](https://eel.is/c++draft/class.virtual)

如果连 `override` 也删掉，这段代码可以编译，但执行 `delete p` 时会通过没有虚析构的 `Base *` 删除 `Derived` 对象，产生未定义行为。不能据此预测会打印哪几行。

## 面试回答

以 C++17 的 `Base *p = new Derived;` 为例，`p` 的静态类型只说明它指向基类，实际要销毁的是完整的派生对象。基类有可访问的虚析构函数时，`delete p;` 会先执行派生类的析构函数体，再销毁派生类成员，最后析构基类子对象。如果基类析构函数不是虚函数，通过这个基类指针删除派生对象就会产生未定义行为。

## 开放题

通过 C++ 基类指针删除派生对象时，为什么通常需要虚析构函数？普通删除时，基类和派生类的析构顺序如何？

## 选择题

在 C++17 中，`Derived` 公开继承 `Base`，基类有公有虚析构函数。两个析构函数体各打印自己的类名和 `destroyed`。执行 `Base *p = new Derived; delete p;` 时，哪项是预期输出顺序？

- A. 只输出 `Base destroyed`
- B. 先 `Base destroyed` 再 `Derived destroyed`
- C. 先 `Derived destroyed` 再 `Base destroyed`
- D. 两者顺序由编译器随机决定

**答案：C。** 虚析构从完整派生对象开始，随后析构基类子对象。A 忽略派生析构，B 颠倒析构层次，D 把有规则的合法代码误说成随机。

## 面试追问

**C++17 中基类有虚析构，派生类按声明顺序包含成员 A、B。通过基类指针删除派生对象时，派生析构函数体、两个成员和基类按什么顺序收尾？** 假设是单继承，成员都已构造且各自有析构函数。先执行派生类析构函数体，再按成员构造的逆序销毁 B、A，最后析构基类子对象。进入派生类析构函数体时，两个成员还在。

**C++17 的基类已经有一个虚方法，析构函数却是公有且非虚。能通过基类指针普通删除派生对象吗？** 不能。另一个方法是虚函数，并不会让析构函数自动成为虚函数。若需要通过基类指针销毁派生对象，应给基类提供可访问的虚析构函数。否则这种删除属于未定义行为，不能把结果说成固定地只执行基类析构。

## 参考资料

- [C++ working draft：delete 表达式与动态类型](https://eel.is/c++draft/expr.delete)
- [C++ working draft：析构函数与子对象顺序](https://eel.is/c++draft/class.dtor)
