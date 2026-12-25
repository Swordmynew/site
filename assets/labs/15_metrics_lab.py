"""从混淆矩阵计算分类指标，并观察阈值移动时的 Precision/Recall 权衡。"""
import numpy as np

TP, FP, FN, TN = 80, 10, 20, 890
accuracy = (TP + TN) / (TP + FP + FN + TN)
precision = TP / (TP + FP)
recall = TP / (TP + FN)
f1 = 2 * precision * recall / (precision + recall)
tpr = TP / (TP + FN)
fpr = FP / (FP + TN)
print(f"accuracy={accuracy:.4f} precision={precision:.4f} recall={recall:.4f} f1={f1:.4f}")
print(f"TPR={tpr:.4f} FPR={fpr:.4f}  混淆矩阵 [[TN,FN],[FP,TP]] = [[{TN},{FN}],[{FP},{TP}]]")

probs = np.array([.95, .85, .80, .75, .70, .65, .60, .55, .50, .45, .40, .35, .30, .25, .20, .15, .10, .05])
truth = np.array([1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0])
print("threshold | precision | recall | f1 | predicted positives")
for threshold in [.3, .5, .7]:
    pred = (probs >= threshold).astype(int)
    tp = int(((pred == 1) & (truth == 1)).sum())
    fp = int(((pred == 1) & (truth == 0)).sum())
    fn = int(((pred == 0) & (truth == 1)).sum())
    p = tp / (tp + fp) if tp + fp else 0.0
    r = tp / (tp + fn) if tp + fn else 0.0
    f = 2 * p * r / (p + r) if p + r else 0.0
    print(f"  {threshold:.1f}     |   {p:.3f}   |  {r:.3f} | {f:.3f} | {int(pred.sum())}")
