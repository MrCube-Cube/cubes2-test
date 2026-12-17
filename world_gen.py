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

def is_lava_zone(x, z):
    return math.sin(x * 0.014 + z * 0.014) > 0.72

def calc_terrain_h(x, z):
    # Плавная континентальная карта: материки + глубокие естественные океаны и острова
    continent = math.sin(x * 0.0045) * 9.0 + math.cos(z * 0.0045) * 9.0
    ridge = abs(math.sin(x * 0.018) * math.cos(z * 0.018))
    hills = math.sin(x * 0.032) * 5.0 + math.cos(z * 0.032) * 5.0
    mountains = (ridge ** 2) * 32.0 if continent > -2.0 else (ridge ** 2) * 8.0
    # В центре спавна (0, 0) гарантируем сушу
    spawn_safe = max(0.0, 1.0 - math.hypot(x, z) / 60.0) * 10.0
    return int(continent + hills + mountains + spawn_safe)

def get_base_block(x, y, z):
    if abs(x) > 500 or abs(z) > 500 or y < -500:
        return None
    continent = math.sin(x * 0.0045) * 9.0 + math.cos(z * 0.0045) * 9.0
    is_ocean = (continent < -4.5)
    h = calc_terrain_h(x, z)

    if h <= -4 and y <= -4 and y > h:
        if is_ocean:
            return {"type": "saltwater", "dir": "N"}
        return {"type": "lava" if is_lava_zone(x, z) else "water", "dir": "N"}

    if y > h:
        return None
    if y == h:
        if h <= -3:
            return {"type": "stone" if (not is_ocean and is_lava_zone(x, z)) else "sand", "dir": "N"}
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
