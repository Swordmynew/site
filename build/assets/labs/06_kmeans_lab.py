"""K-means：自己写交替优化并观察目标函数收敛。"""
import numpy as np

rng = np.random.default_rng(12)
centers_true = np.array([[-2.0, 0.0], [2.0, 0.5], [0.0, 3.0]])
X = np.vstack([rng.normal(c, scale=0.55, size=(35, 2)) for c in centers_true])
K = 3
centers = X[rng.choice(len(X), size=K, replace=False)].copy()


def assign(X, centers):
    d2 = ((X[:, None, :] - centers[None, :, :]) ** 2).sum(axis=2)
    return d2.argmin(axis=1), d2.min(axis=1)


with np.errstate(all="ignore"):
    prev_inertia = None
    for iteration in range(30):
        labels, min_d2 = assign(X, centers)
        inertia = min_d2.sum()
        new_centers = np.array([X[labels == k].mean(axis=0) if np.any(labels == k) else centers[k]
                                for k in range(K)])
        if prev_inertia is not None and abs(prev_inertia - inertia) < 1e-8:
            print("收敛于第", iteration, "轮")
            break
        centers = new_centers
        prev_inertia = inertia
labels, min_d2 = assign(X, centers)
print("簇内平方误差 SSE =", round(float(min_d2.sum()), 4))
print("各簇样本数 =", np.bincount(labels, minlength=K).tolist())
print("学到的中心：\n", np.round(centers, 3))
