"""PyTorch 线性自编码器：把 8 维数据压到 2 维再重建。需要 torch。"""
import numpy as np
import torch
import torch.nn as nn

torch.manual_seed(0)
rng = np.random.default_rng(0)
N = 700
z_true = rng.normal(size=(N, 2))
directions = rng.normal(size=(2, 8))
X = z_true @ directions + rng.normal(scale=0.08, size=(N, 8))
X = X.astype(np.float32)
Xc = X - X.mean(axis=0, keepdims=True)
data = torch.tensor(Xc)

# 线性瓶颈自编码器：8 → 2 → 8，无偏置；训练目标是重构原始数据中心化后的结果
model = nn.Sequential(nn.Linear(8, 2, bias=False), nn.Linear(2, 8, bias=False))
opt = torch.optim.Adam(model.parameters(), lr=0.05)
loss_fn = nn.MSELoss()
for _ in range(700):
    opt.zero_grad()
    X_hat = model(data)
    loss = loss_fn(X_hat, data)
    loss.backward()
    opt.step()
with torch.no_grad():
    latent = model[0](data)
    recon = model(data)
    ae_mse = ((recon - data) ** 2).mean().item()

# 对照：PCA 保留前两个主成分的理论逐元素重构误差
evals = np.linalg.eigvalsh(Xc.T @ Xc / N)[::-1]
pca_mse = evals[2:].sum() / 8
print("自编码器 8→2→8 重构 MSE（逐元素）= ", round(ae_mse, 6))
print("保留 2 个主成分的 PCA 逐元素重构误差 =", round(float(pca_mse), 6))
print("瓶颈表示 shape =", tuple(latent.shape), "| 总方差 =", round(float(Xc.var(axis=0).sum()), 3))
print("线性自编码器的 2 维瓶颈会学到数据的主要线性子空间；非线性激活则能学非线性流形。")
