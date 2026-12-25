"""用有限差分验证梯度，并用梯度下降寻找 f(w)=w^2 的最小值。"""
import numpy as np


def f(w):
    return w**2


def analytic_grad(w):
    return 2 * w


def numeric_grad(w, h=1e-5):
    # 中心差分比单边差分更准确
    return (f(w + h) - f(w - h)) / (2 * h)


w = 3.0
print("解析梯度 =", analytic_grad(w))
print("数值梯度 =", round(numeric_grad(w), 6))

alpha = 0.1
history = []
for step in range(10):
    g = analytic_grad(w)
    history.append((step, round(w, 4), round(f(w), 4)))
    w = w - alpha * g
print("迭代过程 (step, w, f(w))：")
for row in history[:5]:
    print(" ", row)
print("10 步后的 w =", round(w, 6))

# 试验：学习率过大会让 f(w) 震荡甚至发散
w_bad = 3.0
for _ in range(6):
    w_bad = w_bad - 1.1 * analytic_grad(w_bad)
print("alpha=1.1 迭代 6 步后的 w =", round(w_bad, 3), "| f(w) =", round(f(w_bad), 3))
