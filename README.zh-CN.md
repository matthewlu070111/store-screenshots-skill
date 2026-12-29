# Store Screenshots

**从真实 App 截图，制作精致的跨平台商店宣传图。**  
用批量 CLI 完成标准上架图，也可以在 Editorial Studio 中自由设计整套宣传视觉。两种工具均在本地运行，无需账号、云端上传或 npm 运行时依赖。

[English](README.md) · [简体中文](README.zh-CN.md)

[![CI](https://github.com/matthewlu070111/store-screenshots-skill/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/matthewlu070111/store-screenshots-skill/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f766e.svg)](LICENSE)
[![CLI Node](https://img.shields.io/badge/CLI%20Node-%3E%3D18.17-339933.svg)](package.json)
[![运行时依赖](https://img.shields.io/badge/runtime%20deps-0-0f766e.svg)](package.json)

<img src="docs/images/social-preview.png" alt="Store Screenshots：跨两张商店图延伸的宣传构图" width="960">

<sub>所有展示图均由仓库内的原创合成演示素材渲染，不包含真实用户或竞品截图。</sub>

## 选择工作方式

| | Editorial Studio 自由排版 | Store Screenshots CLI |
| --- | --- | --- |
| 适合 | 精心设计首图、跨页连续构图、展示细节 | 多平台、多语言、快速批量发版 |
| 使用方式 | 本地浏览器可编辑画布 | JSON 配置 + 命令行 |
| 排版 | 自由图层、正视/斜透视、模拟机身、连续分图 | 4 种布局、8 套主题、品牌素材、多语言 |
| 输出 | 可编辑 JSON、PNG/JPEG/WebP、分图 ZIP | 不透明 RGB PNG、SHA-256 清单、预览页 |
| 环境 | 现代桌面浏览器 | Node 18.17+ 与 Chromium 系浏览器 |

[Studio 使用指南](skills/editorial-promo-design/SKILL.md) · [CLI Skill 指南](SKILL.md) · [配置字段参考](references/config-reference.md)

## 快速开始

先下载仓库：

```bash
git clone https://github.com/matthewlu070111/store-screenshots-skill.git
cd store-screenshots-skill
```

### 1 · Editorial Studio：自由设计宣传图

用现代桌面浏览器**从本地打开** [`skills/editorial-promo-design/assets/editor.html`](skills/editorial-promo-design/assets/editor.html)。Studio 不需要 Node、安装依赖或启动服务器。

1. 选择目标尺寸，或设置自定义宽高。
2. 导入真实截图和文案。
3. 拖动、缩放、旋转、调整图层顺序、斜透视和投影宽度。点击 **Front view** 一键切换正视。
4. 选择通用设备框或模拟机身，调整颜色、圆角、侧面厚度、可选相机开孔、折痕。Duo 内外屏使用独立的显示比例，与商店图尺寸分开。
5. 需要两张或多张连续宣传图时，设置 **Continuous panels** 为 2–8，在同一长画布上跨页排版；按分界线从同一渲染画布无缩放切图。
6. 保存可编辑 JSON。导出单图或分图 ZIP；完整长画布仅用于预览，不是单张商店上传图。

设备框是可编辑的程序化示意造型，不是官方精确模型。相机开孔和折痕默认关闭；使用对应设备真实截图，避免遮挡重要 UI。

<img src="docs/images/editorial-panorama.webp" alt="编辑式连续双图：文字接续、前景设备跨越分界线" width="700">

| 斜透视与正视 | 模拟设备框库 |
| --- | --- |
| <img src="docs/images/editorial-oblique.webp" alt="放大的斜透视金属机身与杂志式排版" width="240"> | <img src="docs/images/editorial-device-frames.webp" alt="六种正视设备示意框，包含修正后的 Duo 内外屏" width="550"> |

深入阅读：[设计手册](skills/editorial-promo-design/references/editorial-playbook.md) · [输出规格](skills/editorial-promo-design/references/output-profiles.md)。

### 2 · CLI：批量生成与校验

环境要求：**Node 18.17+**，已安装 Chrome、Chromium、Edge、Brave 或 Arc。项目无需安装 npm 依赖。

```bash
npm run doctor
npm run demo
npm run verify -- examples/demo/out
```

打开 `examples/demo/out/preview.html` 查看 12 张 CLI 演示图。复制 [`examples/template.config.json`](examples/template.config.json)，换成自己的截图路径与文案。

```json
{
  "$schema": "./schema/config.schema.json",
  "app": { "default": "Pomo", "zh-CN": "番茄专注" },
  "outDir": "./store-shots",
  "locales": ["zh-CN", "en-US"],
  "theme": "paper",
  "sets": [
    {
      "name": "iphone-6.3",
      "device": "iphone-6.3",
      "shots": [
        {
          "image": "./captures/home.png",
          "title": {
            "zh-CN": "把时间留给{重要的事}",
            "en-US": "Make time for what {matters}"
          }
        }
      ]
    }
  ]
}
```

```bash
node scripts/generate.mjs ./my-app.config.json --dry-run
node scripts/generate.mjs ./my-app.config.json
node scripts/generate.mjs --verify ./store-shots
```

也可以在本地仓库执行 `npm link`，之后直接使用 `store-screenshots ./my-app.config.json`。

**CLI 特性**

- 20 个尺寸预设及自定义尺寸；4 种布局（`hero`、`split`、`minimal`、`detail`）；8 套可自定义主题。
- 品牌 Logo、文案、背景、设备框、多语言对象、`default` 回退以及对应语言 RTL。
- 精确尺寸、不透明 RGB PNG、SHA-256 清单校验，文件大小和截图朝向警告。
- 用 `--only` 或 `--locale` 增量生成；dry-run 不写入文件。

| iPad · mint | Google Play · sunset | 中文 · paper |
| --- | --- | --- |
| <img src="docs/images/ipad-13.webp" alt="iPad 13 英寸 CLI 示例" width="240"> | <img src="docs/images/play-phone-01.webp" alt="Google Play 手机 CLI 示例" width="240"> | <img src="docs/images/iphone-zh-01.webp" alt="中文 iPhone CLI 示例" width="240"> |

**配置与命令行**

字符串由所有语言共用；语言对象依次回退到 `default`、第一个值。`{文字}` 为强调色，`\n` 强制换行。输入相对路径以配置文件所在目录为基准。优先级：shot → set → 顶层。

| 命令 / 选项 | 用途 |
| --- | --- |
| `npm run doctor` / `--doctor` | 检查 Node、浏览器、预设，测试 320×480 渲染 |
| `npm run presets` / `--list-presets` | 列出全部内置尺寸 |
| `--dry-run` | 校验并打印计划，不写文件 |
| `--out <dir>` | 覆盖输出目录 |
| `--only <text>` / `--locale <tag>` | 过滤生成范围 |
| `--keep-html` / `--quiet` | 保存调试 HTML / 隐藏警告 |
| `--verify <dir>` | 复检已生成输出 |
| `--help` / `--version` | 查看帮助与版本 |

环境变量 `CHROME_PATH` 可指定浏览器执行文件；`DEBUG=1` 打印报错堆栈；`CHROME_NO_SANDBOX=1` 仅用于确有需要的隔离可信环境。

完整字段、主题和示例：[配置文档](references/config-reference.md) · [JSON Schema](schema/config.schema.json) · [示例](examples/README.md)。

## 支持平台与输出

| CLI 预设示例 | 宣传图竖屏尺寸 |
| --- | --- |
| iPhone 6.3 / 6.9 | 1206×2622 / 1320×2868 |
| Duo 外屏 / 内屏 | 1398×2034 / 2007×2853 |
| iPad 11 / 13 | 1668×2420 / 2064×2752 |
| Google Play 手机 / 平板 | 1080×1920 / 1600×2560 |
| AppGallery 手机 / 平板 | 1080×1920 / 1600×2560 |

用 `npm run presets` 查看完整预设清单。`"orientation": "landscape"` 会交换基于预设的宽高；自定义 `size` 按原值使用。Studio 还支持桌面端、网站和社交媒体自定义尺寸（总画布单边最多 8192 px、4000 万像素）。

**上架注意：** 预设只是工作尺寸，不保证当前商店接受。提交前查阅 [平台规格](references/platform-specs.md) 和实时商店后台。App Preview 是视频，`iphone-duo-preview` 仅输出静态海报。Studio 使用浏览器编码器，图像视觉上不透明，但 PNG alpha 元数据及支持格式依浏览器而异，需按商店要求验证或转换。CLI 校验工具只核对由 CLI 清单管理的输出，不直接校验任意 Studio 导出内容。

```text
store-shots/
├── en-US/…png
├── zh-CN/…png
├── manifest.json
└── preview.html

editorial-project.json      # Studio 可编辑主工程
campaign-2-panels.zip       # 按顺序导出的独立分图
```

## 作为 Agent Skill 使用

仓库包含两个独立的 Agent 工作流。按所用 Agent 的技能安装方式添加：

| Skill | 适用场景 |
| --- | --- |
| [Store Screenshots](SKILL.md) | 标准批量生成、尺寸预设、验证 |
| [Editorial Promo Design](skills/editorial-promo-design/SKILL.md) | 自由创意排版、可编辑机身、跨页连续构图 |

例如，在仓库的上一级目录中，若使用支持 `~/.config/opencode/skills/` 的 Agent：

```bash
mkdir -p ~/.config/opencode/skills
cp -R store-screenshots-skill ~/.config/opencode/skills/store-screenshots
cp -R store-screenshots-skill/skills/editorial-promo-design ~/.config/opencode/skills/editorial-promo-design
```

本地 npm 包文件清单包含 Studio HTML 和两种 Skill；CI 仅本地打包验证，不会发布包。

## 开发与 CI

```bash
npm run check
npm run test:unit
npm run test:integration
npm run demo
npm run verify -- examples/demo/out
npm pack --dry-run
```

| 阶段 | 覆盖范围 |
| --- | --- |
| 仓库检查与单元测试 | Linux Node 18.20 / 20 / 22 / 24；macOS 与 Windows Node 22 |
| 浏览器与渲染产物 | 实际 Chromium CLI 渲染、Studio 交互、工程恢复、图像格式、连续分图像素、设备框、Duo 比例及正视 |
| 打包 | 验证本地 dry-run 包清单存在两款 Skill、CLI、Studio；排除生成文件和凭据 |
| CI 门禁 | 任何必需任务失败均使门禁失败，并保存演示 `demo-screenshots` Artifact，包含 CLI 与 Studio 样图 |

[最新 main CI](https://github.com/matthewlu070111/store-screenshots-skill/actions/workflows/ci.yml) · [CI 与产物](docs/ci.md) · [贡献指南](CONTRIBUTING.md) · [系统架构](docs/architecture.md)

本地缺少 Chromium 时，浏览器测试可跳过；CI 要求真实浏览器成功执行并验证产物。全程只使用 Node 内置测试工具，无开发依赖。渲染仅在本地进行，原始截图不会被修改。

编程 API 从 [`src/index.mjs`](src/index.mjs) 导出 `generate`、`buildPlan`、`verify`、`buildPreview`、`findBrowser`、`renderPng`、`imageInfo`、配置工具、`PRESETS`、`THEMES` 和 `VERSION`。

## 使用边界

使用真实截图、准确文案和获授权的素材，不伪造背书、评分、下载量、奖项或系统 UI。本工具不生成产品截图，也不向商店上传素材。设备框为原创近似造型，不含厂商官方渲染图。

CLI 工作流参考了 [NimoteShot](https://github.com/mobiledevloperlab/nimoteshot)（AGPL-3.0-or-later），本项目独立实现，未复制 AGPL 代码。

[MIT 许可证](LICENSE) · [行为准则](CODE_OF_CONDUCT.md) · [安全问题](SECURITY.md)  
© 2026 Matthew Lu 及贡献者。
