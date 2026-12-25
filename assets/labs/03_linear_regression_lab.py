"""从零实现线性回归：正规方程与批量梯度下降。"""
import numpy as np

rng = np.random.default_rng(42)
N, D = 160, 2
X = rng.normal(size=(N, D))
y = 3.0 + 2.0 * X[:, 0] - 1.0 * X[:, 1] + rng.normal(scale=0.25, size=N)
X_aug = np.c_[np.ones(N), X]  # 第一列全 1，用于截距

# 1. 正规方程 (X_aug^T X_aug) w = X_aug^T y
w_closed = np.linalg.solve(X_aug.T @ X_aug, X_aug.T @ y)

# 2. 批量梯度下降
w_gd = np.zeros(D + 1)
lr = 0.08
losses = []
for step in range(800):
    residual = X_aug @ w_gd - y
    loss = np.mean(residual**2)
    losses.append(loss)
    grad = (2.0 / N) * (X_aug.T @ residual)
    w_gd -= lr * grad
print("闭式解 [b,w1,w2] =", np.round(w_closed, 4))
print("梯度下降解       =", np.round(w_gd, 4))
print("闭式解 MSE =", round(float(np.mean((X_aug @ w_closed - y) ** 2)), 5))
print("GD 最终 MSE =", round(float(np.mean((X_aug @ w_gd - y) ** 2)), 5))
print("GD 初始/最终损失 =", round(losses[0], 3), "→", round(losses[-1], 5))
