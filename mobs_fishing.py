import math
import random
from world_gen import get_block

mobs = {}
fireballs = []

def spawn_mob(mob_type, x, y, z):
    if len(mobs) >= 24:
        return
    mid = str(random.randint(10000, 99999))
    hp = 80 if mob_type == "blaze2" else 35
    mobs[mid] = {
        "type": mob_type,
        "x": float(x),
        "y": float(y) + 1.5,
        "z": float(z),
        "hp": hp,
        "max_hp": hp,
        "cd": 1.0
    }

async def step_mobs(dt, players, broadcast):
    if mobs and players:
        for mid, m in list(mobs.items()):
            m["cd"] = max(0.0, m["cd"] - dt)
            nearest_p, min_dist = None, 999.0
            for p in players.values():
                d = math.hypot(p["x"] - m["x"], p["z"] - m["z"])
                if d < min_dist:
                    min_dist = d
                    nearest_p = p
            if not nearest_p:
                continue

            if m["type"] == "blaze2":
                ground_y = m["y"]
                for gy in range(int(m["y"]) + 3, int(m["y"]) - 18, -1):
                    if get_block(round(m["x"]), gy, round(m["z"])):
                        ground_y = gy + 2.5
                        break
                target_y = max(ground_y, nearest_p["y"] + 2.2)
                m["y"] += (target_y - m["y"]) * 3.0 * dt
                if min_dist < 5.0:
                    ang = math.atan2(m["z"] - nearest_p["z"], m["x"] - nearest_p["x"])
                    m["x"] += math.cos(ang) * 2.8 * dt
                    m["z"] += math.sin(ang) * 2.8 * dt
                elif min_dist < 26:
                    ang = math.atan2(nearest_p["z"] - m["z"], nearest_p["x"] - m["x"])
                    m["x"] += math.cos(ang) * 2.0 * dt
                    m["z"] += math.sin(ang) * 2.0 * dt
                if min_dist < 22 and m["cd"] <= 0:
                    m["cd"] = 2.0
                    dx, dy, dz = nearest_p["x"] - m["x"], (nearest_p["y"] + 1.0) - m["y"], nearest_p["z"] - m["z"]
                    d3 = max(0.1, math.sqrt(dx*dx + dy*dy + dz*dz))
                    fireballs.append({"x": m["x"], "y": m["y"], "z": m["z"], "vx": (dx/d3)*9.5, "vy": (dy/d3)*9.5, "vz": (dz/d3)*9.5, "life": 3.0})

            elif m["type"] == "wolf":
                if 1.2 < min_dist < 22:
                    ang = math.atan2(nearest_p["z"] - m["z"], nearest_p["x"] - m["x"])
                    m["x"] += math.cos(ang) * 3.4 * dt
                    m["z"] += math.sin(ang) * 3.4 * dt
                    if get_block(round(m["x"]), round(m["y"]), round(m["z"])):
                        m["y"] += 1.0
                if min_dist <= 1.5 and m["cd"] <= 0:
                    m["cd"] = 1.2
                    nearest_p["hp"] = max(0, nearest_p["hp"] - 10)
                    if nearest_p["hp"] == 0:
                        nearest_p["hp"] = nearest_p["maxHp"]
                        nearest_p["x"], nearest_p["y"], nearest_p["z"] = 0.0, 18.0, 0.0
                    await broadcast({"type": "player_update", "player": nearest_p})

    for fb in list(fireballs):
        fb["x"] += fb["vx"] * dt
        fb["y"] += fb["vy"] * dt
        fb["z"] += fb["vz"] * dt
        fb["life"] -= dt
        hit = False
        for p in players.values():
            if math.hypot(p["x"] - fb["x"], p["z"] - fb["z"]) < 0.9 and abs((p["y"] + 0.9) - fb["y"]) < 1.2:
                p["hp"] = max(0, p["hp"] - 12)
                if p["hp"] == 0:
                    p["hp"] = p["maxHp"]
                    p["x"], p["y"], p["z"] = 0.0, 18.0, 0.0
                await broadcast({"type": "player_update", "player": p})
                hit = True
                break
        if hit or fb["life"] <= 0 or get_block(round(fb["x"]), round(fb["y"]), round(fb["z"])):
            fireballs.remove(fb)
