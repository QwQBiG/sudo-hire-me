---
slug: "python-iterators-generators"
title: "Python 迭代器与生成器为什么会被耗尽"
description: "从 iter 和 next 到 yield 暂停点，区分可迭代对象、一次性迭代器和按需生成。"
subject: "Python 3 语言机制"
order: 217
minutes: 18
lab: "workbench"
objectives: ["区分 iterable 与 iterator", "追踪 yield 前后执行位置", "判断重复消费与内存使用"]
prerequisites: ["function-arguments"]
---

# 生成器不保存一份已经算好的列表

## 面试回答

可迭代对象（Iterable）能经 iter() 得到迭代器（Iterator）；迭代器经 next() 逐个产出元素，结束时抛 StopIteration。生成器（Generator）是一种迭代器，包含 yield 的函数调用返回生成器对象，函数体通常到第一次 next 才开始执行，yield 产出值并暂停，后续 next 从暂停处继续。同一个生成器消费后不会自动复位；按需生成避免一次性存储全部结果，但仍保存局部状态和相关引用，不是“零内存”。

## 四次 next 才看到结束

生成器依次 yield 0²、1²、2²：

| 操作 | 返回/异常 | 执行位置 |
| --- | --- | --- |
| g=squares() | 生成器对象 | 函数体尚未开始 |
| next(g) | 0 | 在第一次 yield 暂停 |
| next(g) | 1 | 在第二次 yield 暂停 |
| next(g) | 4 | 在第三次 yield 暂停 |
| next(g) | StopIteration | 继续执行到函数返回 |

最后一次产出并不等于调用者已经观察到结束。for 循环会在正常耗尽时处理 StopIteration；手写 next 可以使用默认值来避免此异常。

## 实验代码

```python
def squares():
    for i in range(3):
        print("compute", i)
        yield i * i
g = squares()
print("created")
print(next(g))
print(list(g))
print(list(g))
```

预期顺序：created、compute 0、0、compute 1、compute 2、`[1,4]`、`[]`。第二次 list(g) 没有重新从头计算。若需要再次遍历，应调用 squares() 创建新对象，或明确保存之前的结果。

## 常见追问

**在 Python 里，对同一列表调用两次 `iter()`，一个迭代器前进会影响另一个吗？** 不会。对普通列表 `a = [10, 20]`，`p = iter(a)` 和 `q = iter(a)` 各自保存进度，先调用 `next(p)` 再调用 `next(q)`，两次都得到 10。对迭代器本身调用 `iter(p)` 则返回 `p` 自己。

**创建 Python 生成器表达式 `g = (x * 2 for x in make_list())` 时，`make_list()` 会立即调用吗？** 会。最左侧 `for` 的可迭代表达式在创建生成器时求值。每一项的 `x * 2` 则要等到请求该项时才计算。

**在 Python 3.7 及以上的生成器函数里，能用 `raise StopIteration` 代替 `return` 表示正常结束吗？** 不能。主动抛出的 `StopIteration` 一旦逃出生成器，就会转换成 `RuntimeError`。用 `return` 或让函数正常执行完，迭代器协议会向调用者表示迭代结束。若生成器持有文件等资源，还应考虑调用者提前停止迭代时如何清理。

## 开放题

Python 的可迭代对象、迭代器和生成器有什么关系？为什么同一个生成器遍历完再遍历，通常得不到第二份结果？

## 选择题

Python 3 中执行 `g = (x * 2 for x in [1, 2])`，第一次 `list(g)` 得到 `[2, 4]`。对同一个 `g` 再调用 `list(g)` 会得到什么？

A. 原结果的复制

B. 空列表

C. 自动重新执行函数

D. 必定抛 TypeError

**答案：B。** 同一迭代器已经耗尽，A/C 错在自动重放假设；生成器本来支持迭代，D 错。重新调用生成器函数是创建新的迭代过程。

## 参考

- [Python：迭代器类型](https://docs.python.org/3/library/stdtypes.html#iterator-types)
- [Python：yield 表达式](https://docs.python.org/3/reference/expressions.html#yield-expressions)
- [Python：生成器表达式](https://docs.python.org/3/reference/expressions.html#generator-expressions)
- [Python：StopIteration](https://docs.python.org/3/library/exceptions.html#StopIteration)
