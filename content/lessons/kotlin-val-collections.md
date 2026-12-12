---
slug: "kotlin-val-collections"
title: "Kotlin val 和 List 为什么不等于完全不可变"
description: "对比只读视图、可变别名和 toList 快照，分清绑定不可变、接口只读与深度不可变。"
subject: "Kotlin 语言机制"
order: 225
minutes: 16
lab: "workbench"
objectives: ["区分 val 与对象可变性", "解释 List 视图可观察外部修改", "说明 toList 不深拷贝元素"]
prerequisites: ["mutability-aliasing", "shallow-deep-copy"]
---

# val 保护变量绑定，不冻结整个对象图

## 面试回答

Kotlin 的 val 限制变量重新赋值，var 允许重绑定，二者不直接决定对象能否修改。List 是只读集合接口（Read-Only Collection Interface），没有 add 等修改方法，但同一集合可能经 MutableList 别名修改，List 视图仍会看到变化。toList() 可形成内容快照用于隔离后续集合结构修改，不深拷贝其中的可变对象。“val List”不能直接等同深度不可变（Deep Immutability）或线程安全。

## 两条引用，一份集合

source 是 `[1,2]` 的 MutableList，view: List 指向 source，snapshot=source.toList()。执行 source.add(3) 后 source 和 view 都是 `[1,2,3]`，snapshot 仍是 `[1,2]`。通过 view 看不到 add 接口，不代表其他人没有写权限。

如果元素换成可变 User，snapshot 中仍保存同一批 User 引用；修改某个 User.age，所有指向它的集合都可观察到变化。这是集合结构快照，不是深拷贝。

## 实验代码

```kotlin
fun main() {
    val source = mutableListOf(1, 2)
    val view: List<Int> = source
    val snapshot: List<Int> = source.toList()
    source.add(3)
    println(view)
    println(snapshot)
}
```

预期 `[1, 2, 3]` 与 `[1, 2]`。source 本身是 val，add 仍合法；尝试给 source 赋另一个列表才违反 val 的绑定约束。网页只用不可变整数元素，不能据此证明复杂对象也深度隔离。

## 面试追问

**Kotlin 的 `List` 可能通过别名被修改，为什么还要把函数参数写成 `List` 而非 `MutableList`？** 只需要遍历时，`List` 已提供足够的操作，接收者不能直接调用 `add`。这表达了函数只需要读取集合的意图。若还需要稳定的列表结构，就要获取快照。跨线程共享时，获取快照本身也需遵守同步约定。

**Kotlin 数据类在主构造器中声明 `val tags: MutableList<String>`，调用默认的 `copy()` 能隔离标签修改吗？** 不能。数据类（Data Class）的 `copy()` 默认做浅复制，两个对象的 `tags` 仍指向同一列表。要分开增删标签，可在复制时显式传入 `tags = original.tags.toMutableList()`。

## 开放题

Kotlin 的 `val` 变量类型是 `List`，为何仍可能看到列表内容改变？`toList()` 对嵌套的可变对象能隔离到哪一层？

## 选择题

Kotlin 中先声明 `val source = mutableListOf(1, 2)` 和 `val view: List<Int> = source`，再执行 `source.add(3)`。下列哪项正确？

A. 编译失败，因为 source 是 val

B. view 必定保持原内容

C. view 能观察到同一集合新增元素

D. Kotlin 自动深拷贝集合

**答案：C。** A 混淆绑定与对象；B/D 假设只读接口自动隔离底层对象。获取快照需要显式策略，元素不可变性仍是另一个问题。

## 参考

- [Kotlin 官方：集合概览](https://kotlinlang.org/docs/collections-overview.html)
- [Kotlin 官方：数据类的复制](https://kotlinlang.org/docs/data-classes.html#copying)
