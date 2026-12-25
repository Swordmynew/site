"""从零实现两层神经网络的前向传播与反向传播，解决 XOR。只依赖 NumPy。"""
import numpy as np

X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
y = np.array([[0.0], [1.0], [1.0], [0.0]])
rng = np.random.default_rng(42)
H = 4
W1 = rng.normal(scale=0.5, size=(2, H))
b1 = np.zeros((1, H))
W2 = rng.normal(scale=0.5, size=(H, 1))
b2 = np.zeros((1, 1))
params = [W1, b1, W2, b2]


def sigmoid(a):
    return 1 / (1 + np.exp(-a))


def forward():
    Z1 = X @ W1 + b1
    A1 = np.tanh(Z1)
    Z2 = A1 @ W2 + b2
    yhat = sigmoid(Z2)
    return Z1, A1, yhat


def loss_fn(yhat):
    eps = 1e-12
    return -np.mean(y * np.log(yhat + eps) + (1 - y) * np.log(1 - yhat + eps))


lr = 0.6
N = len(X)
initial_loss = None
for step in range(6000):
    Z1, A1, yhat = forward()
    loss = loss_fn(yhat)
    if initial_loss is None:
        initial_loss = loss
    # 反向传播：从 loss 往回应用链式法则
    dZ2 = (yhat - y) / N
    dW2 = A1.T @ dZ2
    db2 = dZ2.sum(axis=0, keepdims=True)
    dA1 = dZ2 @ W2.T
    dZ1 = dA1 * (1 - A1**2)           # tanh'(Z1) = 1 - tanh(Z1)^2
    dW1 = X.T @ dZ1
    db1 = dZ1.sum(axis=0, keepdims=True)
    for p, g in zip(params, [dW1, db1, dW2, db2]):
        p -= lr * g
_, _, yhat = forward()
print("初始 BCE =", round(float(initial_loss), 4), "| 最终 BCE =", round(float(loss_fn(yhat)), 4))
print("四个输入上的预测概率：", np.round(yhat[:, 0], 3).tolist())
print("预测类别：", (yhat[:, 0] >= 0.5).astype(int).tolist(), "| 真实：", y[:, 0].astype(int).tolist())
