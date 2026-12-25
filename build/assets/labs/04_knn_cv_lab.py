"""手写 kNN 并用 5 折交叉验证选择 k。"""
import numpy as np

rng = np.random.default_rng(8)
n_per_class = 70
X0 = rng.normal(loc=[-1.0, -0.4], scale=0.9, size=(n_per_class, 2))
X1 = rng.normal(loc=[1.0, 0.4], scale=0.9, size=(n_per_class, 2))
X = np.vstack([X0, X1])
y = np.array([0] * n_per_class + [1] * n_per_class)
idx = rng.permutation(len(y))
X, y = X[idx], y[idx]


def knn_predict(X_train, y_train, X_test, k):
    # (N_test, N_train) 的距离矩阵：利用广播一次算完
    dist2 = ((X_test[:, None, :] - X_train[None, :, :]) ** 2).sum(axis=2)
    nearest = np.argsort(dist2, axis=1)[:, :k]
    neighbor_labels = y_train[nearest]                 # (N_test, k)
    votes = neighbor_labels.sum(axis=1)                # 正类票数
    return (votes >= (k + 1) // 2).astype(int)


def cross_validate(k, K=5):
    folds = np.array_split(np.arange(len(y)), K)
    accs = []
    for i in range(K):
        val_idx = folds[i]
        tr_idx = np.concatenate([folds[j] for j in range(K) if j != i])
        pred = knn_predict(X[tr_idx], y[tr_idx], X[val_idx], k)
        accs.append((pred == y[val_idx]).mean())
    return np.mean(accs)


print("k    5折平均验证准确率")
for k in [1, 3, 5, 9, 15, 25]:
    print(f"{k:>2}   {cross_validate(k):.3f}")
