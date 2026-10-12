# Lappy-beta-lpld 验收记录

## 状态与分支

本轮已完成代码与云端运行验证，**尚未生成 macOS DMG**。Linux 打包用于验证 app.asar 资源路径，不代表 macOS 签名或实机验收。

- 基线：`64a6d41`，Lappy-beta-1.1 源码归档。
- 测试分支：`feat/lappy-beta-lpld`，独立提交，未合并或推送至 main。
- 对外产品名、Bundle ID 和已有数据键不变；目标包名 `Lappy-beta-lpld.dmg`。
- macOS Bundle 版本：`0.1.22`；npm 内部版本维持 `0.1.0`。

## 验收行为

1. 四个侧栏入口依次为：首页、干员与时装、提醒、设置。启动进入首页；专注页归属首页导航。
2. 首页默认拉普兰德，快捷头像直接切换当前干员，保持在首页。选择保存到本地，刷新和完全退出重启后恢复；无效旧 ID 回退拉普兰德。
3. 首页和详情页均从干员目录的 `artworkSrc` 获取立绘。详情浏览不覆盖首页选择，预览不自动更改桌宠。
4. 干员与时装入口始终进入列表，初始大图，支持头像模式、职业筛选、搜索及详情返回。
5. 保留十个逻辑干员/时装条目及名称供多条目架构验收；头像、大图、立绘、动作缩略图、桌宠动作均使用拉普兰德默认资源。因此切换其他条目时名称和选中状态变化，测试版图片保持相同。
6. 动作支持待机、互动、坐下、睡觉；离开详情暂停预览。点击“设为桌宠”才应用当前详情动作。
7. 提醒、专注、双主题、侧栏收起和桌宠置顶沿用基线。

## 验证证据

- `npm test`：8 个测试通过，包括资源存在性、全部占位条目的资源一致性、首页选择恢复/回退，以及原有提醒和专注测试。
- 17 个 JS/CJS 文件通过语法检查；`git diff --check` 通过。
- `scripts/check-workbench.cjs`：在 Linux Xvfb 上运行真实 Electron 验证源码版；完整脚本也在 electron-builder 产出的 `linux-unpacked` 应用上通过。
- 已验证四入口顺序与高亮、列表两种模式、首页切换/刷新/完全重启、详情不覆盖首页、四种动作可加载、图片可加载、双主题、小窗口、提醒增改完成删除、专注暂停/结束、桌宠菜单/气泡。捕获到的页面脚本错误为 0。
- 包内目录已核对，仅含拉普兰德默认四个 WEBM、拉普兰德头像/大图和公共 UI 图标；立绘与动作缩略图在 `src/renderer/assets`。
- 独立代码审查未发现运行时缺陷；发现的测试路径分隔符问题已改为平台无关路径判断。
- Figma：用户提供画布 `4:4`；对应首页 `14:2`、详情 `18:559` 已读取设计上下文与截图。复用基线主题/组件/本地设计资源，导航和占位素材按本次用户要求调整。

## 在原 Mac 上构建

需要完整 Xcode、Apple Silicon 构建环境，以及基线使用的 Developer ID Application 签名证书 `Ruizhi Cao (HB5RGH3NMR)`。源码 ZIP 包含 `Lappy.icon` 原始文件与构建脚本。

```bash
npm ci
npm test
DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer \
PATH="/Applications/Xcode.app/Contents/Developer/usr/bin:$PATH" \
npm run dist:lpld:mac
```

目标：`dist/lappy-beta-lpld-build/Lappy-beta-lpld.dmg`。

该命令仅通过构建参数关闭公证，不修改 `package.json` 的 `notarize: true`，与 beta 1.1 的本地签名验收范围一致。签名验证和 DMG 校验须在 Mac 构建后执行：

```bash
hdiutil verify dist/lappy-beta-lpld-build/Lappy-beta-lpld.dmg
codesign --verify --deep --strict --verbose=2 dist/lappy-beta-lpld-build/mac-arm64/Lappy.app
shasum -a 256 dist/lappy-beta-lpld-build/Lappy-beta-lpld.dmg
```

未进行 Apple 公证、贴票、macOS 或 Windows 实机验收。基线提醒仍由主面板渲染进程调度，主面板关闭/应用退出时不调度，未在此版改成后台服务。基线首页在部分小窗口下存在滚动条，页面主体布局未在本轮重做。

## 在具备图形环境的机器复验交互

安装 Playwright 或通过 `PLAYWRIGHT_MODULE` 指向现有模块，然后运行 `node scripts/check-workbench.cjs`。默认启动源码应用，独立临时用户目录，截图写入 `work/playwright`；可用 `LAPPY_TEST_OUTPUT` 自定义输出路径，`LAPPY_EXECUTABLE` 指向打包应用可执行文件。Linux CI 需要显示服务；仅在隔离 CI 中按需设置 `LAPPY_TEST_NO_SANDBOX=1`。
