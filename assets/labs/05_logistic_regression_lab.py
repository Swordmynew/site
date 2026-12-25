"""逻辑回归：sigmoid、交叉熵与批量梯度下降。"""
import numpy as np

rng = np.random.default_rng(3)
X0 = rng.normal(loc=[-1.2, -0.4], scale=[0.8, 0.9], size=(120, 2))
X1 = rng.normal(loc=[1.2, 0.4], scale=[0.8, 0.9], size=(120, 2))
X = np.vstack([X0, X1])
t = np.array([0.0] * 120 + [1.0] * 120)
X = (X - X.mean(axis=0)) / X.std(axis=0)
Xb = np.c_[np.ones(len(X)), X]


def sigmoid(z):
    # 数值稳定写法：分正负区间，避免 exp 溢出
    out = np.empty_like(z, dtype=float)
    pos = z >= 0
    out[pos] = 1 / (1 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1 + ez)
    return out


def bce_grad(w):
    y = sigmoid(Xb @ w)
    loss = -np.mean(t * np.log(y + 1e-12) + (1 - t) * np.log(1 - y + 1e-12))
    grad = Xb.T @ (y - t) / len(t)
    return loss, grad, y


w = np.zeros(3)
lr = 0.5
for step in range(1200):
    loss, grad, _ = bce_grad(w)
    w -= lr * grad
_, _, prob = bce_grad(w)
pred = (prob >= 0.5).astype(int)
print("w [b,w1,w2] =", np.round(w, 4))
print("最终交叉熵 =", round(float(loss), 5))
print("训练集准确率 =", round(float((pred == t).mean()), 4))
print("前 5 条预测概率 =", np.round(prob[:5], 3))
