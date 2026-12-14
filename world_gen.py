import json
import math
import os

SAVE_FILE = "world_save.json"
world_mods = {}

DIRS_6 = {
    "N": (0, 0, -1), "E": (1, 0, 0), "S": (0, 0, 1), "W": (-1, 0, 0),
    "U": (0, 1, 0),  "D": (0, -1, 0)
}
DIR_ORDER = ["N", "E", "S", "W", "U", "D"]

def key_str(x, y, z):
    return f"{int(x)},{int(y)},{int(z)}"

def calc_terrain_h(x, z):
    edge_dist = max(abs(x), abs(z))
    if edge_dist > 410:
        t = min(1.0, (edge_dist - 410) / 55.0)
        wave = math.sin(x * 0.04) * 2 + math.cos(z * 0.04) * 2
        return int(-12 * t + wave * (1.0 - t * 0.5))

    ridge = abs(math.sin(x * 0.018) * math.cos(z * 0.018))
    hills = math.sin(x * 0.035) * 7 + math.cos(z * 0.035) * 7
    mountains = (ridge ** 2) * 38
    c_val = abs(math.sin((x - z) * 0.012))
    canyon = -int((0.14 - c_val) * 110) if c_val < 0.14 else 0
    return int(hills + mountains + canyon)

def get_base_block(x, y, z):
    edge_dist = max(abs(x), abs(z))
    if edge_dist > 500:
        return None
    h = calc_terrain_h(x, z)
    if y < -500:
        return None

    if edge_dist > 410:
        if y > -2:
            return None
        if y > h:
            return {"type": "saltwater", "dir": "N"}
        if y >= h - 2:
            return {"type": "sand", "dir": "N"}
        return {"type": "stone", "dir": "N"}

    if h <= -11 and y <= -11 and y > h:
        return {"type": "lava", "dir": "N"}

    if h <= -4 and y <= -4 and y > h:
        return {"type": "water", "dir": "N"}

    if y > h:
        return None
    if y == h:
        if h <= -3:
            return {"type": "sand", "dir": "N"}
        return {"type": "stone" if h > 22 else "grass", "dir": "N"}
    if y >= h - 3 and h <= 22:
        return {"type": "dirt", "dir": "N"}
    return {"type": "stone", "dir": "N"}

def get_block(x, y, z):
    k = key_str(x, y, z)
    if k in world_mods:
        return world_mods[k]
    return get_base_block(x, y, z)

def set_block(x, y, z, val):
    k = key_str(x, y, z)
    base = get_base_block(x, y, z)
    if val == base:
        world_mods.pop(k, None)
    else:
        world_mods[k] = val

def save_world_to_disk():
    try:
        with open(SAVE_FILE, "w", encoding="utf-8") as f:
            json.dump({"mods": world_mods}, f)
    except Exception as e:
        print("Save error:", e)

def load_world_from_disk():
    if os.path.exists(SAVE_FILE):
        try:
            with open(SAVE_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                mods = data.get("mods") or data.get("blocks") or {}
                world_mods.clear()
                world_mods.update(mods)
        except Exception as e:
            print("Load error:", e)
