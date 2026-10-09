# Lappy-beta-1 本地验收包

- 日期：2026-10-04
- 对外产品名：Lappy；内部代号 Desktop Lappland，npm 包名 `desktop-lappland`、Bundle ID `com.caoshiqi.desktoplappland` 保持不变。
- macOS 两个 Bundle 版本字段：`0.1.19` → `0.1.20`。npm 内部版本仍为 `0.1.0`。
- 架构：Apple Silicon / arm64。
- 交付：`dist/Lappy-beta-1.dmg`。
- 应用：`dist/lappy-beta-1-build/mac-arm64/Lappy.app`。
- 使用当前 main 工作区及其中尚未提交的新 UI 改动构建，未创建提交或改变分支。

## 验证

- 6 项行为测试通过；Git whitespace 检查通过。
- DMG 图像有效，应用代码签名 deep/strict 验证通过。
- 签名身份：Developer ID Application: Ruizhi Cao (HB5RGH3NMR)。
- 有效 entitlements 包含 allow-jit、allow-unsigned-executable-memory、disable-library-validation。
- 已启动打包后的应用，使用独立临时 userData 检查 Lappy 窗口标题、角色详情动作视频、设置页名称及图片；无页面脚本错误、无已显示图片加载失败。
- 最终交付 DMG 与构建原件 SHA-256 一致。
- `build.win` 保持原样；临时 `build.mac.notarize=false` 已恢复为原值 `true`。

## 公证状态

未上传 Apple，未公证、未贴票。构建日志明确记录跳过公证。当前机器 Gatekeeper 返回 accepted，但含 `source=Unnotarized Developer ID` 与 `override=security disabled`，不能据此声称默认安全策略的其他机器也能直接放行。分发检查提示 `Notary Ticket Missing`，符合本地验收包范围。
