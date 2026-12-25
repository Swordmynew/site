"""表格 Q-learning：在带滑步噪声的 3×3 网格中从试错学习。"""
import numpy as np

rng = np.random.default_rng(1)
SIZE = 3
N = SIZE * SIZE
GOAL, OBSTACLE = 8, 5
ACTIONS = [(-1, 0), (1, 0), (0, -1), (0, 1)]   # 上、下、左、右
ARROWS = ["↑", "↓", "←", "→"]
ALPHA, GAMMA = 0.2, 0.95


def step(state, action):
    if rng.random() < 0.8:
        actual = action
    else:
        actual = int(rng.choice([a for a in range(4) if a != action]))
    r, c = divmod(state, SIZE)
    dr, dc = ACTIONS[actual]
    nr, nc = r + dr, c + dc
    if not (0 <= nr < SIZE and 0 <= nc < SIZE):
        nxt = state
    else:
        nxt = nr * SIZE + nc
        if nxt == OBSTACLE:
            nxt = state
    return nxt, (1.0 if nxt == GOAL else -0.03), nxt == GOAL


Q = np.zeros((N, 4))
for episode in range(1000):
    s = 0
    epsilon = max(0.05, np.exp(-episode / 180))
    for _ in range(100):
        if rng.random() < epsilon:
            a = int(rng.integers(4))
        else:
            a = int(np.argmax(Q[s]))
        ns, reward, done = step(s, a)
        target = reward + (0.0 if done else GAMMA * Q[ns].max())
        Q[s, a] += ALPHA * (target - Q[s, a])
        s = ns
        if done:
            break

policy = []
for s in range(N):
    if s == GOAL:
        policy.append("★")
    elif s == OBSTACLE:
        policy.append("■")
    else:
        policy.append(ARROWS[int(np.argmax(Q[s]))])
print("学到的贪心策略（★=目标，■=障碍）：")
for row in range(SIZE):
    print("  " + "  ".join(policy[row * SIZE:(row + 1) * SIZE]))

# 无探索评估 200 次
success, steps = 0, []
for _ in range(200):
    s = 0
    for t in range(1, 101):
        s, _, done = step(s, int(np.argmax(Q[s])))
        if done:
            success += 1
            steps.append(t)
            break
print("贪心策略成功率 =", success / 200, "| 平均步数 =", round(float(np.mean(steps)), 1))
