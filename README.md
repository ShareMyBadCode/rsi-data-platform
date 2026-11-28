# rsi-data-platform · 人工编排记忆结构（前端）

week4 流程自进化组：在 rsi-flow 平台上用**人工编排的记忆结构**修复 MemoryAgentBench 错题。本仓库是前端项目，实现了 **10 套独立的编排 UI**（每道题一套专属节点结构）。

## 10 套编排 UI

点击「运行」后，前端按顺序自动循环 10 套结构：每跑到一题，画布就切换到该题**专属的节点结构**（节点名带 case 编号 + 题目内容，例如「case1 问题解析：养 Luna 多久」「case1 冲突裁决：取最新年龄」），并把该题的 structure（题目数据 + 节点序列）发给后端 `FLOW_RUN`，返回答案显示在结果窗口。

10 套结构对应 4 骨架（按 baseline 失败根因设计）：

| 骨架 | 案例 | 读链路特点 |
|------|------|-----------|
| K 知识更新 | case1/2/3（养猫 9 个月 / 治疗师 every week / 粉丝 1300） | 含「冲突裁决」取最新值 |
| T 时间推理 | case4/5/6（找房 14 天 / 巧克力蛋糕 / Met Museum） | 含「确定性计算」算日期差 |
| M 多会话聚合 | case7/8（信仰活动 3 天 / 折扣 20%） | 含「确定性计算」计数/求差 |
| P·U 偏好/对象 | case9/10（NAS 决策 / Sarah） | 跳过计算，检索偏好/同义词 |

**端到端验证：10/10 全对**（前端真实点击运行）。

## 关键文件

```
src/xpages/Login/
├── index.tsx                            # Login 页：循环 10 套 + 运行结果窗口（可拖动/缩放/自适应）
└── test/
    ├── memory_demos.tsx                 # 10 套视图数据（含每题专属节点标题 nodeTitles）+ makeView/makeStructure
    └── memory_demo.tsx                  # 9 节点通用画布（早期版本，保留参考）

src/flows/com.horsecoder.common.whuTalent.flowTesting.core/Run/index.ts
                                         # flowRun：POST 到后端 /api/engine/flow
```

## 关键改动

1. **10 套独立 UI**：`memory_demos.tsx` 为每道题定义专属 `nodeTitles`（节点名 = case 编号 + 题目动作），不再千篇一律。
2. **点击运行自动循环**：`index.tsx` 的 onClick 串行循环 10 套，`setView` 切换画布 + `flowRun` 传 structure + 记录答案。
3. **500 修复**：根因是 Next.js 代理 30s 超时（后端单题要 1-3 分钟）；改为前端直连后端 `http://localhost:39910/api/engine/flow` + 后端 `@CrossOrigin`。
4. **结果窗口**：可拖动（标题栏）、可缩放（右下角三角，最小 300×240）、内容自适应滚动。

## 运行方式

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

需要后端先启动（`rsi-data-spring-boot`，端口 39910）。点「运行」→ 前端循环 10 套 → 结果窗口逐题显示答案。

## 对应仓库

- 后端项目：[rsi-data-spring-boot](https://github.com/ShareMyBadCode/rsi-data-spring-boot)
- 数据分析（10 案例文档 + 编排 JSON + 结果）：[rsi-data-analysis](https://github.com/ShareMyBadCode/rsi-data-analysis)
