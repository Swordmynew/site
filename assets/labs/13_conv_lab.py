"""卷积层实验：验证输出形状与参数量。需要 torch。"""
import torch
import torch.nn as nn

conv = nn.Conv2d(1, 4, kernel_size=3, padding=1)
pool = nn.MaxPool2d(kernel_size=2, stride=2)
x = torch.randn(1, 1, 8, 8)
h = conv(x)
p = pool(h)
print("输入 shape =", tuple(x.shape))
print("Conv2d 输出 shape =", tuple(h.shape))
print("MaxPool2d 输出 shape =", tuple(p.shape))
actual = sum(param.numel() for param in conv.parameters())
formula = (3 * 3 * 1 + 1) * 4
print("程序统计参数量 =", actual, "| 公式 (Kh Kw Cin + 1) Cout =", formula)

conv2 = nn.Conv2d(1, 4, kernel_size=3, stride=2, padding=0)
out2 = conv2(x)
print("stride=2,padding=0 输出 shape =", tuple(out2.shape))
print("手算 H_out = floor((8-3+0)/2)+1 =", (8 - 3) // 2 + 1)
