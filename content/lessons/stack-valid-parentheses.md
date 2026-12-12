---
slug: "stack-valid-parentheses"
title: "栈判断括号是否匹配"
subject: "数据结构与算法"
description: "逐字符处理三种括号，看到为什么仅统计数量无法保证嵌套顺序正确。"
order: 68
minutes: 16
lab: "workbench"
objectives: ["用栈记录尚未闭合的左括号", "手算一组合法与非法嵌套", "处理空栈、剩余左括号和非法字符"]
prerequisites: ["stack-queue"]
---

# 栈判断括号是否匹配

## 先看失败的直觉

题目允许 `()`、`[]`、`{}` 三类括号，要求类型与嵌套顺序都匹配。`([{}])` 合法；`([)]` 含有相同数量的左右括号，却不合法，因为读到 `)` 时最近尚未闭合的是 `[`，不能越过它先关闭 `(`。

栈（Stack）的后进先出（Last In, First Out，LIFO）刚好记录“最近还没配对”的左括号。遇到左括号就入栈；遇到右括号时，栈顶必须是对应类型的左括号，然后弹栈。若栈空或类型不符，立即失败。全部字符读完后，栈也必须为空，否则还有未闭合括号。

## 逐步推演

### 读入圆括号和方括号

输入 `([{}])`，读到 `(` 后栈为 `[(]`；再读 `[` 后栈为 `[(,[]`，右侧是栈顶。还不能把 `(` 与未来的 `)` 直接配掉，因为 `[` 需要先闭合。

### 读入花括号

读 `{` 后栈为 `[(,[,{]`。栈顶 `{` 表示接下来若出现右括号，只有 `}` 可合法地关闭当前最内层。

### 读到右花括号

读 `}`，与栈顶 `{` 匹配并弹出；栈恢复为 `[(,[]`。没有必要回看之前的所有字符，栈已经保留了当前未闭合顺序。

### 读到右方括号

读 `]`，与栈顶 `[` 匹配并弹出；栈变为 `[(]`。若此处读到的是 `)`，就形成 `([)]` 中的错误：栈顶是 `[`，类型不符。

### 读到右圆括号并结束

读 `)` 与栈顶 `(` 匹配，弹栈后为空。已读完所有字符且栈空，返回合法。若输入改为 `([{}]`，结束时还留着 `(`，仍应返回不合法。

## 面试回答

从左到右扫描括号串，左括号入栈；右括号必须与当前栈顶的左括号类型对应，否则立刻失败，匹配后弹出。扫描结束且栈空才合法。每个字符最多入栈、出栈一次，时间 `O(n)`、最坏额外空间 `O(n)`。只有数量相等不够，栈检查的是后进先出的嵌套顺序；空串按这一判定规则是合法的。

## 多语言示例

`([{}])` 合法，`([)]` 不合法，预期输出 `true false`。输入限定为六种括号字符，其他字符返回不合法。有两种等价写法。存左括号时，读到 `)` 要去找栈顶的 `(`。若直接存它期待的右括号，读到 `)` 就能和栈顶直接比较。

### C

```c
#include <stdbool.h>
#include <stdio.h>

bool valid(const char *s, char *stack) {
    size_t top = 0;
    for (; *s; ++s) {
        switch (*s) {
            case '(': stack[top++] = ')'; break;
            case '[': stack[top++] = ']'; break;
            case '{': stack[top++] = '}'; break;
            case ')': case ']': case '}':
                if (top == 0 || stack[--top] != *s) return false;
                break;
            default: return false;
        }
    }
    return top == 0;
}

int main(void) {
    char stack[6];
    printf("%s ", valid("([{}])", stack) ? "true" : "false");
    puts(valid("([)]", stack) ? "true" : "false");
    return 0;
}
```

调用方提供至少与 C 字符串长度相同的栈空间。这里较长的输入有 6 个字符。`||` 的短路求值保证空栈时不会执行 `--top`。

### C++

```cpp
#include <iostream>
#include <string>

bool valid(const std::string& text) {
    std::string stack;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push_back(c);
            continue;
        }
        char expected;
        if (c == ')') expected = '(';
        else if (c == ']') expected = '[';
        else if (c == '}') expected = '{';
        else return false;
        if (stack.empty() || stack.back() != expected) return false;
        stack.pop_back();
    }
    return stack.empty();
}

int main() {
    std::cout << std::boolalpha << valid("([{}])") << ' ' << valid("([)]") << '\n';
}
```

### Python 3

```python
def valid(text):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for char in text:
        if char in '([{':
            stack.append(char)
        elif char in pairs:
            if not stack or stack.pop() != pairs[char]:
                return False
        else:
            return False
    return not stack

print(str(valid('([{}])')).lower(), str(valid('([)]')).lower())
```

### Rust

```rust
fn valid(text: &str) -> bool {
    let mut stack = Vec::new();
    for c in text.chars() {
        match c {
            '(' => stack.push(')'),
            '[' => stack.push(']'),
            '{' => stack.push('}'),
            ')' | ']' | '}' => if stack.pop() != Some(c) { return false; },
            _ => return false,
        }
    }
    stack.is_empty()
}

fn main() {
    println!("{} {}", valid("([{}])"), valid("([)]"));
}
```

### Zig

```zig
const std = @import("std");

fn valid(text: []const u8, stack: []u8) bool {
    std.debug.assert(stack.len >= text.len);
    var top: usize = 0;
    for (text) |c| {
        const close: u8 = switch (c) {
            '(' => ')', '[' => ']', '{' => '}',
            ')', ']', '}' => {
                if (top == 0 or stack[top - 1] != c) return false;
                top -= 1;
                continue;
            },
            else => return false,
        };
        stack[top] = close;
        top += 1;
    }
    return top == 0;
}

pub fn main() void {
    var stack: [6]u8 = undefined;
    const first = valid("([{}])", &stack);
    const second = valid("([)]", &stack);
    std.debug.print("{} {}\n", .{ first, second });
}
```

### Java

```java
import java.util.ArrayDeque;

public class Main {
    static boolean valid(String text) {
        ArrayDeque<Character> stack = new ArrayDeque<>();
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c == '(') stack.push(')');
            else if (c == '[') stack.push(']');
            else if (c == '{') stack.push('}');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(valid("([{}])") + " " + valid("([)]"));
    }
}
```

### Kotlin

```kotlin
fun valid(text: String): Boolean {
    val stack = java.util.ArrayDeque<Char>()
    for (c in text) {
        when (c) {
            '(' -> stack.push(')')
            '[' -> stack.push(']')
            '{' -> stack.push('}')
            else -> if (stack.isEmpty() || stack.pop() != c) return false
        }
    }
    return stack.isEmpty()
}

fun main() {
    println(valid("([{}])").toString() + " " + valid("([)]"))
}
```

## 常见误区

- `([)]` 的左右数量分别相等，但最近未闭合的 `[` 与 `)` 不匹配。
- `)` 作为第一个字符时栈为空，不能先弹再检查。
- `((` 扫描过程没有冲突，但结束时栈非空，仍不合法。
- 若题目允许普通文字夹在括号之间，要明确是忽略还是拒绝；本课按“只有括号”的输入契约，其他字符拒绝。

## 选择题

扫描 `([)]`，在读到第三个字符 `)` 时，正确判断是什么？

- A. 合法，因为前面已有一个 `(`
- B. 不合法，因为栈顶是 `[`，而 `)` 需要 `(`
- C. 先把 `[` 暂时移走，配对 `(` 后再放回
- D. 等全串读完只检查左右数量

**答案：B。** 括号必须按嵌套顺序关闭。A、C 跳过了最近未闭合的方括号；D 只能检查数量，不能检查顺序。

## 开放题

给定一个只含圆括号、方括号和花括号的字符串，怎样判断所有括号是否正确配对和嵌套？

## 面试追问

**如果输入只有一种圆括号，能把额外空间降到 O(1) 吗？** 可以用一个计数器。遇到左括号加一，遇到右括号减一。任何时刻出现负数就失败，扫完还要检查计数为零。例如 `)(` 的总数抵消了，但第一个字符就会让计数变负。多种括号还要记住闭合顺序，单个深度计数器就不够了。

**括号串 ([)] 中每种括号数量都相同，程序最早能在哪个位置判错？** 读到第 3 个字符 `)` 时就能判错。此时栈底是 `(`，栈顶是 `[`，最近打开的方括号必须先闭合。跳过栈顶去找圆括号会把交叉配对误判成合法嵌套。

## 参考资料

- [LeetCode 20：Valid Parentheses 的匹配条件与栈提示](https://leetcode.com/problems/valid-parentheses/)
