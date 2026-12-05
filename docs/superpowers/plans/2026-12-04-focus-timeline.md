# Focus Timeline Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** 将用户确认的首页专注时间轴与双主题磨砂控制接入现有应用。

**Architecture:** 复用 FocusTimer 作为唯一计时来源；新增独立时间轴视图与纯刻度计算函数。首页渲染只负责传递计时状态及更新按钮标签，其他页面继续使用已有圆环。

**Tech Stack:** Electron、原生 JavaScript / CSS、Node test runner、现有 Electron 自动验收方式。

**Spec:** `docs/focus-timeline-2026-12-04.md`

## Global Constraints

- 保留现有未提交工作，使用当前检出的项目；不打包、不发布。
- 只改首页专注模块及必要连接代码，不改计时与累计规则。
- 夜半冰蓝柔光；临光浅香槟金；控制在左下，今日进度在右下。
- 当前用户已确认方案并授权开发，继续完成实现与验收。

## Review Focus

- 起点、终点、1–180 分钟时长不得出现无效刻度或布局溢出。
- 暂停/恢复/重载之后时间轴和数字使用同一时间来源。
- 离开首页、窗口隐藏或减少动态效果时停止逐帧绘制。
- 1020px 窄窗口、双主题下按钮、今日进度和全局按钮可辨认。
- 提前结束、完成入账与专注详情页控制不因图标化而失效。

### Task 1: 时间轴几何与状态

**Files:** 新建 `src/renderer/focus-timeline.js`、`tests/focus-timeline.test.js`。

**Interfaces:** `getFocusTicks(duration, elapsed)` 返回真实范围内的刻度数组（seconds/position/height/opacity/label/past）；`FocusTimeline(element).update(timer)` 读取现有 FocusTimer。

- [x] 先写边界、中心定位、单调移动、短长时长的测试，确认缺少实现时失败。
- [x] 实现有限窗口与中心放大，节点复用，按可见性与动态偏好启停动画。
- [x] 运行新测试及已有计时测试。

### Task 2: 首页 UI 接入

**Files:** 修改 `src/renderer/index.html`、`workbench.css`、`workbench.js`；增加 Feather play/pause 图标。

- [x] 以新时间轴替换首页圆环，保留辅助功能状态与详情页圆环。
- [x] 接入开始/暂停/继续/结束、双主题局部颜色与窄窗口布局。
- [x] 全部 Node 测试与语法检查通过。

### Task 3: Electron 验收与视觉对照

**Files:** 新建 `scripts/check-focus-timeline.cjs`；截图保存到 `output/playwright/focus-timeline/`。

- [x] 使用隔离用户数据验收生命周期、重载、完成只入账一次、尺寸与主题、减少动态效果。
- [x] 对照已确认效果图，修正可见布局差异并保存截图。
- [x] 由独立审查核对本次补丁，处理必要发现，记录验收结果并打开开发预览。

## 执行记录

- 复用现有工作目录并创建 `codex/focus-timeline` 分支，避免复制或覆盖大量已有修改。
- 不提交混合的既有用户修改；通过本次修改前的文件快照区分本次补丁。

- Task 1/2：新几何测试先报缺失模块，完成实现后 9 项定向测试通过，全部 38 项 Node 测试通过。
- 原生窗口诊断：Playwright 接管时隐藏窗口仍报告 visible；不接管的 Electron 窗口正确触发 hidden 并停止动画。将窗口隐藏验收独立为原生子进程，避免虚假的测试失败。

- Task 3：三尺寸 × 双主题及完整原生操作验收通过，最终对照见 design-qa.md。
- Final review：独立只读审查已完成；live region 重复写入回归先红后绿，全部 38 项测试及 Electron 验收通过；截图选区已清除并重截。无未处理的重要发现。
