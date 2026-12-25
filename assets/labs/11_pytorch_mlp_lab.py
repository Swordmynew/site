"""PyTorch 实战：训练一个两层 MLP 完成双月分类。需要安装 torch。"""
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(42)
rng = np.random.default_rng(42)


def make_moons(n=500, noise=0.15):
    n0 = n // 2
    t0 = rng.uniform(0, np.pi, n0)
    X0 = np.c_[np.cos(t0), np.sin(t0)]
    t1 = rng.uniform(0, np.pi, n - n0)
    X1 = np.c_[1 - np.cos(t1), 0.5 - np.sin(t1)]
    X = np.vstack([X0, X1]) + rng.normal(scale=noise, size=(n, 2))
    y = np.r_[np.zeros(n0), np.ones(n - n0)].astype(np.float32)
    return X.astype(np.float32), y


X, y = make_moons()
perm = rng.permutation(len(X))
X, y = X[perm], y[perm]
n_train = 360
X_train, X_val = X[:n_train], X[n_train:]
y_train, y_val = y[:n_train], y[n_train:]
mu, sd = X_train.mean(0), X_train.std(0) + 1e-8
X_train, X_val = (X_train - mu) / sd, (X_val - mu) / sd

train_ds = TensorDataset(torch.tensor(X_train), torch.tensor(y_train)[:, None])
train_loader = DataLoader(train_ds, batch_size=32, shuffle=True)
Xv, yv = torch.tensor(X_val), torch.tensor(y_val)[:, None]

model = nn.Sequential(
    nn.Linear(2, 32), nn.ReLU(),
    nn.Linear(32, 32), nn.ReLU(),
    nn.Linear(32, 1),
)
criterion = nn.BCEWithLogitsLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)

for epoch in range(120):
    model.train()
    for xb, yb in train_loader:
        optimizer.zero_grad()
        loss = criterion(model(xb), yb)
        loss.backward()
        optimizer.step()

model.eval()
with torch.no_grad():
    train_acc = ((model(torch.tensor(X_train))[:, 0] > 0).float() == torch.tensor(y_train)).float().mean().item()
    val_acc = ((model(Xv)[:, 0] > 0).float() == yv[:, 0]).float().mean().item()
print("训练集准确率 =", round(train_acc, 4))
print("验证集准确率 =", round(val_acc, 4))
torch.save(model.state_dict(), "pytorch_mlp_state.pt")
print("模型 state_dict 已保存到当前目录的 pytorch_mlp_state.pt")
