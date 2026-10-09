# Lappy-beta-1.1 本地验收包

- 图标源：项目根目录 `Lappy.icon`（保留原始 Icon Composer 文件与图层）。
- macOS 配置：`build.mac.icon = Lappy.icon`，由现有 electron-builder 原生编译为 `Assets.car` 与 `icon.icns`。
- 设置页图标预览：`src/renderer/assets/app-icon.png`，从同一原生编译结果导出。
- 对外产品名：Lappy；内部包名、Bundle ID、用户数据标识保持不变。
- 版本：两个 macOS Bundle 版本字段均由 `0.1.20` 升至 `0.1.21`。
- 目标文件：`dist/Lappy-beta-1.1.dmg`；Apple Silicon / arm64。
- 当前 main 工作区构建，未新建分支或提交；旧验收包保留。

## 构建环境

编译 `.icon` 使用本机完整 Xcode。构建环境将 `DEVELOPER_DIR` 指向 `/Applications/Xcode.app/Contents/Developer`，并把该目录的 `usr/bin` 放入 PATH，供 electron-builder 调用 `actool`。

## 验收范围

本地 Developer ID 签名；不上传 Apple、不公证、不贴票。构建期间临时关闭 `build.mac.notarize`，构建结束后恢复原值。Windows 配置未修改。

## 验证结果

- DMG 完整性和应用代码签名检查通过；包内两个版本字段均为 `0.1.21`。
- 包内包含原生 `Assets.car` 和 `icon.icns`，图标引用正确，ICNS 与编译源一致。
- 使用隔离的临时用户目录启动打包应用通过；设置页图片、动作视频加载正常，无页面错误。
- 公证票据缺失符合本次本地验收范围；本机 Gatekeeper 检查存在 `security disabled` 覆盖，不能据此保证其他设备放行。
- `build.mac.notarize` 已恢复为 `true`，Windows 配置保持不变。
- 最终 DMG SHA-256：`b6346f4f78796fc36699cb95ef371fea4f230bf5ca1d6b4d2e937d0a7b6da41a`。

## 源码归档 · 2026-10-09

- 将本版应用源码、资源、图标源文件、测试和验收文档归档到 `main`，作为 GitHub 与 Codex 云端工作的代码基线；原有 `release/mac-beta`、`release/win-beta` 保留历史发布状态。
- 逐文件比较本地文件与 `dist/lappy-beta-1.1-build/mac-arm64/Lappy.app/Contents/Resources/app.asar` 内的 `src/`、`资源/`：109 个文件内容一致，`src/` 无额外文件。
- 本次运行 `npm test`：6 项通过；12 个 JavaScript 文件语法检查通过。暂存检查仅提示 `src/renderer/workbench.css` 文件末尾有空行，为保留与产物相同的源码字节而保留；允许末尾空行的 whitespace 检查通过。
- 本次只归档源码，未重新打包；macOS Bundle 版本保持 `0.1.21`。设计原型、验收截图、缓存和 DMG 留在本地，不纳入本次源码归档。
