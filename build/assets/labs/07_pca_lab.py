"""PCA：用协方差矩阵的特征分解压缩二维数据。"""
import numpy as np

rng = np.random.default_rng(21)
z = rng.normal(size=500)
X = np.c_[z + rng.normal(scale=0.25, size=500), 0.7 * z + rng.normal(scale=0.45, size=500)]
mu = X.mean(axis=0)
Xc = X - mu
S = Xc.T @ Xc / len(X)
eigvals, eigvecs = np.linalg.eigh(S)      # 升序返回
order = eigvals.argsort()[::-1]
eigvals, eigvecs = eigvals[order], eigvecs[:, order]
u1 = eigvecs[:, 0]
score = Xc @ u1
proj = np.outer(score, u1)
X_rec = mu + proj
mse = np.mean(np.sum((X - X_rec) ** 2, axis=1))  # 每个样本的平方重构误差再对 N 平均
mse_theory = eigvals[1]  # 丢掉方向的方差 λ2
print("特征值 =", np.round(eigvals, 4))
print("第一主成分方向 u1 =", np.round(u1, 4))
print("第一主成分解释比例 =", round(float(eigvals[0] / eigvals.sum()), 4))
print("平均每点平方重构误差 =", round(float(mse), 5), "| 理论 = λ2 =", round(float(mse_theory), 5))
print("得分的均值（应接近 0）=", round(float(score.mean()), 6))
