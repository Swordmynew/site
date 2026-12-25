"""从合页损失实现线性 SVM，比较不同 C 的间隔与训练错误。"""
import numpy as np

rng = np.random.default_rng(6)
X0 = rng.normal(loc=[-1.2, 0.0], scale=0.75, size=(50, 2))
X1 = rng.normal(loc=[1.2, 0.0], scale=0.75, size=(50, 2))
X = np.vstack([X0, X1])
y = np.array([-1.0] * 50 + [1.0] * 50)
X = (X - X.mean(0)) / X.std(0)


def train_svm(C, steps=3000, lr=0.05):
    w = np.zeros(2)
    b = 0.0
    for _ in range(steps):
        margins = y * (X @ w + b)
        active = margins < 1.0
        grad_w = w - C * (X[active] * y[active, None]).mean(axis=0)
        grad_b = -C * y[active].mean() if np.any(active) else 0.0
        w -= lr * grad_w
        b -= lr * grad_b
    return w, b


for C in [0.1, 1.0, 10.0]:
    w, b = train_svm(C)
    margins = y * (X @ w + b)
    errors = int((margins <= 0).sum())
    support = int((margins < 1.0).sum())
    print(f"C={C:<4} 训练错误={errors:>2} 支持向量={support:>2} 间隔宽度={2 / np.linalg.norm(w):.3f} ||w||={np.linalg.norm(w):.3f}")
