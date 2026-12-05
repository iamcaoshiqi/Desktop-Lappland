# Focus Detail Scrub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将用户选定的拨尺方案接入正式专注页，并保持已有计时、恢复和累计行为。

**Architecture:** 新增一个专门处理时长拨尺和预设按钮的 DOM 控件。计时阶段复用 `FocusTimeline`；页面控制继续使用 `workbench.js` 中的同一个 `FocusTimer`，不增加第二套计时数据。

**Tech Stack:** Electron、原生 JavaScript / CSS、现有 Node tests 和 Playwright Electron 验收脚本。

**Spec:** `docs/focus-detail-2026-12-05.md`；选定方案截图 `output/playwright/focus-detail-2026-12-05/scrub-light.png` 与 `scrub-dark.png`。

## Global Constraints

- 沿用 15 / 25 / 45 / 60 分钟和 1–4 小时目标；已保存的非标准时长不被打开页面操作重置。
- 首页与详情页共用现有 `FocusTimer`、持久化和记录规则。
- 保留临光浅金、夜半冰蓝、中央固定游标与两侧渐隐。
- 当前分支已有大量用户改动；保留现有 checkout，不提交或整理无关文件。
- 用户已经批准方案并要求开发；直接完成实现和验证。

## Review Focus

- 拖动中切页、丢失指针或窗口隐藏：取消拖动并恢复已保存的选择，不能误改另一屏状态。
- 运行／暂停的记录重载：同一个截止时间或剩余秒数，设置不可修改。
- 非标准的历史时长：读入后正常显示、可再次开始，不能隐式截断到预设。
- 计时刚好完成或结束确认打开期间：只累计一次，取消确认不改变状态。
- 小窗口、键盘和减少动态效果：控制可见且可操作，隐藏页面不继续绘制。

## Task 1: 拨尺页面与交互

**Files:** Create `src/renderer/focus-duration-picker.js`, `scripts/check-focus-detail.cjs`; modify `src/renderer/index.html`, `src/renderer/pages.css`, `src/renderer/workbench.js`.

**Interfaces:** `FocusDurationPicker(element, presets, {onChange, onPreview})` consumes minute values. `update(minutes, disabled)` synchronizes external state without saving; `onChange(minutes)` fires only after a completed selection and `onPreview(minutes)` updates the displayed number during a drag. Reuse `FocusTimeline.update(timer)` for the running page.

- [x] Write an Electron acceptance script asserting that opening the focus page exposes a slider, choosing 45 minutes changes the persisted timer and home clock, dragging 25 minutes left 320px selects 45, keyboard changes do not switch pages, and canceling a pointer restores the committed value.
- [x] Run the script; expected failure: the duration slider is absent in the old page.
- [x] Replace the old ring layout, implement the picker and connect it to existing timer state. Match the selected design and use existing theme tokens.
- [x] Verify state guards, reload preservation, legacy duration, goal, completion/early-end and modal behavior in the same script. Expected: all assertions pass, no renderer errors.

## Task 2: 回归与交付

**Files:** Modify `scripts/check-focus-timeline.cjs`, `scripts/check-focus-visibility.cjs`; update this plan and `docs/focus-detail-2026-12-05.md`; remove only the current exploration directory after preserving selected screenshots.

**Interfaces:** The updated acceptance scripts consume the new slider/preset DOM and the detail `FocusTimeline`; application storage and `FocusTimer` APIs stay unchanged.

- [x] Update old detail-page assertions to the new controls and add native window visibility checks for the detail timeline.
- [x] Run `npm test`, then the detail and home timeline Electron scripts with the existing Playwright module. Expected: all Node tests and both Electron scripts pass.
- [x] Inspect light/dark screenshots at 1020×708 and 1280×820, plus setting/paused states; verify no overlap or clipping.
- [x] Review only this task's changes against `/tmp/lappy-focus-detail-baseline-2026-12-05`; obtain a fresh code review and resolve significant findings.
- [x] Save selected reference screenshots, remove this round's prototype and update verification notes.
- [x] Reload/open the development app on the new focus page. After unlock, restarted the current checkout and visually confirmed the 25-minute scrub ruler in the actual Lappy window; closed the obsolete comparison tab.

## Progress

- Baseline snapshots saved before editing, for a task-only diff despite unrelated uncommitted work.
- Pre-flight: Task 2 consumes Task 1's `#focus-duration`, `#focus-duration-presets`, `#focus-page-timeline` and `pageFocusTimeline`; no conflicting interfaces.
- Task 1 complete: the old page failed on the absent slider; the implemented page passed the full Electron interaction check.
- Node suite: 38 / 38 passed. Screenshot capture now reloads a clean session after legacy-duration checks and finishes CSS transitions before capture.
- Task 2 verification: both Electron acceptance scripts passed, including native hiding/showing of both timelines.
- Final review: fresh read-only review completed. Ruling: proposed stale dialog return-value issue did not reproduce; two-entry native tracing observed `end → end → ''` on confirm/open/Escape, with the new session still running. Keep the existing handler and retain the sequential cancellation regression. Cost if platform behavior changes: cancellation could end a session; the regression is intended to detect it.
- Final: minor (deferred): hidden detail still synchronizes ticks once per second via the existing global renderer; continuous frame animation is suspended. Further background DOM optimization is outside this UI integration.
