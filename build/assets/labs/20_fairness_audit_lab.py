"""一个很小的公平性审计：分组看选择率、TPR、FPR 与人口均等差距。"""
import numpy as np

# 合成审计数据（仅用于演示指标，不代表任何真实招聘系统）
counts = {
    "A组": {"TP": 50, "FP": 10, "FN": 30, "TN": 10},
    "B组": {"TP": 25, "FP": 5, "FN": 55, "TN": 15},
}


def report(name, c):
    n = sum(c.values())
    selected = c["TP"] + c["FP"]
    qualified = c["TP"] + c["FN"]
    unqualified = c["FP"] + c["TN"]
    selection_rate = selected / n
    tpr = c["TP"] / qualified
    fpr = c["FP"] / unqualified
    print(f"{name}: n={n} 选择率={selection_rate:.3f} TPR={tpr:.3f} FPR={fpr:.3f}")
    return selection_rate, tpr, fpr


a = report("A组", counts["A组"])
b = report("B组", counts["B组"])
print("人口均等差距（选择率差）= A − B =", round(a[0] - b[0], 3))
print(" disparate impact 比值 = B / A =", round(b[0] / a[0], 3), "（常以 <0.8 作为警示线之一）")
print("机会均等差距（TPR 差）= A − B =", round(a[1] - b[1], 3))
print("结论：即使不把群体标签放进模型，只要数据中的结果不同，也需要分组审计。")
print("公平指标是价值选择：选择率相同、TPR 相同可能无法同时满足。")
