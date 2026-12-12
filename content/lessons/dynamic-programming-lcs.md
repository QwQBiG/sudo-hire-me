---
slug: "dynamic-programming-lcs"
title: "最长公共子序列：相同不等于连续"
subject: "数据结构与算法"
description: "从两串前缀的状态表找出公共子序列，并看懂并列最优时答案为何不唯一。"
order: 76
minutes: 22
lab: "workbench"
objectives: ["区分子序列和子串", "填出 LCS 状态表并回溯一个答案", "说明时间空间复杂度和并列最优"]
prerequisites: ["dynamic-programming-intro", "array-linked-list"]
---

# 最长公共子序列：相同不等于连续

## 先辨认问题

给定 `X=ABC`、`Y=ACB`，最长公共子序列（Longest Common Subsequence，LCS）的长度是 2。`AB` 同时出现在两串里：在 X 中占第 1、2 位，在 Y 中占第 1、3 位。`AC` 也可以，因此**答案可能不唯一**。子序列只要求相对顺序不变，可以跳过字符；子串（Substring）要求字符连续。`BC` 不是这两串的公共子序列，因为 Y 中 B 在 C 后面。

定义 `dp[i][j]` 为 `X` 的前 `i` 个字符与 `Y` 的前 `j` 个字符的 LCS **长度**。空前缀没有公共字符，所以 `dp[0][j]=dp[i][0]=0`。每格只问两串的**末尾字符**是否相等：

- 若 `X[i-1] == Y[j-1]`，可以把这个字符接在两个更短前缀的最优解之后：`dp[i][j]=dp[i-1][j-1]+1`。
- 否则两个末尾不能同时贡献给同一个公共子序列，至少舍弃一个：`dp[i][j]=max(dp[i-1][j],dp[i][j-1])`。

| X 前缀 / Y 前缀 | 空 | A | AC | ACB |
| --- | ---: | ---: | ---: | ---: |
| 空 | 0 | 0 | 0 | 0 |
| A | 0 | 1 | 1 | 1 |
| AB | 0 | 1 | 1 | 2 |
| ABC | 0 | 1 | 2 | 2 |

## 逐步推演

### 第一行：X 只取 A

`dp[1][1]=1+dp[0][0]=1`，因为 A 与 A 相同。再看 `AC`、`ACB`，虽然它们末尾分别是 C、B，仍可舍弃 Y 的末尾，沿用左边的 1。第一行依次是 `0,1,1,1`。

### 第二行：X 取 AB

`dp[2][2]` 比较 B 与 C，不同，取上方 `dp[1][2]=1` 和左方 `dp[2][1]=1` 的较大值。到 `dp[2][3]`，B 与 B 相同，得 `1+dp[1][2]=2`，对应 `AB`。

### 第三行：X 取 ABC

`dp[3][2]` 的两个末尾都是 C，得 `1+dp[2][1]=2`，对应 `AC`。右下角 `dp[3][3]` 比较 C 与 B，不同，上方和左方都为 2，所以最终长度仍为 2；这个平局正好解释两个可行答案。

### 从右下角还原一个序列

本课规定平局优先向上：从 `(3,3)` 到 `(2,3)`，此时 B 对 B，相同，收下 B 并走到 `(1,2)`；A 对 C 不同，向左到 `(1,1)`，收下 A。逆序得到 `AB`。若在 `(3,3)` 先向左，可走出 `AC`。表格只存长度，回溯时必须依据字符与相邻格，不能把 `dp[3][3]=2` 当作答案字符串。

## 面试回答

LCS 是保持相对顺序、但不要求连续的最长公共子序列。令 `dp[i][j]` 为两串前缀的 LCS 长度，空前缀为 0；末尾字符相同就取左上角加 1，否则取上方与左方的较大值。填 `m×n` 个状态需 `O(mn)` 时间；保存整表用于回溯一个序列需 `O(mn)` 空间。若只求长度，可滚动保存两行，空间降到 `O(min(m,n))`。平局可能有多个正确序列，不应要求输出唯一字符串。

## 多语言示例

输入 `ABC` 与 `ACB`。字符相同就走向左上角，字符不同时若上、左两格长度相同就优先向上。预期输出 `2 AB`。表的尺寸为 `(m+1) × (n+1)`，边界行和边界列都表示空前缀。

本例只用 ASCII 字符。它们在 UTF-8 中各占 1 字节，在 UTF-16 中各占 1 个码元（2 字节）。比较一般文本时，先约定比较字节、码点还是用户感知的字符，再把字符串切分成相应单位。

### C

```c
#include <stdio.h>

int main(void) {
    const char x[] = "ABC", y[] = "ACB";
    enum { M = sizeof x - 1, N = sizeof y - 1 };
    int dp[M + 1][N + 1] = {0};
    for (int i = 1; i <= M; ++i) {
        for (int j = 1; j <= N; ++j) {
            int up = dp[i - 1][j], left = dp[i][j - 1];
            if (x[i - 1] == y[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;
            else dp[i][j] = up >= left ? up : left;
        }
    }
    char answer[M + 1] = {0};
    int i = M, j = N, k = dp[M][N];
    while (i > 0 && j > 0) {
        if (x[i - 1] == y[j - 1]) {
            answer[--k] = x[i - 1];
            --i;
            --j;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) --i;
        else --j;
    }
    printf("%d %s\n", dp[M][N], answer);
    return 0;
}
```

`sizeof x - 1` 排除了结尾的零字节。`k` 初始为答案长度，从后向前填，最后保留字符串终止符。

### C++

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    const std::string x = "ABC", y = "ACB";
    const int m = static_cast<int>(x.size()), n = static_cast<int>(y.size());
    std::vector<std::vector<int>> dp(m + 1, std::vector<int>(n + 1, 0));
    for (int i = 1; i <= m; ++i) {
        for (int j = 1; j <= n; ++j) {
            dp[i][j] = x[i - 1] == y[j - 1]
                ? dp[i - 1][j - 1] + 1
                : std::max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    std::string answer;
    int i = m, j = n;
    while (i > 0 && j > 0) {
        if (x[i - 1] == y[j - 1]) {
            answer.push_back(x[i - 1]); --i; --j;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) {
            --i;
        } else {
            --j;
        }
    }
    std::reverse(answer.begin(), answer.end());
    std::cout << dp[m][n] << ' ' << answer << '\n'; // 2 AB
}
```

### Python 3

```python
x, y = 'ABC', 'ACB'
m, n = len(x), len(y)
dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if x[i - 1] == y[j - 1]:
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])

answer = []
i, j = m, n
while i > 0 and j > 0:
    if x[i - 1] == y[j - 1]:
        answer.append(x[i - 1]); i -= 1; j -= 1
    elif dp[i - 1][j] >= dp[i][j - 1]:
        i -= 1
    else:
        j -= 1
print(dp[m][n], ''.join(reversed(answer)))  # 2 AB
```

回溯先得到 B，再得到 A。用 `reversed` 读出相反顺序即可。任一输入为空串时循环不会执行，答案长度为 0。

### Rust

```rust
fn main() {
    let (x, y) = (b"ABC", b"ACB");
    let (m, n) = (x.len(), y.len());
    let mut dp = vec![vec![0_usize; n + 1]; m + 1];
    for i in 1..=m {
        for j in 1..=n {
            dp[i][j] = if x[i - 1] == y[j - 1] {
                dp[i - 1][j - 1] + 1
            } else {
                dp[i - 1][j].max(dp[i][j - 1])
            };
        }
    }
    let (mut i, mut j) = (m, n);
    let mut answer = Vec::new();
    while i > 0 && j > 0 {
        if x[i - 1] == y[j - 1] {
            answer.push(char::from(x[i - 1]));
            i -= 1;
            j -= 1;
        } else if dp[i - 1][j] >= dp[i][j - 1] {
            i -= 1;
        } else {
            j -= 1;
        }
    }
    println!("{} {}", dp[m][n], answer.iter().rev().collect::<String>());
}
```

这里使用字节串以便按下标访问。若要按 Unicode 标量值比较，先把两段文本分别转成字符数组，如 `let x: Vec<char> = "你好".chars().collect();`。回溯时用 `answer.push(x[i - 1]);` 收集字符。一个用户看到的字符可能由多个标量值组成。

### Zig

```zig
const std = @import("std");

pub fn main() void {
    const x = "ABC";
    const y = "ACB";
    var dp = [_][y.len + 1]usize{[_]usize{0} ** (y.len + 1)} ** (x.len + 1);
    for (x, 1..) |a, i| {
        for (y, 1..) |b, j| {
            dp[i][j] = if (a == b) dp[i - 1][j - 1] + 1
                else @max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    var i: usize = x.len;
    var j: usize = y.len;
    const len = dp[i][j];
    var answer: [x.len]u8 = undefined;
    var k = len;
    while (i > 0 and j > 0) {
        if (x[i - 1] == y[j - 1]) {
            k -= 1;
            answer[k] = x[i - 1];
            i -= 1;
            j -= 1;
        } else if (dp[i - 1][j] >= dp[i][j - 1]) {
            i -= 1;
        } else {
            j -= 1;
        }
    }
    std.debug.print("{d} {s}\n", .{ len, answer[0..len] });
}
```

`for (x, 1..)` 从第一个字节开始遍历，配对的计数从 1 起，正好对应前缀长度。只输出回溯填好的切片。

### Java

```java
public class Main {
    public static void main(String[] args) {
        String x = "ABC", y = "ACB";
        int m = x.length(), n = y.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; ++i) {
            for (int j = 1; j <= n; ++j) {
                dp[i][j] = x.charAt(i - 1) == y.charAt(j - 1)
                    ? dp[i - 1][j - 1] + 1
                    : Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        StringBuilder answer = new StringBuilder();
        int i = m, j = n;
        while (i > 0 && j > 0) {
            if (x.charAt(i - 1) == y.charAt(j - 1)) {
                answer.append(x.charAt(i - 1));
                --i;
                --j;
            } else if (dp[i - 1][j] >= dp[i][j - 1]) --i;
            else --j;
        }
        System.out.println(dp[m][n] + " " + answer.reverse());
    }
}
```

`charAt` 取得指定下标的 UTF-16 码元。前缀长 i 时，最后一个码元的下标为 `i-1`。

### Kotlin

```kotlin
fun main() {
    val x = "ABC"
    val y = "ACB"
    val dp = Array(x.length + 1) { IntArray(y.length + 1) }
    for (i in 1..x.length) {
        for (j in 1..y.length) {
            dp[i][j] = if (x[i - 1] == y[j - 1]) dp[i - 1][j - 1] + 1
                else maxOf(dp[i - 1][j], dp[i][j - 1])
        }
    }
    val answer = StringBuilder()
    var i = x.length
    var j = y.length
    while (i > 0 && j > 0) {
        when {
            x[i - 1] == y[j - 1] -> {
                answer.append(x[i - 1])
                i--
                j--
            }
            dp[i - 1][j] >= dp[i][j - 1] -> i--
            else -> j--
        }
    }
    println(dp[x.length][y.length].toString() + " " + answer.reverse())
}
```

`when` 的第二个分支使用 `>=`，因此平局时减少 i，沿表格向上走。

## 选择题

`X=ABC`、`Y=ACB` 的 LCS 长度为 2。若有人说“答案一定是 `AB`，因为最长公共子串只有一种”，问题出在哪？

- A. LCS 要求连续，所以 `AB` 不合法
- B. 把子序列误说成子串，而且 `AC` 也是长度 2 的公共子序列
- C. `ABC` 与 `ACB` 的 LCS 长度是 3
- D. 表格只能求长度，绝对不能回溯序列

**答案：B。** 子序列可跳字符，最优序列可能不唯一；A、C、D 均与定义或回溯方法相矛盾。

## 开放题

什么是两个字符串的最长公共子序列，怎样求出它的长度，若还要输出一个具体序列该保留哪些信息？

## 面试追问

**求 `ABC` 与 `ACB` 的最长公共子序列，回溯时平局优先向左会改变结果吗？** 长度仍是 2。右下角比较 C 和 B，上、左都为 2。向左走到前缀 `ABC` 和 `AC`，末尾的 C 可以配对，接着还能配对 A，得到 `AC`。优先向上则得到 `AB`。

**把最长公共子序列改为最长公共子串，字符不相等时还取上、左两格的最大值吗？** 子串要求连续，可以把每格改为“恰好在这两个位置结束的公共后缀长度”。末尾不同就清零，末尾相同才用左上角加 1。答案要取整张表的最大值。例如 `ABC` 与 `ABX` 的最长公共子串是 `AB`，长度 2，但右下角为 0。

## 参考资料

- [MIT 6.006：Longest Common Subsequence 课程资料](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/resources/lec20/)
