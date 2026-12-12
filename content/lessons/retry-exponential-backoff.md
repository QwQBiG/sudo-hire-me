---
slug: "retry-exponential-backoff"
title: "失败后为什么不该立刻无限重试"
description: "计算指数退避和抖动，理解重试预算、放大流量与幂等前提。"
subject: "并发与系统设计"
order: 158
minutes: 18
lab: "workbench"
objectives: ["手算前三次退避间隔", "解释抖动避免同步重试", "把重试限制在总截止时间与幂等边界内"]
prerequisites: ["timeouts-deadlines"]
---

# 失败后为什么不该立刻无限重试

## 只对值得重试的失败重试

远端短时繁忙、网络暂时断开可能恢复；参数错误通常不会因为再发一次就消失。**指数退避**（Exponential Backoff）让连续失败后的等待间隔增大。本题从 100 ms 开始，依次为 100、200、400、800 ms，封顶 800 ms；**抖动**（Jitter）是在间隔上加入随机化，避免许多客户端同一时刻再次打向恢复中的服务。[AWS：Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)

## 逐步推演

### 第一次失败：等待 100 ms

假设请求发生在 t=0，失败后在无抖动模型下 t=100 ms 重试。若失败原因是永久参数错误，应该停止，而不是启动时间表。

### 第二次失败：再等 200 ms

第二次在 t=100 ms 失败，再等待 200 ms，第三次最早从 t=300 ms 开始。不能误算成“第二次在 t=200 ms”。

### 第三次失败：再等 400 ms

第四次最早 t=700 ms。若总截止时间只有 t=500 ms，就不能为了遵守退避表而安排这次尝试；还要限制总尝试次数，避免层层调用都重试使请求数成倍放大。[AWS Builders’ Library：Timeouts, Retries, and Backoff with Jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)

## 面试回答

我先区分可能自行恢复的临时故障和必须改参数才能解决的错误。临时故障可在截止时间内有限重试，例如把三次重试的等待上限设为 100、200、400 毫秒，每次在 0 到当次上限之间随机等待。这是带抖动（Jitter）的指数退避（Exponential Backoff），能减少大量客户端同时重试的压力。

达到次数上限或剩余时间不够就停止。创建订单的请求如果可能已经执行，我会沿用原幂等键重试或先查订单结果。没有去重保障时，盲目重发会重复创建订单。

## 常见误区

- **“超时就说明服务没执行。”** 服务可能完成操作但响应丢失。
- **“退避越久越可靠。”** 超过用户截止时间的重试没有意义。
- **“重试能治疗过载。”** 同步重试可能进一步放大过载。

## 开放题

服务短暂不可用，上千个客户端同时收到错误，你会怎样决定哪些请求可以重试、隔多久再试、何时停止？如果请求可能已经创建了订单，还需要考虑什么？

## 选择题

不加抖动且前三次等待为 100、200、400 ms，第一次在 t=0 失败，第四次最早何时发起？

- A. t=300 ms
- B. t=400 ms
- C. t=700 ms
- D. t=800 ms

**答案：C。** 三段等待累计 100+200+400=700 ms；真实策略还须服从总截止时间。

## 面试追问

**一个请求到达 A，调用链为 A → B → C → D。A、B、C 各自调用下游最多尝试 3 次，包含首次。D 最多收到多少次调用？** 假设每次都失败、没有截止时间提前终止。A 最多调用 B 三次，每次 B 又能调用 C 三次，共 9 次。每次 C 最多调用 D 三次，最终 D 收到 `3 × 3 × 3 = 27` 次调用。通常应明确由哪一层负责重试，避免层层放大。

**客户端只剩 80 毫秒就到截止时间，下次退避要等 100 毫秒，还该重试吗？** 若这个截止时间约束整次请求，就不该安排这轮重试。等待本身已超过剩余预算。即使只需等 30 毫秒，后一次调用最多也只剩约 50 毫秒，还要考虑处理响应的时间。

## 参考资料

- [AWS：Exponential Backoff and Jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)
- [AWS Builders’ Library：Timeouts, Retries, and Backoff with Jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
