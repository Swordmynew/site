# ML 研习手册 · 机器学习与深度学习

这是一份可以离线使用的中文机器学习教程。你可以从 Python 数组学起，也可以直接跳到感兴趣的章节，先用交互图解试一个猜想，再用代码验证。

**25 章 · 173 节讲义 · 21 个 Python 实验 · 3 个实战项目**

**[下载本分支离线版](https://github.com/Swordmynew/site/raw/refs/heads/feature/particle-study-pages/downloads/ML-Study-Handbook.zip)** · [在线学习](https://swordmynew.github.io/site/) · [查看实验源码](assets/labs/) · [本地运行](#本地运行)

![ML 研习手册首页，银白色粒子群在机器学习标题上方流动](previews/atlas-home.jpg)

向下滚动，镜头从粒子群中拉远，露出月面上的宇航员和当前章节。第一次打开时可以从「Python 与 NumPy」开始。下次回来，点「继续学习」就能回到上次打开的章节。

> 想体验截图中的粒子版，请下载上方离线包，解压后打开 `site/index.html`。在线链接指向 GitHub Pages 当前部署的版本。

## 从哪里开始

| 你想做什么 | 建议从这里开始 |
| --- | --- |
| 第一次接触机器学习 | 打开「学习路线」，选周末 2 天、30 天或 8 周计划。从第 01 章认识数组，再读第 02 章的梯度和概率。 |
| 已经会写 Python | 在「全部教程」按阶段筛选，或按 `Ctrl + K`（Mac 为 `⌘ + K`）搜索概念、公式或代码。 |
| 想把公式写成代码 | 打开「代码实验」，查看目标、步骤和示例输出，下载对应的 `.py` 文件在本地运行。 |
| 想检验自己学会了多少 | 在「练习场」按章答题，或从 269 道题中随机抽题。用「概念卡片」复习易忘的内容（共 395 张），用「速查手册」查公式和符号。 |

## 试一课：模型能看到下一个词吗？

在「全部教程」打开 **第 19 章 · 序列建模与 Transformer**。章首的粒子弧线连接了序列中的不同位置。读到「注意力权重与因果掩码」时，用下面的例子试一试。

<table>
  <tr>
    <td width="58%"><img src="previews/atlas-transformer.jpg" alt="第 19 章章首，粒子弧线连接不同词元"></td>
    <td width="42%"><img src="previews/attention-mask.png" alt="注意力热图，开启因果掩码后，右上三角的未来位置被屏蔽"></td>
  </tr>
</table>

1. **先预测。** 让模型从左到右生成「小猫追毛线球，它很开心」。处理「它」时，模型能看到后面的「开心」吗？
2. **再操作。** 在热图中找到「它」这一行。开启因果掩码时，「很」和「开心」两列显示 `×`。关闭掩码，观察权重如何重新分配。再调低温度，看看权重是否更集中。
3. **用代码验证。** 运行[实验 14：用 NumPy 实现自注意力](assets/labs/14_self_attention_lab.py)。脚本用 4 个位置做演示。开启掩码后，权重矩阵主对角线右上方的值应为 0，每一行的权重之和仍为 1。

还有两处可以直接动手的图解：在第 02 章调节学习率，观察梯度下降的步长和方向；在第 09 章对比 1 次、3 次和 12 次多项式的拟合曲线，看看训练误差最小的模型能否在验证集上胜出。

## 学习路线

| 阶段 | 章节 | 学习内容 |
| --- | --- | --- |
| 准备篇 | 01–02 | Python、NumPy、矩阵、梯度与概率 |
| 基础篇 | 03–09 | 监督学习、线性回归、统计决策、最近邻、交叉验证、逻辑回归、偏差与方差 |
| 经典模型篇 | 10–14 | K 均值、主成分分析、决策树、集成学习、支持向量机与核方法 |
| 深度学习篇 | 15–20 | 神经网络、PyTorch、优化与正则化、CNN、Transformer、生成模型 |
| 强化学习篇 | 21–23 | 马尔可夫决策过程、贝尔曼方程、值迭代与时序差分学习 |
| 工程与责任篇 | 24–25 | 评估、部署、MLOps、AI 伦理与治理 |

学完一个阶段，可以去「项目实战」挑一个任务。每个项目都提供数据建议、实施步骤、交付清单和评分标准。

| 项目 | 预计用时 | 要解决的问题 |
| --- | --- | --- |
| 客户流失预测 | 6–8 小时 | 如何用表格数据识别可能流失的客户，并解释预测结果？ |
| 手写数字图像分类器 | 8–12 小时 | 把多层感知机换成卷积网络后，哪些数字仍容易混淆？ |
| 从文本分类到小型 Transformer | 10–14 小时 | 与简单的文本分类基线相比，引入注意力机制后，模型在哪些样本上表现更好？ |

## 本地运行

### 阅读网站

下载并解压[离线包](https://github.com/Swordmynew/site/raw/refs/heads/feature/particle-study-pages/downloads/ML-Study-Handbook.zip)后，直接用浏览器打开 `site/index.html`。课程、公式、图解和练习都可以离线使用。首页的实时粒子场景使用 WebGL 2，右下角可以暂停或回放。

如果要修改本分支的代码，在终端执行：

```sh
git clone --branch feature/particle-study-pages --single-branch https://github.com/Swordmynew/site.git
cd site
python -m http.server 8080 --bind 127.0.0.1
```

浏览器打开 [本地首页](http://127.0.0.1:8080/)。网站是静态文件，无需安装前端依赖或运行构建命令。修改源码后刷新页面即可。

### 运行 Python 实验

在包含 `index.html` 的目录下执行以下命令。阅读网站和操作图解只需浏览器，运行实验脚本需要 Python 3。

```sh
python -m pip install numpy
python assets/labs/14_self_attention_lab.py
```

21 个实验中，17 个只需 NumPy，另外 4 个还需要 PyTorch。以[两层神经网络实验](assets/labs/11_pytorch_mlp_lab.py)为例：

```sh
python -m pip install torch
python assets/labs/11_pytorch_mlp_lab.py
```

## 学习记录

「学习档案」里有 25 道光柱，每章对应一道。你标记学完、记住卡片或提交练习后，光柱会按该章的进度点亮。每章进度由学完标记（35%）、卡片记忆比例（35%）和练习正确率（30%）组成。实验完成情况单独统计。

学习记录保存在当前浏览器的 `localStorage` 中。在线站点、本地服务器和直接打开的文件各自保存进度。清理浏览器数据前，可在「学习档案」导出 JSON 留存。当前版本只支持导出，换设备后需要重新记录进度。

## 修改网站

| 想改的内容 | 对应文件 |
| --- | --- |
| 页面入口、全站导航 | [index.html](index.html) |
| 路由、搜索、交互图解、练习和学习记录 | [app.js](app.js) |
| 基础样式、深色版式和移动端布局 | [styles.css](styles.css) · [atlas.css](atlas.css) |
| 首页的三维场景、镜头和指针拖尾 | [orbit/](orbit/) |
| 章首粒子与教程、实验、练习工具的动效 | [chapter-art.js](chapter-art.js) |
| 课程、题库、卡片、项目和计划 | [assets/data.js](assets/data.js) |
| Python 实验、配套课件、本地公式与代码渲染库 | [labs](assets/labs/) · [slides](assets/slides/) · [vendor](assets/vendor/) |

章节按课程顺序编号，链接使用内容 ID。例如，第 01 章的本地地址是 `index.html#/topic/t18`，第 19 章是 `index.html#/topic/t22`。修改导航或增加粒子场景时，请对照 `assets/data.js` 中的 `id`。

## 许可

项目代码与原创内容采用 [MIT 许可证](LICENSE)。[配套课件](assets/slides/)的版权归原作者或课程方所有，转载或再分发前请确认授权。第三方库遵循各自的许可证。
