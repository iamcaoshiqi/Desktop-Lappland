# 全量资源映射（2026-12-01）

## 已完成

以 `/Users/caoshiqi/Desktop/Lappy 资源` 为源，按照已核对的 21 个角色／时装 ID 完成映射。

- 126 个原始文件已在项目对应目录中逐一通过 SHA-256 校验：84 个动作视频、21 张头像、21 张立绘。首次映射同步 82 个文件；透明资源补充后，又替换了新增 11 项对应的 44 个视频。
- 首页、头像选择、干员列表和详情使用 `UI/头像/<id>.png` 与 `UI/立绘/<id>.png`。
- 四个动作与桌宠播放使用各角色自己的视频，不再共用拉普兰德动作。既有大写目录继续兼容。
- 从每个真实视频生成对应动作缩略图，共 84 张，存于 `资源/UI/动作/<id>/<action>.png`。裁切按实际透明像素确定，不做背景抠色。
- 详情页统一沿用已有完整立绘布局，避免原横幅裁剪切掉新立绘头部。
- 打包规则已覆盖全部 210 个运行资源（126 个原始资源 + 84 张衍生缩略图），并由 `asarUnpack` 覆盖。
- 保留已有资源文件与其他用户修改；没有提交、推送或改动外部源资源目录。

## 验证

- `npm test`：13 项通过，包括独立角色映射、时装身份、大小写目录兼容、缺失及空文件不串用其他角色资源。
- 新资源完整性检查：Notion 21 条记录与目录一致，126 个文件无遗漏、无错名、无空文件。
- 84 个视频全量解码，共 20,777 帧；提取并缩小 alpha 平面后逐帧检查，均具有透明背景和可见主体，无不透明背景帧或空白帧。
- Electron 实际运行：21 项映射成功、84 个视频播放及实际透明像素检查成功、126 张图片解码成功（42 张原始图片 + 84 张缩略图）。
- 84 次详情动作预览及 84 次桌宠动作切换成功，无页面脚本错误。
- 包体核对：210 个运行资源均进入 `app.asar.unpacked`，与项目文件逐一 SHA-256 一致；34 个应用源文件与 `app.asar` 中内容一致。
- 直接启动打包后的 0.1.29 应用复验：21 个角色、84 个透明视频、126 张图片、84 次详情预览与桌宠动作切换均通过，无页面错误。
- `scripts/check-resource-mapping.cjs` 全部通过，退出码为 0，`opaqueVideos` 为空。

## 已解决的透明背景问题

首次导入时，以下 11 项的 44 个视频可播放，但实际呈现为不透明深色背景：

`amiya`、`amiya_skin_hydz`、`angelina`、`clementia`、`silverash`、`skadi`、`spangelina`、`spsilverash`、`spskadi`、`wang`、`yu`。

当时 Electron 实测这 44 个视频首个呈现帧没有透明背景像素；另以 FFmpeg 对 11 项的 Relax 视频在 0.3 秒取样，alpha 均为 255。

此前资源检查确认过可解码及 `alpha_mode=1` 元数据，但这不能证明背景实际透明；本轮真实像素检查补充纠正了这一限制。

用户重新导入透明资源后，44 个视频已通过完整性与逐帧透明通道检查，并同名同步到项目。84 张动作缩略图已全部重新生成，新增角色不再带有深色矩形背景。未抠色、转码或修改源目录文件。

## 本地验收包

- 文件：`dist/Lappy-0.1.29-resources-acceptance.dmg`（macOS arm64）。
- 版本号与构建号均为 0.1.29。
- `hdiutil verify`：DMG 校验和通过。
- `codesign --verify --deep --strict`：Developer ID 签名通过，JIT 等所需权限齐全。
- 未上传 Apple，未公证、未贴票。Gatekeeper 实测为 `rejected: Unnotarized Developer ID`；分发策略检查提示 `Notary Ticket Missing`。因此这是本地验收包，不是已通过公证的分发包。
- 构建期间临时关闭自动公证，结束后已恢复 `mac.notarize: true`；Windows 配置不变。
- 打包与检查记录：`dist/Lappy-0.1.29-resources-acceptance.json`。

## 复验与输出

- 重新生成动作缩略图：`python3 scripts/generate-action-previews.py`（需要本机 ffmpeg、ffprobe 与 Pillow）。
- 映射与透明度验收：`PLAYWRIGHT_MODULE=<本机 playwright 模块路径> node scripts/check-resource-mapping.cjs`。
- 最新源文件完整性、逐帧透明度检查：`output/resource-mapping-full/transparent-update/source-review.json`。
- 本轮 44 个文件的替换及 126 个原文件的一致性校验：`output/resource-mapping-full/transparent-update/sync.json`。
- 最新 Electron 结果与截图：`output/resource-mapping-full/transparent-update/runtime/`。
- 打包后的应用结果与截图：`output/resource-mapping-full/transparent-update/packaged-runtime/`。
- 包内源文件与资源逐项校验：`output/resource-mapping-full/transparent-update/bundle-verification.json`。
- 最初不透明视频的诊断（仅作历史记录）：`output/resource-mapping-full/source-alpha.json`。
- 打包规则核对：`output/resource-mapping-full/package-coverage.json`。
