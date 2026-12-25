"""价值迭代：在 4×4 网格世界中求最优策略。"""
import numpy as np

SIZE = 4
N = SIZE * SIZE
GOAL = N - 1
OBSTACLES = {5, 10}
ACTIONS = [(-1, 0), (1, 0), (0, -1), (0, 1)]   # 上、下、左、右
ARROWS = ["↑", "↓", "←", "→"]
STEP_REWARD, GAMMA = -0.04, 0.9


def step(state, action):
    r, c = divmod(state, SIZE)
    dr, dc = ACTIONS[action]
    nr, nc = r + dr, c + dc
    if not (0 <= nr < SIZE and 0 <= nc < SIZE):
        return state, STEP_REWARD
    nxt = nr * SIZE + nc
    if nxt in OBSTACLES:
        return state, STEP_REWARD
    if nxt == GOAL:
        return nxt, 1.0
    return nxt, STEP_REWARD


V = np.zeros(N)
for iteration in range(1, 201):
    V_new = V.copy()
    for s in range(N):
        if s == GOAL or s in OBSTACLES:
            continue
        V_new[s] = max(r + GAMMA * V[ns] for ns, r in (step(s, a) for a in range(4)))
    delta = np.max(np.abs(V_new - V))
    V = V_new
    if delta < 1e-10:
        break

policy = []
for s in range(N):
    if s == GOAL:
        policy.append("★")
    elif s in OBSTACLES:
        policy.append("■")
    else:
        q = [r + GAMMA * V[ns] for ns, r in (step(s, a) for a in range(4))]
        policy.append(ARROWS[int(np.argmax(q))])

print("迭代轮数 =", iteration, "| 最后变化量 =", f"{delta:.2e}")
print("V*(s) 4×4（保留两位小数）：")
print(np.round(V.reshape(SIZE, SIZE), 2))
print("最优动作：★=目标，■=障碍")
for row in range(SIZE):
    print("  " + "  ".join(policy[row * SIZE:(row + 1) * SIZE]))
