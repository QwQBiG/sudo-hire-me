---
slug: "authentication-authorization"
title: "认证和授权为什么必须分两次判断"
description: "从登录身份到资源归属与角色规则，解释越权、401 和 403 以及前端隐藏按钮为何不够。"
subject: "计算机网络"
order: 229
minutes: 18
lab: "workbench"
objectives: ["区分证明身份与授予权限", "按资源维度判断越权", "解释 HTTP 状态码的适用条件"]
prerequisites: ["cookie-session-token", "http-status-codes"]
---

# 已经登录，不等于可以操作别人的数据

## 面试回答

认证（Authentication）确认请求者身份，例如验证会话或令牌；授权（Authorization）判断该身份是否允许对目标资源执行某操作。登录成功不能代替每次资源访问的授权。服务端要检查角色、资源归属与具体操作，不能依赖前端隐藏按钮或客户端提交的 user_id。HTTP 401 表示缺少有效认证凭据并要求适当的 WWW-Authenticate 挑战；403 表示服务器理解请求但拒绝执行，不必一律解释成“已经登录”。为避免泄露资源存在性，某些系统也会返回 404。

## 对“删除文章”写出规则

示例策略：读者不能删除；编辑能删除自己的文章；管理员能删除全部文章。先验证会话，再加载目标资源的归属，再判断权限，最后执行删除。会话里的用户身份来自可信认证结果，不能直接相信请求正文中的 ownerId。

| 身份有效 | 角色 | 文章归属 | 示例结果 |
| --- | --- | --- | --- |
| 否 | 任意 | 任意 | 401 |
| 是 | reader | 自己 | 403 |
| 是 | editor | 自己 | 允许 |
| 是 | editor | 别人 | 403 |
| 是 | admin | 别人 | 允许 |

把 URL 的 `/articles/10` 改成 `/articles/11` 就读到别人私有内容，是对象级授权缺失问题。ID 不容易猜只能降低发现概率，不能代替授权检查。

## 实验代码

```python
def can_delete(identity, article):
    if identity is None:
        return False
    return identity["role"] == "admin" or (
        identity["role"] == "editor"
        and article["owner_id"] == identity["user_id"]
    )
assert can_delete({"role":"editor", "user_id":1}, {"owner_id":1})
assert not can_delete({"role":"editor", "user_id":1}, {"owner_id":2})
```

这里 identity 和 article 均假定来自服务端可信加载，代码只是策略函数，不含登录、数据库事务或完整 HTTP 响应。网页也是权限模型，不建立实际会话。

## 多语言示例

按上表顺序检查五组输入，预期依次输出 `false false true false true`。参数从左到右表示身份是否有效、是否管理员、是否编辑、是否为文章所有者。第一组特意令管理员标记为真，验证身份无效时即使有该标记也必须拒绝。

这里只计算是否允许删除。第一个和第二个结果都是 `false`，前者缺少有效身份，后者是已认证的读者权限不足。若要按本课规则区分 401 和 403，调用方还要保留认证结果。实际服务应根据已验证的身份和已加载的文章计算这些参数，不能采用客户端自行声明的权限。

### C

```c
#include <stdbool.h>
#include <stdio.h>

bool may_delete(bool verified, bool admin, bool editor, bool owns) {
    return verified && (admin || (editor && owns));
}

int main(void) {
    const bool cases[][4] = {
        {false, true, false, false},
        {true, false, false, true},
        {true, false, true, true},
        {true, false, true, false},
        {true, true, false, false}
    };
    for (int i = 0; i < 5; ++i) {
        const bool *row = cases[i];
        puts(may_delete(row[0], row[1], row[2], row[3]) ? "true" : "false");
    }
    return 0;
}
```

bool 输入组合固定，授权成功不会自动执行删除。

### C++

```cpp
#include <iostream>

bool may_delete(bool verified, bool admin, bool editor, bool owns) {
    return verified && (admin || (editor && owns));
}

int main() {
    std::cout << std::boolalpha;
    std::cout << may_delete(false, true, false, false) << '\n';
    std::cout << may_delete(true, false, false, true) << '\n';
    std::cout << may_delete(true, false, true, true) << '\n';
    std::cout << may_delete(true, false, true, false) << '\n';
    std::cout << may_delete(true, true, false, false) << '\n';
}
```

同一逻辑不依赖继承或某种 Web 框架。

### Python 3

```python
def may_delete(verified: bool, admin: bool, editor: bool, owns: bool) -> bool:
    return verified and (admin or (editor and owns))

cases = [
    (False, True, False, False),
    (True, False, False, True),
    (True, False, True, True),
    (True, False, True, False),
    (True, True, False, False),
]
for row in cases:
    print(str(may_delete(*row)).lower())
```

此处调用者按契约传 bool；类型注解本身不在运行时强制验证。

### Rust

```rust
fn may_delete(verified: bool, admin: bool, editor: bool, owns: bool) -> bool {
    verified && (admin || (editor && owns))
}

fn main() {
    let cases = [
        (false, true, false, false),
        (true, false, false, true),
        (true, false, true, true),
        (true, false, true, false),
        (true, true, false, false),
    ];
    for (verified, admin, editor, owns) in cases {
        println!("{}", may_delete(verified, admin, editor, owns));
    }
}
```

返回 bool，不通过成功授权就不执行资源操作。

### Zig

```zig
const std = @import("std");

fn mayDelete(verified: bool, admin: bool, editor: bool, owns: bool) bool {
    return verified and (admin or (editor and owns));
}

pub fn main() void {
    const cases = [_][4]bool{
        .{ false, true, false, false },
        .{ true, false, false, true },
        .{ true, false, true, true },
        .{ true, false, true, false },
        .{ true, true, false, false },
    };
    for (cases) |row| {
        std.debug.print("{}\n", .{mayDelete(row[0], row[1], row[2], row[3])});
    }
}
```

Zig 0.15.2 使用 and/or，和各语言内建布尔规则对应。

### Java

```java
public class Main {
    static boolean mayDelete(boolean verified, boolean admin, boolean editor, boolean owns) {
        return verified && (admin || (editor && owns));
    }

    public static void main(String[] args) {
        System.out.println(mayDelete(false, true, false, false));
        System.out.println(mayDelete(true, false, false, true));
        System.out.println(mayDelete(true, false, true, true));
        System.out.println(mayDelete(true, false, true, false));
        System.out.println(mayDelete(true, true, false, false));
    }
}
```

不使用客户端自行构造的角色标记作为可信身份。

### Kotlin

```kotlin
fun mayDelete(verified: Boolean, admin: Boolean, editor: Boolean, owns: Boolean): Boolean =
    verified && (admin || (editor && owns))

fun main() {
    println(mayDelete(false, true, false, false))
    println(mayDelete(true, false, false, true))
    println(mayDelete(true, false, true, true))
    println(mayDelete(true, false, true, false))
    println(mayDelete(true, true, false, false))
}
```

同一谓词可迁移到各语言；会话验证、资源加载和事务边界则依系统实现。

## 面试追问

**用户登录后能一直复用第一次通过的授权结果吗？** 不能。即使会话仍有效，编辑角色也可能被撤销，文章也可能转给其他人。每个请求都要针对目标资源和具体操作校验权限。若使用缓存，需要考虑权限变更如何使旧结果失效。[OWASP 授权指南](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request)

**编辑通过删除检查之后，文章转给了其他人，还应该继续删除吗？** 按本课的归属规则，应在写入时确认归属仍满足条件。例如让删除操作同时匹配文章编号和当前编辑的用户编号。没有匹配的行就不能报告已删除。

## 开放题

用户已经登录，服务端为什么仍要检查他能否查看某一笔订单？认证与授权各回答什么问题，401 和 403 怎样区分？

## 选择题

只在页面上隐藏“删除别人文章”的按钮，最主要的问题是？

A. 图标不够清楚

B. 攻击者仍可直接向服务端发请求，服务端必须独立授权

C. 登录后所有操作本来都允许

D. 把文章 ID 换成 UUID 就能完全解决

**答案：B。** A 与访问控制无关，C 混淆认证与授权，D 把标识难猜当作权限。前端提示改善体验，服务端验证建立安全边界。

## 参考

- [RFC 9110：401 与 403](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2)
