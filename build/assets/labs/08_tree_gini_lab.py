"""决策树分裂：实现 Gini 不纯度，并搜索一维最佳切分阈值。"""
import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0])
y = np.array([0, 0, 0, 1, 1, 0, 1, 1])


def gini(labels):
    if len(labels) == 0:
        return 0.0
    p1 = np.mean(labels == 1)
    return 1.0 - p1**2 - (1 - p1) ** 2


def best_split(x, y):
    thresholds = (x[:-1] + x[1:]) / 2
    n = len(y)
    parent = gini(y)
    best = None
    for th in thresholds:
        left = x <= th
        right = ~left
        child = (left.sum() * gini(y[left]) + right.sum() * gini(y[right])) / n
        gain = parent - child
        if best is None or gain > best[0]:
            best = (gain, th, child)
    return parent, best


parent, (gain, threshold, child) = best_split(x, y)
print("父节点 Gini =", round(parent, 4))
print("最佳阈值 =", threshold, "| 子节点加权 Gini =", round(child, 4), "| 增益 =", round(gain, 4))
print("左叶多数类 =", int(np.bincount(y[x <= threshold]).argmax()),
      "| 右叶多数类 =", int(np.bincount(y[x > threshold]).argmax()))
