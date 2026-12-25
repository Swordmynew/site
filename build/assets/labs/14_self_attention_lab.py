"""用 NumPy 实现缩放点积自注意力与因果掩码。"""
import numpy as np

rng = np.random.default_rng(4)
T, d_model, d_k, d_v = 4, 6, 3, 4
X = rng.normal(size=(T, d_model))
Wq, Wk, Wv = rng.normal(size=(d_model, d_k)), rng.normal(size=(d_model, d_k)), rng.normal(size=(d_model, d_v))
Q, K, V = X @ Wq, X @ Wk, X @ Wv


def softmax_rows(scores):
    scores = scores - scores.max(axis=-1, keepdims=True)
    e = np.exp(scores)
    return e / e.sum(axis=-1, keepdims=True)


scores = Q @ K.T / np.sqrt(d_k)
weights_plain = softmax_rows(scores)
print("Q、K、V 形状：", Q.shape, K.shape, V.shape)
print("未掩码分数（保留 2 位）：\n", np.round(scores, 2))
print("未掩码注意力权重（每行和为 1）：\n", np.round(weights_plain, 3))

causal_mask = np.triu(np.ones((T, T), dtype=bool), k=1)
scores_masked = np.where(causal_mask, -1e9, scores)
weights_masked = softmax_rows(scores_masked)
out_masked = weights_masked @ V
print("因果掩码后的权重（上三角应为 0）：\n", np.round(weights_masked, 3))
print("行和 =", np.round(weights_masked.sum(axis=1), 6))
print("掩码注意力输出 shape =", out_masked.shape)
