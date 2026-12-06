# MyHomepage

一个简洁、现代、可直接本地打开的个人浏览器导航首页。使用原生 HTML、CSS 和 JavaScript，无后端、无第三方运行库、无需安装或构建。

![桌面浅色预览](preview-desktop.png)

## 快速开始

1. 解压整个 `MyHomepage` 文件夹到长期保留的位置。
2. 双击 `index.html`，选择 Chrome、Edge 或其他现代浏览器打开。
3. 使用右上角「个性化」设置外观，点击「添加网站」收录常用页面。

不要只复制 HTML 文件：请保留 `styles.css`、`core.js`、`app.js` 及 `assets` 的相对位置。日常使用不需要 Node.js 或服务器。

## 功能与操作

| 功能 | 操作 |
| --- | --- |
| 搜索 | 搜索框左侧切换 Google / 百度 / Bing，输入关键词按回车；按 `/` 快速聚焦 |
| 默认分类 | AI 工具、学习、编程、娱乐，包含 20 个网站 |
| 添加网站 | 点击当前分类中的「添加网站」，填写名称、网址、可选描述 |
| 编辑网站 | 鼠标移到网站卡片，点击右上角铅笔；触屏下可进入「编辑」模式 |
| 移动到其他分类 | 在网站编辑窗口修改「所属分类」，或拖到分类标签上 |
| 删除网站 | 编辑窗口左下角「删除」，再次确认后删除 |
| 添加分类 | 点击分类栏右侧的文件夹加号 |
| 编辑 / 删除分类 | 当前分类下方右侧「编辑分类」；删除分类同时删除其中的网站，至少保留一个分类 |
| 拖拽排序 | 点击「编辑」，从小点手柄拖动网站或分类，完成后点击「完成」；支持鼠标、触控笔和触屏 |
| 键盘排序 | 编辑模式中聚焦拖动手柄，按 `Alt + 左/右/上/下` 移动一位 |
| 切换分类 | 点击标签；标签聚焦时支持方向键与 Home / End |
| 外观 | 「个性化」中选择浅色、深色或跟随系统，也可用右上角月亮 / 太阳快速切换 |
| 背景 | 纯净、晨雾、暮色，或上传本地 JPG / PNG / WebP 图片 |
| 打开方式 | 「个性化 → 使用习惯」设置是否在新标签页打开搜索及网站 |
| 时间 | 自动显示设备当地时间和中文日期，每秒更新 |

背景图片最大 10 MB，会缩放到不超过 1920 × 1080 的范围并转换为 JPEG 保存，原始本地文件不会改变。支持最多 40 个分类和 1000 个网站。名称和描述均以纯文本显示。

## 保存、导入与导出

所有配置保存到当前浏览器的 `localStorage`，键名为 `myhomepage.config.v1`，不需要账户。

- **备份：**「个性化 → 导出 JSON」。文件包含所有分类、网站、排序、主题、搜索引擎、新标签设置及自定义背景图片。
- **恢复 / 换设备：**在目标浏览器打开首页，选择「导入 JSON」。界面显示将导入的分类和网站数量，确认后替换当前配置。
- 导入仅接受本项目版本 1 的配置，最大 5 MB。非法 JSON、危险网址协议、重复 ID、无效图片等会被拒绝，不会破坏当前数据。
- 存储空间不足时会提示失败，不会误报保存成功；可以先移除自定义背景再试。
- 初始配置无法读取时会暂用默认页面并提示，不会直接覆盖原数据；可通过导入有效备份恢复。
- 正常浏览中的多个同源首页标签可同步更新；如果正在编辑时另一标签修改了配置，会提示刷新，避免直接覆盖。

不同浏览器、不同设备、本地文件与部署网址之间的数据相互独立，不会自动同步。清除浏览器数据或使用隐私模式可能导致配置丢失。`file://` 的存储行为受浏览器实现影响；本项目已在 Chrome 本地文件模式验证，移动或重命名文件后建议通过备份恢复。长期使用请定期导出 JSON。

## GitHub Pages 部署

1. 在 GitHub 新建仓库，例如 `MyHomepage`。
2. 将本文件夹**内部文件**上传到仓库根目录，确保根目录可直接看到 `index.html`，而不是再嵌套一层文件夹。
3. 进入仓库 **Settings → Pages**。
4. 在 **Build and deployment** 中选择 **Deploy from a branch**。
5. 分支选 `main`，目录选 `/(root)`，点击 **Save**。
6. 等待 Pages 部署完成，使用页面显示的网址，通常形如 `https://你的用户名.github.io/MyHomepage/`。

这是纯静态项目，无需填写构建命令、环境变量或 API 密钥。项目资源使用相对路径，可部署到仓库子路径。附带 `.nojekyll`。`tests`、README 和预览图片不影响运行，也可以不上传。

项目仓库：[geniusxiaoer/HomePage](https://github.com/geniusxiaoer/HomePage)。上传源代码与启用 Pages 是两个步骤；请按以上说明启用 Pages，并以仓库设置页显示的部署地址为准。Pages 发布源的官方说明见 [GitHub 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 设置为浏览器首页

先在浏览器打开 `index.html`，复制地址栏完整的 `file:///.../index.html` 地址；部署后也可以使用 HTTPS 地址。

### Chrome

1. 打开设置，进入「启动时」。
2. 选择「打开特定网页或一组网页」，添加 MyHomepage 地址。
3. 如需点击主页按钮打开：进入「外观」，开启「显示主页按钮」，填入同一地址。

启动页与主页按钮是两项不同设置，见 [Chrome 官方说明](https://support.google.com/chrome/answer/95314?hl=zh-Hans)。

### Microsoft Edge

1. 打开设置，找到「开始、主页和新建标签页」（具体文字随版本可能略有变化）。
2. 在浏览器启动时打开的页面中添加 MyHomepage 地址。
3. 开启主页按钮并将其地址设为 MyHomepage。

主页设置见 [Microsoft 官方说明](https://support.microsoft.com/en-us/edge/change-your-browser-home-page)。

浏览器原生「新建标签页」与主页不是同一概念；单独的 HTML 页面无法自动接管新建标签页，也不会自动修改浏览器设置。若浏览器或组织策略不接受本地文件地址，可使用部署后的 HTTPS 地址。

## 联网与隐私

页面结构、编辑、拖拽、时钟、主题、背景与配置保存都不依赖网络。搜索和打开外部网站需要联网。网站 favicon 会通过 DuckDuckGo 图标服务自动请求，发送的内容为网站域名；设置了不发送 Referer。图标无法访问时自动显示名称首字，不影响操作。页面不包含分析统计、账户系统或配置上传。

JSON 备份含你的个人网站和背景，建议自行妥善保存。访问某些搜索服务或默认网站的可用性取决于网络环境。

## 项目结构

```text
MyHomepage/
├── index.html                  页面与对话框
├── styles.css                  主题、布局和响应式样式
├── core.js                     配置校验、网址校验与排序逻辑
├── app.js                      交互、存储、搜索、拖拽和图片处理
├── assets/favicon.svg          本站图标
├── tests/core.test.cjs          无依赖核心逻辑测试
├── preview-desktop.png         桌面实测截图
├── preview-tablet-dark.png     平板深色实测截图
├── TESTING.md                  实际测试结果与验证边界
├── .nojekyll                   GitHub Pages 静态标记
└── README.md
```

## 开发与测试

修改文件后刷新页面即可，无需构建。日常网站内容应通过网页编辑，无需修改源代码。

开发者安装 Node.js 后可在项目目录运行：

```sh
node --check app.js
node --check core.js
node --test tests/core.test.cjs
```

实际 Chrome 浏览器测试记录见 [TESTING.md](TESTING.md)。平板深色预览如下：

![平板深色预览](preview-tablet-dark.png)
