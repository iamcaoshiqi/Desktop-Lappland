# Lappy-beta-lpld-v2

本版修改正式 Electron 应用的“干员与时装”页面。

## 改动

- 大图使用现有无文字拉普兰德立绘，通过 CSS 放大裁切；暖白卡片底、细边框、独立文字区，保留夜半主题适配。移除旧图内烘焙的名称、英文与暗色遮罩。默认与时装卡片等高、名称对齐。
- 名称为粗体；`skin: default` 不显示副标题；其他时装以浅色小字展示 Notion 原文。卡片不展示职业或分隔符。
- 从 Notion 完整读取 21 个独立资源条目（18 个默认条目、3 个时装条目）。唯一 ID 保持原样，重复角色名不合并。所有图片、动作和桌宠播放暂时映射到拉普兰德默认资源。
- 删除详情页“当前时装／浏览其他时装”模块。当前条目的时装名仅作为静态身份文字展示，来源说明移至底部；动作预览与设为桌宠保留。
- 搜索支持角色名、时装名、ID 及已有英文名；首页快捷入口使用更新后的真实 ID。
- macOS 与 Windows 安装包配置的文件名统一为 `Lappy-beta-lpld-v2`，macOS Bundle 版本为 `0.1.23`。
- 继承上一版 `97fa210` 的独立首页导航、首页干员选择持久化、刷新／重启恢复、目录驱动立绘和仅拉普兰德资源打包配置。旧保存 ID 自动迁移至 Notion ID。

## 数据来源及后续维护

- 来源：https://app.notion.com/p/3f8f91e930d9800d92e8cf011673531f
- 数据源：`collection://3f8f91e9-30d9-8032-8ef8-000bd49b1a3b`
- 快照日期：2026-10-13；查询结果 `has_more: false`。
- 快照：`src/data/operator-catalog.json`，包含原始 `id`、`name`、`skin`。
- 资源映射：`src/operator-catalog.js`。`id` 表示真实选择，`resourceId` 表示占位资源来源。后续替换美术时应按 ID 更新资源映射，而非按可重复的角色名匹配。
- 这次是构建时本地快照，不包含实时同步或 Notion 凭据。后续 Notion 修改不会自动进入应用。
- Notion 没有职业字段；沿用原目录中已知的 10 个条目的职业，其他 11 个条目使用“未分类”，可在全部或未分类筛选下访问。
- 数据中的时装名称以 Notion 为准，例如拉普兰德的 `典雅噩兆`。截图中的文字仅作为排版参考。

## 运行与验证

```sh
npm ci
npm start
npm test
```

本轮在 Linux 云环境使用真实 Electron、Playwright 和临时虚拟显示器完成验证：

- `npm test`：全部 4 个测试文件通过，包括现有计时／提醒测试和新增目录资源检查。
- `scripts/check-catalog.cjs`：21 个唯一 ID、两种列表模式、默认副标题隐藏、三个时装副标题、名称／时装／ID／英文名搜索、空状态恢复、未分类筛选、全部 21 个详情页、四个实际动作视频、独立时装 ID 对应的真实桌宠窗口。
- 大图在 1487×1058、1020×740 下检查浅色／深色样式、无卡片横向溢出、卡片等高；实际截图比对参考中的近景裁切、单一名称及浅色副标题。
- `scripts/check-workbench.cjs`：原有完整工作台回归通过，涉及主题记忆、提醒增改删、专注状态、设置、桌宠菜单和提醒气泡；页面脚本错误为 0。
- `git diff --check`、修改后的 JavaScript 语法检查通过。

验收脚本需要 Playwright；可通过 `PLAYWRIGHT_MODULE` 指定现有安装路径。Linux 需运行中的显示器，可通过 `DISPLAY` 指定。截图默认写入 `work/`；目录验收脚本使用 `LAPPY_OUTPUT`，工作台脚本使用 `LAPPY_TEST_OUTPUT`。

## 交付边界

交付为应用源码和运行截图。未在 macOS／Windows 实机验收，未生成签名、公证 DMG 或 Windows 安装包；现有 macOS 打包仍需要原项目配置对应的签名身份。

## GitHub 简单验收

分支：`feat/lappy-beta-lpld-v2`，包含上一版 `feat/lappy-beta-lpld` 的历史，未合并 main。

[打开 v2 实际运行截图](previews/lappy-beta-lpld-v2/README.md)。截图来自最终整合版本的真实 Electron 窗口。

Mac 本地构建沿用 `npm run dist:lpld:mac`，输出目录为 `dist/lappy-beta-lpld-v2-build/`。
