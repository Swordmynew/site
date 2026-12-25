"""用 K 折交叉验证选择多项式次数：亲眼看欠拟合与过拟合。"""
import numpy as np

rng = np.random.default_rng(10)
n = 120
x = rng.uniform(0, 1, n)
y = np.sin(2 * np.pi * x) + rng.normal(scale=0.28, size=n)
z = 2 * x - 1                       # 映射到 [-1,1]，用切比雪夫基提高数值稳定性
K = 5
folds = np.array_split(rng.permutation(n), K)


def fit_poly(deg, idx):
    V = np.polynomial.chebyshev.chebvander(z[idx], deg)
    coef, *_ = np.linalg.lstsq(V, y[idx], rcond=None)
    return coef


def predict(coef, idx):
    return np.polynomial.chebyshev.chebval(z[idx], coef)


print("degree | train_MSE | 5折CV_MSE")
rows = []
for deg in range(0, 11):
    full_coef = fit_poly(deg, np.arange(n))
    train_mse = np.mean((y - predict(full_coef, np.arange(n))) ** 2)
    cv = []
    for test_idx in folds:
        train_idx = np.concatenate([f for f in folds if f is not test_idx])
        coef = fit_poly(deg, train_idx)
        cv.append(np.mean((y[test_idx] - predict(coef, test_idx)) ** 2))
    rows.append((deg, train_mse, np.mean(cv)))
    print(f"{deg:>6} | {train_mse:>9.4f} | {np.mean(cv):>10.4f}")
best = min(rows, key=lambda r: r[2])
print("交叉验证选出的最佳次数 =", best[0], "| CV MSE =", round(float(best[2]), 4))
print("注意：高次多项式训练 MSE 很低，但 CV MSE 会先降后升 → 过拟合。")
