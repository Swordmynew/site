# ML 研习手册 · 从零到实战

**一份写给零基础学习者的系统机器学习与深度学习教程网站。**

从第一行 Python 代码开始，沿着直观比喻、准确概念、详细讲解、公式例题、分点总结的路径，一步步走到经典模型、PyTorch、Transformer、生成模型、强化学习与 MLOps。网站完全静态、无需登录、不依赖外部 CDN，纯浏览器即可阅读和互动。若要访问外部域名，可以访问 [naiwa.hampion.it.com](https://naiwa.hampion.it.com)。

[![在线学习](https://img.shields.io/badge/GitHub%20Pages-开始学习-9d3c2e?style=flat-square)](https://swordmynew.github.io/site/)
[![25 章](https://img.shields.io/badge/内容-25%20章-9d3c2e?style=flat-square)](#-学习路线)
[![173 节](https://img.shields.io/badge/精讲-173%20节-5f4f7a?style=flat-square)](#-讲解方式)
[![21 个实验](https://img.shields.io/badge/实验-21%20个-2d6a59?style=flat-square)](#-代码实验室)
[![License MIT](https://img.shields.io/badge/License-MIT-7d682b?style=flat-square)](LICENSE)

<p align="center">
  <a href="https://swordmynew.github.io/site/"><strong>🌐 打开在线学习网站</strong></a>
  &nbsp;·&nbsp;
  <a href="https://naiwa.hampion.it.com"><strong>🏠 外部域名</strong></a>
  &nbsp;·&nbsp;
  <a href="downloads/ML-Study-Handbook.zip"><strong>⬇️ 下载离线压缩包</strong></a>
</p>

![ML 研习手册学习首页](previews/home.png)

> **设计语言 · 学刊版**：把界面从常见的科技落地页改成一本可以翻阅的机器学习手帖。侧栏像纸面目录，首页像创刊号封面，课程卡像索引条目，蓝图、例题和总结都落在纸页上；动效只负责引导视线，不抢内容。完整主题位于 [`editorial.css`](editorial.css)。

## ✨ 这个项目有什么

这不是一份按考点压缩的复习笔记，而是一条可以真的从头走完的学习路线：

| 维度 | 内容 |
| --- | --- |
| **课程体系** | 6 个阶段、25 章、173 节精讲、约 23 小时核心阅读 |
| **教科书体讲解** | 每节都有「先打个比方 → 准确理解 → 展开讲解 → 公式与推导 → 例题步骤 → 简单总结 → 应用与提醒」 |
| **生动开场** | 173 段原创比喻，约 1.5 万字，把抽象概念放回生活场景 |
| **代码实验** | 21 个可直接运行的 Python 实验，全部捕获真实输出，可复制、下载或重新运行 |
| **项目实战** | 3 个完整项目：客户流失预测、手写数字 CNN、文本分类与小型 Transformer |
| **交互图解** | 3 个原生 JS/SVG 图解：梯度下降、偏差—方差、注意力与因果掩码 |
| **练习与工具** | 269 道带解析练习、395 张概念卡片、245 条公式与速查、16 个符号解释、3 套学习计划、8 个新手 FAQ |
| **学刊版视觉** | 暖纸底色、衬线标题、朱砂红与赭石强调、细线分栏与书刊式目录；保留克制动效与完整离线体验 |
| **贴心阅读体验** | 阅读进度条、回到顶部、章节编号、移动端折叠目录、上下章导航、全文搜索 |
| **技术特点** | 零构建纯静态；使用 `localStorage` 保存学习进度；无需后端、账号或外部 CDN |

## 🗺️ 学习路线

| 阶段 | 章节 | 学完获得什么 |
| --- | --- | --- |
| **00 准备篇** | 01 Python 与 NumPy 入门；02 机器学习数学直觉 | 数组、形状、广播、矩阵乘法；梯度、概率、期望方差、特征值 |
| **01 基础篇** | 03 监督学习基础；04 线性回归；05 统计决策理论；06 最近邻方法；07 K 折交叉验证；08 逻辑回归；09 偏差与方差 | 模型、损失、泛化、交叉验证、过拟合与欠拟合的共同语言 |
| **02 经典模型篇** | 10 K 均值聚类；11 主成分分析 PCA；12 决策树；13 集成学习；14 支持向量机与核方法 | 无监督学习、降维、树与集成、最大间隔与核技巧 |
| **03 深度学习篇** | 15 神经网络：前馈与反向传播；16 PyTorch 深度学习实战；17 深度网络优化与正则化；18 卷积神经网络 CNN；19 序列建模与 Transformer；20 生成模型入门 | 反向传播、完整训练循环、CNN、Attention、VAE/GAN/扩散模型 |
| **04 强化学习篇** | 21 强化学习与 MDP；22 贝尔曼方程与值迭代；23 时序差分学习 | 回报、值函数、Bellman 备份、值迭代、Sarsa、Q-learning |
| **05 工程与责任篇** | 24 评估、部署与 MLOps；25 AI 伦理与治理 | 指标、数据泄漏、实验复现、部署监控、公平与负责任 AI |

<details>
<summary>查看完整学习路线与计划截图</summary>

![学习路线](previews/roadmap.png)

网站内置三套节奏：**周末先导 2 天**、**30 天核心入门**、**8 周系统学习**；还有 8 个零基础常见问题。

</details>

## 📖 讲解方式

每个知识点都不是一上来就堆定义。以「变量、容器与代码块」为例：

> **先打个比方**：把变量想成贴着名字的收纳盒，列表是带编号的储物柜，字典则是按名字查东西的索引柜。循环像流水线，条件像岔路口，而缩进就是告诉 Python：这一步到这里为止。

接下来才是「准确理解」、详细讲解、分点总结、应用场景与初学提醒。公式单独成区，例题直接展开，总结与提醒用真正的列表呈现。章节采用 `1.1 / 1.2` 的教材编号。

![教科书体讲解](previews/textbook.png)

<details>
<summary>查看手机端阅读效果</summary>

<p align="center"><img src="previews/textbook-mobile.png" alt="手机端教科书体讲解" width="390"></p>

</details>

## 🧪 交互图解

三个完全离线运行的可操作图解，帮助把抽象数字和几何直觉连起来：

<table>
<tr>
<td width="50%"><img src="previews/visual-bias-variance.png" alt="偏差方差交互实验室"></td>
<td width="50%"><img src="previews/visual-attention.png" alt="注意力交互热图"></td>
</tr>
</table>

- **梯度下降实验台**：拖动学习率，单步或连续更新，看参数接近谷底或跳出视野发散。
- **偏差—方差实验室**：拖动多项式次数 0–12，观察训练误差、验证误差与拟合曲线的变化。
- **注意力热图**：切换因果掩码、调整温度，看每行权重如何重新分配。

## 🔬 代码实验室

源码位于 [`assets/labs/`](assets/labs)，页面上可以直接复制、下载和查看**实际运行输出**。

| # | 实验 | 章节 | 环境 |
| --- | --- | --- | --- |
| 01 | NumPy 数据小实验 | Python 与 NumPy | NumPy |
| 02 | 有限差分梯度与下降 | 机器学习数学直觉 | NumPy |
| 03 | 线性回归闭式解 vs GD | 线性回归 | NumPy |
| 04 | 手写 kNN + 5 折 CV | 最近邻方法 | NumPy |
| 05 | 用 5 折交叉验证选多项式次数 | K 折交叉验证 | NumPy |
| 06 | 逻辑回归从零实现 | 逻辑回归 | NumPy |
| 07 | K-means 交替优化 | K 均值聚类 | NumPy |
| 08 | PCA 特征分解 | 主成分分析 | NumPy |
| 09 | Gini 与最佳阈值搜索 | 决策树 | NumPy |
| 10 | 手写 AdaBoost | 集成学习 | NumPy |
| 11 | 从合页损失实现线性 SVM | 支持向量机 | NumPy |
| 12 | 从零实现两层网络反向传播 | 神经网络 | NumPy |
| 13 | PyTorch 两层 MLP | PyTorch 深度学习实战 | PyTorch |
| 14 | 优化器与正则化对照 | 优化与正则化 | PyTorch |
| 15 | 卷积输出尺寸与参数量 | CNN | PyTorch |
| 16 | NumPy 自注意力与因果掩码 | Transformer | NumPy |
| 17 | PyTorch 线性自编码器与 PCA | 生成模型 | PyTorch |
| 18 | 价值迭代网格世界 | Bellman 方程 | NumPy |
| 19 | 表格 Q-learning | 时序差分学习 | NumPy |
| 20 | 混淆矩阵与阈值指标 | 评估与 MLOps | NumPy |
| 21 | 小型公平性审计 | AI 伦理与治理 | NumPy |

**验证环境**：Python 3.12 + NumPy；4 个 PyTorch 实验使用 CPU 版 2.16 验证。21/21 个实验均已实际运行并保存真实输出。

```powershell
pip install numpy torch
python assets/labs/01_numpy_data_lab.py
python assets/labs/11_pytorch_mlp_lab.py
```

## 🚀 项目实战

1. **客户流失预测**（入门，6–8 小时）：问题与指标 → 数据检查 → 基线 → 模型 → 测试 → 报告与模型卡。
2. **手写数字图像分类器**（进阶，8–12 小时）：MLP 基线 → CNN → 诊断调参 → 错误分析 → 保存与加载推理。
3. **从文本分类到小型 Transformer**（进阶，10–14 小时）：文本基线 → 神经模型 / 字符级 Transformer → 评估 → 责任与局限。

每个项目都有背景、数据建议、分步任务、交付清单、五维自评量规与延伸挑战。

## 🚀 快速开始

### 直接在线学习

访问 **[swordmynew.github.io/site](https://swordmynew.github.io/site/)**，也可以通过外部域名 **[naiwa.hampion.it.com](https://naiwa.hampion.it.com)** 进入。推荐桌面端获得最佳交互体验，手机端同样完整适配。

### 离线使用

1. 下载 [`downloads/ML-Study-Handbook.zip`](downloads/ML-Study-Handbook.zip) 并解压。
2. 直接打开 `site/index.html`；或在项目目录启动本地静态服务器：

```powershell
python -m http.server 8080
# 打开 http://localhost:8080/
```

也可以克隆这个仓库，网站入口就是根目录的 [`index.html`](index.html)：

```powershell
git clone https://github.com/Swordmynew/site.git
cd site
python -m http.server 8080
```

> 学习进度只保存在当前浏览器的 `localStorage`，不会上传到服务器，也不会跨设备自动同步。可在「学习档案」导出 JSON 备份。

## 📁 目录结构

```text
.
├── index.html                 单页应用外壳
├── styles.css                 全部界面与响应式、打印样式
├── editorial.css              学刊版主题：暖纸、衬线、朱砂与赭石、细线排版
├── app.js                     路由、搜索、学习记录、交互图解与学习档案逻辑
├── favicon.svg                站点图标
├── .nojekyll                  GitHub Pages 静态文件直出
├── assets/
│   ├── data.js                25 章内容、题库、概念卡、实验、项目、学习计划
│   ├── labs/                  21 个可直接运行的 Python 实验
│   ├── slides/                21 份原始学习资料 PDF
│   └── vendor/                本地 KaTeX 与 highlight.js
├── previews/                  README 预览图
├── downloads/                 离线网站压缩包
├── LICENSE                    MIT License
└── README.md
```

没有构建步骤：修改 HTML / CSS / JS 后刷新即可。网站没有运行时依赖，不会请求外部 CDN。

## ✅ 内容质量

- **章节覆盖**：25/25 章成功渲染，173/173 节都有生动开场与教科书体分块。
- **公式**：245/245 条 LaTeX 全部由本地 KaTeX 成功渲染。
- **练习**：269 道练习均有有效答案与解析，固定随机种子打乱选项。
- **代码**：21/21 个实验真实执行成功并捕获输出；全部实验在页面内可复制、下载。
- **交互**：梯度下降、偏差—方差、注意力热图均通过点击、滑块和状态切换验证。
- **浏览器回归**：194 项端到端检查全部通过，覆盖桌面与 14 个移动端路由，0 JavaScript 错误、0 失败资源请求、无横向溢出；包含学刊主题加载、配色与低饱和章节强调色断言。
- **离线**：核心阅读、代码、公式、图片、交互不依赖网络。

<details>
<summary>查看完整测试范围</summary>

25 章逐章渲染与结构检查；173 节生动开场、分点总结与正文完整性；所有公式与习题；21 个实验目录与下载；代码复制；实验完成记录；3 个项目；概念卡片翻转与记忆；完整练习流程；速查手册与符号词典；搜索建议与结果；阅读进度、上下章导航；学习档案；学刊版主题样式表加载、配色变量、衬线标题、卷首栏与章节低饱和色板；移动端首页、路线、课程、实验、项目、章节、卡片、练习、速查与档案页面。

</details>

## 🎯 适合谁

- 完全零基础，想系统入门机器学习但不知道从哪里开始的人。
- 学过一点公式和概念，却「看懂了但写不出代码」的人。
- 想补齐经典机器学习、PyTorch、Transformer、生成模型与 MLOps 全景的人。
- 想要一份可离线、可修改、无广告、无追踪的静态学习站点的人。

## 🙏 说明

- **原始资料**：21 份 PDF（377 页）版权归原作者/原课程所有，此处仅用于学习对照；公开发布前请确认你有相应的分享权限。
- **原创拓展**：01–02、14、16–17、19–20、24 等章节以及公式整理、代码实验、项目、交互图解、生动比喻与总结，是为本学习站补充的原创内容。
- **关于「掌握」**：阅读只能建立框架，真正的掌握来自独立复现、做项目和向别人解释。网站提供完整路径和方法，但练习仍需你自己完成。

## 📄 许可

代码与原创内容采用仓库中的 [MIT License](LICENSE)。转载或整理原始课程资料前，请先确认原权利人的许可。

---

<p align="center"><strong>ML 研习手册 · 从零到实战</strong><br>先打个比方，再把原理真正弄懂。</p>
