"""NumPy 数据小实验：形状、广播、标准化、批量预测。直接运行即可。"""
import numpy as np

# 1. 生成 200 条房屋数据：[面积(m²), 到市中心距离(km), 房龄(年)]
rng = np.random.default_rng(7)
X = rng.normal(loc=[3, 120, 20], scale=[1, 25, 5], size=(200, 3))
print("X.shape =", X.shape)

# 2. 按列标准化：均值/标准差形状为 (3,)，广播到 (200, 3)
mu = X.mean(axis=0)
sd = X.std(axis=0)
Xs = (X - mu) / sd
print("原均值 =", np.round(mu, 2))
print("标准化后每列均值 =", np.round(Xs.mean(axis=0), 6))
print("标准化后每列标准差 =", np.round(Xs.std(axis=0), 6))

# 3. 一个线性模型：y_hat = Xs @ w + b；标签由同一线性规律加噪声生成
w_true = np.array([2.5, -0.4, -1.2])
b_true = 1.8
y = 1.8 + Xs @ w_true + rng.normal(scale=0.05, size=200)
w = np.array([0.9, 0.2, -0.7])
b = 1.0
y_hat = Xs @ w + b

# 4. 向量化计算均方误差与形状
mse = np.mean((y_hat - y) ** 2)
print("y_hat.shape =", y_hat.shape, "| y.shape =", y.shape)
print("MSE =", round(float(mse), 3))
print("前两条预测 =", np.round(y_hat[:2], 3))
