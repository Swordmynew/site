"""手写一个一维 AdaBoost：决策树桩、加权错误率、分类器权重与样本重加权。"""
import numpy as np

rng = np.random.default_rng(13)
X = np.array([-2.2, -1.7, -1.2, -0.7, -0.2, 0.3, 0.8, 1.3, 1.8, 2.3, 2.8, 3.3])
y = np.array([-1, -1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1])   # 有些交叠，不是线性可分
N = len(y)
weights = np.full(N, 1 / N)


def best_stump(X, y, w):
    best = None
    for th in (X[:-1] + X[1:]) / 2:
        for pol in (-1, 1):
            pred = pol * np.where(X >= th, 1, -1)
            err = w[pred != y].sum()
            if best is None or err < best[0]:
                best = (err, th, pol)
    return best


alphas, stumps = [], []
for m in range(1, 9):
    err, th, pol = best_stump(X, y, weights)
    if err >= 0.5 - 1e-12:
        print("第", m, "轮：找不到优于随机的树桩，停止。")
        break
    err = max(err, 1e-12)
    alpha = 0.5 * np.log((1 - err) / err)
    stumps.append((th, pol))
    alphas.append(alpha)
    pred = np.array([pol * (1 if x >= th else -1) for x in X])
    weights = weights * np.exp(-alpha * y * pred)
    weights /= weights.sum()
    print(f"round={m:>2} ε={err:.4f} α={alpha:.4f} 错分权重和={weights[pred != y].sum():.3f} 正确权重和={weights[pred == y].sum():.3f}")


def predict(X):
    scores = np.zeros(len(X))
    for a, (th, pol) in zip(alphas, stumps):
        scores += a * pol * np.where(X >= th, 1, -1)
    return np.sign(scores)


ensemble_pred = predict(X)
print("最终集成分类器的训练准确率 =", round(float((ensemble_pred == y).mean()), 4))
print("第 1 轮与最后 1 轮的 α =", round(alphas[0], 4), "→", round(alphas[-1], 4))
