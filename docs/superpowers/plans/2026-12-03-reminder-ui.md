# 提醒列表 A / 首页清单 B Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task. The user approved implementation in the existing checkout; preserve its unrelated uncommitted work and do not commit it.

**Goal:** 实现已确认的列表 A、首页 B、无描边玻璃删除反馈和全部完成掉落效果。
**Architecture:** 复用 ReminderModel 与现有主进程保存接口；渲染层共用保存事务，首页保留本次访问中完成的行，并在最后一次保存成功后播放一次掉落。外层卡片保持固定，已完成数据永久保留。
**Tech Stack:** Electron / 原生 JavaScript、CSS / Node test / 现有 Electron 验收工具。
**Spec:** `docs/previews/reminders-2026-12-03/README.md`，以用户后续确认的 A 列表 + B 首页及全部完成掉落为准。

## Global Constraints

- 标题 → 详情 → 日期时间；延续炭灰与浅色主题，独立卡片。
- 删除弹窗固定 520px、视口安全宽度、无描边磨砂玻璃；取消 / 删除等宽居中，删除为红色。
- 删除成功提示 156 × 44px，2 秒；错误提示仍为 5 秒。
- 首页建议 360px，逐行标题、时间、选框；可滚动访问超过两条的提醒。
- 单次完成持久保存，每日提醒只完成当天；减少动态效果和键盘操作省略掉落。
- 当前目录已有用户修改；以临时文件备份作为本轮差异基线，无提交、推送、打包。

## Review Focus

- 保存失败或重复点击：回退到已保存状态，不错误显示成功或掉落。
- 多于两条、被隐藏的到期提醒：只有当天全部待办完成才掉落。
- 跨日、导航离开或后台：取消旧动画，不在重新打开时重播。
- 长标题、长详情、小窗口与浅色主题：不挤压操作、不溢出。
- 键盘焦点、减少动态效果：状态正确、无被移除控件上的丢失焦点。

### Task 1: 数据与状态

**Files:** `src/renderer/reminder-model.js`, `tests/reminder-model.test.js`, `src/renderer/renderer.js`
**Interfaces:** `ReminderModel.todaySummary(items, now)` 返回当日有序 items、pendingCount、completedCount、allCompleted；`saveReminders(nextItems)` 返回 Promise<boolean>，失败恢复权威快照；`setReminderCompleted(id)` 复用保存事务。
- [x] 先添加当天完成判定用例并运行，确认缺失接口导致失败。
- [x] 实现模型与保存事务，串行提交，广播保存期间合并，保持错误消息可读。
- [x] 运行模型与服务测试，预期全部通过。

### Task 2: 视觉与首页动效

**Files:** `src/renderer/index.html`, `src/renderer/pages.css`, `src/renderer/workbench.css`, `src/renderer/workbench.js`, `src/renderer/renderer.js`
**Interfaces:** 首页使用 Task 1 的 summary 和完成事务；`resetHomeReminderSession()` 处理导航/跨日；`workbenchFeedback(message, {duration, compact})` 控制删除成功提示。
- [x] 调整卡片信息顺序、删除对话框、紧凑提示；不改变其他弹窗。
- [x] 用稳定 DOM 行呈现首页清单，保存后判断全部完成；只对内部行播放掉落，随后显示完成空态。
- [x] 处理快速点击、失败回退、长文本、跨日、隐藏到期项、键盘/减少动态效果和焦点。
- [x] Electron 验收：真实存储、全完成、三条以上、删除取消/成功/失败、2 秒、两种主题/窗口、跨日与重新打开。预期无渲染错误。

### Task 3: 验证与交付

**Files:** `scripts/check-reminder-ui.cjs`, `docs/reminder-ui-2026-12-03.md`
- [x] 运行 `npm test` 和现有提醒验收；仅在新失败或改动时重复相关检查。
- [x] 对本轮差异做独立审阅；解决影响正确性的发现。
- [x] 输出真实界面截图和验证记录，提供隔离数据的开发预览。

## Progress

2026-12-03：用户已确认执行。临时基线：`/var/folders/3y/7npt0prd59xcr4kz2cc1qd0h0000gn/T/lappy-reminder-ui-before-mcaibpml`。

完成：模型测试先失败后通过；原提醒 Electron 回归通过；新界面验收与 31 项单元测试全部通过。独立审阅的两项竞态以及额外 800px 布局遮挡均先复现再修复，最终全套验收无渲染错误。保留已有工作区、无 Git 提交与打包。
