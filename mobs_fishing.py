import math
import random
from world_gen import get_block

mobs = {}
fireballs = []

def spawn_mob(mob_type, x, y, z):
    if len(mobs) >= 24:
        return
    mid = str(random.randint(10000, 99999))
    hp = 180 if mob_type == "blaze2" else (60 if mob_type == "blaze" else 35)
    mobs[mid] = {
        "type": mob_type,
        "x": float(x),
        "y": float(y) + 1.0,
        "z": float(z),
        "yaw": 0.0,
        "vy": 0.0,
        "hp": hp,
        "max_hp": hp,
        "cd": 1.0
    }

def is_solid_mob(x, y, z):
    b = get_block(round(x), round(y), round(z))
    return b is not None and b.get("type") not in ("water", "lava")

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

            if m["type"] in ("blaze", "blaze2"):
                floor_y = nearest_p["y"]
                for gy in range(int(nearest_p["y"]) + 1, int(nearest_p["y"]) - 12, -1):
                    if is_solid_mob(m["x"], gy, m["z"]):
                        floor_y = float(gy) + 1.0
                        break
                target_y = max(floor_y + 1.4, nearest_p["y"] + 1.8)
                m["y"] += (target_y - m["y"]) * 3.5 * dt

                if min_dist < 4.5:
                    ang = math.atan2(m["z"] - nearest_p["z"], m["x"] - nearest_p["x"])
                    m["x"] += math.cos(ang) * 2.8 * dt
                    m["z"] += math.sin(ang) * 2.8 * dt
                elif min_dist < 28:
                    ang = math.atan2(nearest_p["z"] - m["z"], nearest_p["x"] - m["x"])
                    m["x"] += math.cos(ang) * 2.2 * dt
                    m["z"] += math.sin(ang) * 2.2 * dt

                if min_dist < 24 and m["cd"] <= 0:
                    is_boss = (m["type"] == "blaze2")
                    m["cd"] = 1.6 if is_boss else 2.2
                    dx, dy, dz = nearest_p["x"] - m["x"], (nearest_p["y"] + 1.0) - m["y"], nearest_p["z"] - m["z"]
                    d3 = max(0.1, math.sqrt(dx*dx + dy*dy + dz*dz))
                    spreads = (-0.18, 0.0, 0.18) if is_boss else (0.0,)
                    for sp in spreads:
                        fireballs.append({
                            "x": m["x"], "y": m["y"], "z": m["z"],
                            "vx": (dx/d3 - (dz/d3)*sp) * 10.0,
                            "vy": (dy/d3) * 10.0,
                            "vz": (dz/d3 + (dx/d3)*sp) * 10.0,
                            "dmg": 16 if is_boss else 10,
                            "life": 3.0
                        })

            elif m["type"] == "wolf":
                m["vy"] = m.get("vy", 0.0) - 22.0 * dt
                ny = m["y"] + m["vy"] * dt
                foot_block_y = math.floor(ny - 0.52)
                if m["vy"] <= 0 and is_solid_mob(m["x"], foot_block_y, m["z"]):
                    m["y"] = float(foot_block_y) + 1.0
                    m["vy"] = 0.0
                    on_g = True
                else:
                    m["y"] = ny
                    on_g = False

                if 1.1 < min_dist < 28:
                    dx = nearest_p["x"] - m["x"]
                    dz = nearest_p["z"] - m["z"]
                    m["yaw"] = math.atan2(-dx, -dz)
                    ang = math.atan2(dz, dx)
                    nx = m["x"] + math.cos(ang) * 4.2 * dt
                    nz = m["z"] + math.sin(ang) * 4.2 * dt
                    if is_solid_mob(nx, math.floor(m["y"] + 0.15), nz):
                        if on_g:
                            m["vy"] = 8.6
                    else:
                        m["x"], m["z"] = nx, nz

                if min_dist <= 1.6 and abs(nearest_p["y"] - (m["y"] - 0.5)) < 1.8 and m["cd"] <= 0:
                    m["cd"] = 1.1
                    nearest_p["hp"] = max(0, nearest_p["hp"] - 12)
                    resp = False
                    if nearest_p["hp"] == 0:
                        nearest_p["hp"] = nearest_p["maxHp"]
                        nearest_p["x"], nearest_p["y"], nearest_p["z"] = 0.0, 18.0, 0.0
                        resp = True
                    await broadcast({"type": "player_update", "player": nearest_p, "respawned": resp})

    for fb in list(fireballs):
        fb["x"] += fb["vx"] * dt
        fb["y"] += fb["vy"] * dt
        fb["z"] += fb["vz"] * dt
        fb["life"] -= dt
        hit = False
        for p in players.values():
            if math.hypot(p["x"] - fb["x"], p["z"] - fb["z"]) < 0.95 and abs((p["y"] + 0.9) - fb["y"]) < 1.3:
                p["hp"] = max(0, p["hp"] - fb.get("dmg", 12))
                resp = False
                if p["hp"] == 0:
                    p["hp"] = p["maxHp"]
                    p["x"], p["y"], p["z"] = 0.0, 18.0, 0.0
                    resp = True
                await broadcast({"type": "player_update", "player": p, "respawned": resp})
                hit = True
                break
        if hit or fb["life"] <= 0 or is_solid_mob(fb["x"], fb["y"], fb["z"]):
            fireballs.remove(fb)
