"""训练诊断：同一数据上比较 SGD、Momentum、Adam 与 weight decay。需要 torch。"""
import copy
import numpy as np
import torch
import torch.nn as nn

rng = np.random.default_rng(5)
t = rng.uniform(0, np.pi, 200)
X = np.vstack([np.c_[np.cos(t), np.sin(t)], np.c_[1 - np.cos(t), 0.5 - np.sin(t)]])
X += rng.normal(scale=0.18, size=X.shape)
y = np.r_[np.zeros(200), np.ones(200)].astype(np.float32)
idx = rng.permutation(len(y))
X, y = X[idx].astype(np.float32), y[idx]
Xtr, ytr = X[:320], y[:320]
Xva, yva = torch.tensor(X[320:]), torch.tensor(y[320:])[:, None]
mu, sd = Xtr.mean(0), Xtr.std(0) + 1e-8
Xtr = torch.tensor((Xtr - mu) / sd)
ytr = torch.tensor(ytr)[:, None]
Xva = (Xva - torch.tensor(mu)) / torch.tensor(sd)


def make_model():
    return nn.Sequential(nn.Linear(2, 32), nn.ReLU(), nn.Linear(32, 1))


def run(label, optimizer_fn, epochs=300, wd=0.0):
    torch.manual_seed(0)
    model = make_model()
    criterion = nn.BCEWithLogitsLoss()
    opt = optimizer_fn(model.parameters())
    for _ in range(epochs):
        model.train()
        opt.zero_grad()
        loss = criterion(model(Xtr), ytr)
        loss.backward()
        opt.step()
    model.eval()
    with torch.no_grad():
        val_loss = criterion(model(Xva), yva).item()
        train_acc = ((model(Xtr) > 0).float() == ytr).float().mean().item()
        val_acc = ((model(Xva) > 0).float() == yva).float().mean().item()
    print(f"{label:<26} train_acc={train_acc:.3f} val_acc={val_acc:.3f} val_loss={val_loss:.3f}")


run("SGD lr=0.10", lambda p: torch.optim.SGD(p, lr=0.10))
run("SGD + momentum 0.9", lambda p: torch.optim.SGD(p, lr=0.10, momentum=0.9))
run("Adam lr=0.01", lambda p: torch.optim.Adam(p, lr=0.01))
run("Adam + weight_decay=0.05", lambda p: torch.optim.Adam(p, lr=0.01, weight_decay=0.05))
print("提示：一次只改一个变量；不同数据划分下数值会变化，应看趋势而非死记结果。")
