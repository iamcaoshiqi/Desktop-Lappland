# 已有资源映射测试（2026-11-30）

来源：`/Users/caoshiqi/Desktop/Lappy 资源`。
对照清单：https://app.notion.com/p/3f8f91e930d9800d92e8cf011673531f
本次读取的 21 个 ID、角色名和皮肤名与项目清单一致。

## 映射规则

- 动作：`角色ID/角色名-皮肤名-基建-动作-x1.webm`；default 对应文件名中的“默认”。
- 头像：`UI/头像/角色ID.png`。
- 立绘：`UI/立绘/角色ID.png`，用于首页、列表大图和详情。
- 项目内既有大写 ID 目录（如 Shu、Lappland）保留，通过目录实际名称解析，兼容大小写敏感的文件系统。
- 每个文件独立判断；未提供的资源保留原来的图片、动作或占位图。空文件不接入。
- 新库中的已有文件已复制到项目 `资源`；当前运行不直接监听桌面资源库，后续新增文件需要再同步。

## 本次范围

10 套动作，每套 Relax、Sit、Sleep、Interact：
`lappland`、`lappland_skin_ezdy`、`splappland`、`splappland_skin_wxdqb`、`zuole`、`shu`、`wisadel`、`ulpianus`、`ptilopsis`、`deepcolor`。

新增头像和立绘对应 `shu`、`splappland`，合计 4 张。
44 个源文件与项目文件逐一通过 SHA-256 一致性检查。其余 11 个角色沿用原有资源。
动作缩略图没有提供新文件，继续保留已有缩略图。

## 验证

- `npm test`：13/13 通过；包含部分资源缺失时保留原映射的回归检查。
- `scripts/check-resource-mapping.cjs`：Electron 实际解码 40 个视频、4 张图片；黍和荒芜拉普兰德的详情与桌宠切换通过。
- `git diff --check` 通过。
- 测试输出：`output/resource-mapping/results.json` 及两张详情截图。
- 已补充打包文件清单，本次未重新打包或公证。

复测命令：`node scripts/check-resource-mapping.cjs`。若项目未安装 Playwright，通过 `PLAYWRIGHT_MODULE` 指定已有 Playwright 模块路径。
