import asyncio
import json
import math
import os
import random
from aiohttp import web

SAVE_FILE = "world_save.json"
world_mods = {}   # Изменённые игроками блоки: "x,y,z" -> {"type": ..., "dir": ...} or None
players = {}
vehicles = {}     # pid -> {"seat": (x,y,z), "dx": 0, "dy": 0, "dz": 0, "prog": 0.0}
elevators = {}    # "x,y,z" -> {"dir": 1/-1, "moved": 0, "prog": 0.0}
bearings = {}     # "x,y,z" -> {"angle": 0.0}
mobs = {}
fireballs = []

DIRS_6 = {
    "N": (0, 0, -1), "E": (1, 0, 0), "S": (0, 0, 1), "W": (-1, 0, 0),
    "U": (0, 1, 0),  "D": (0, -1, 0)
}
DIR_ORDER = ["N", "E", "S", "W", "U", "D"]

RACES = {
    "human":  {"name": "Человек", "hp": 100, "speed": 1.0,  "jump": 1.0,  "scale": 1.0},
    "elf":    {"name": "Эльф",    "hp": 85,  "speed": 1.32, "jump": 1.25, "scale": 0.96},
    "cyborg": {"name": "Киборг",  "hp": 150, "speed": 1.12, "jump": 1.1,  "scale": 1.04},
    "golem":  {"name": "Голем",   "hp": 220, "speed": 0.85, "jump": 0.9,  "scale": 1.28},
}

def key_str(x, y, z):
    return f"{int(x)},{int(y)},{int(z)}"

# Детерминированный рельеф континента 1000x1000 (-500..500), дальше бесконечная пустота
def get_base_block(x, y, z):
    if abs(x) > 500 or abs(z) > 500:
        return None
    h = int(math.sin(x * 0.04) * 6 + math.cos(z * 0.04) * 6 + math.sin((x + z) * 0.015) * 10)
    if y > h or y < -500:
        return None
    if y == h:
        return {"type": "grass", "dir": "N"}
    if y >= h - 3:
        return {"type": "dirt", "dir": "N"}
    return {"type": "stone", "dir": "N"}

def get_block(x, y, z):
    k = key_str(x, y, z)
    if k in world_mods:
        return world_mods[k]
    return get_base_block(x, y, z)

def set_block(x, y, z, val):
    world_mods[key_str(x, y, z)] = val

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
async def broadcast(msg, exclude=None):
    if not players:
        return
    raw = json.dumps(msg)
    for ws in list(players.keys()):
        if ws is exclude:
            continue
        try:
            await ws.send_str(raw)
        except Exception:
            players.pop(ws, None)

def get_slime_structure(sx, sy, sz, max_blocks=80):
    visited = set()
    queue = [(sx, sy, sz)]
    result = []
    has_balloon = False
    drills = []
    while queue and len(result) < max_blocks:
        cx, cy, cz = queue.pop(0)
        k = key_str(cx, cy, cz)
        if k in visited:
            continue
        b = get_block(cx, cy, cz)
        if not b or b["type"] in ("grass", "dirt", "stone", "sand", "obsidian", "water", "lava"):
            continue
        if b["type"] == "balloon":
            has_balloon = True
        if b["type"] == "drill":
            drills.append((cx, cy, cz))
        visited.add(k)
        result.append((cx, cy, cz, b))
        is_glue = (cx == sx and cy == sy and cz == sz) or (b["type"] == "slime")
        if is_glue:
            for dx, dy, dz in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
                queue.append((cx + dx, cy + dy, cz + dz))
    return result, has_balloon, drills

async def engine_loop():
    dt = 0.05
    piston_t = 0.0
    mob_net_t = 0.0
    save_t = 0.0

    while True:
        await asyncio.sleep(dt)
        piston_t += dt
        mob_net_t += dt
        save_t += dt

        if save_t >= 20.0:
            save_t = 0.0
            if players:
                save_world_to_disk()

        # 1. Плавный транспорт (Руль 1 и Руль 2.0 + Шар)
        for pid, v in list(vehicles.items()):
            sx, sy, sz = v["seat"]
            seat = get_block(sx, sy, sz)
            if not seat or seat["type"] not in ("seat", "seat2"):
                vehicles.pop(pid, None)
                continue
            parts, has_balloon, drills = get_slime_structure(sx, sy, sz)
            dx, dy, dz = v["dx"], (v["dy"] if has_balloon else 0), v["dz"]
            keys_list = [key_str(x, y, z) for x, y, z, _ in parts]
            if dx == 0 and dy == 0 and dz == 0:
                if v["prog"] != 0:
                    v["prog"] = 0
                    await broadcast({"type": "veh_sync", "keys": keys_list, "ox": 0, "oy": 0, "oz": 0})
                continue

            for bx, by, bz in drills:
                tb = get_block(bx + dx, by + dy, bz + dz)
                if tb and key_str(bx + dx, by + dy, bz + dz) not in keys_list:
                    set_block(bx + dx, by + dy, bz + dz, None)
                    await broadcast({"type": "block_remove", "x": bx + dx, "y": by + dy, "z": bz + dz})

            old_set = set(keys_list)
            blocked = any(get_block(x + dx, y + dy, z + dz) and key_str(x + dx, y + dy, z + dz) not in old_set for x, y, z, _ in parts)
            if blocked:
                v["prog"] = 0
                await broadcast({"type": "veh_sync", "keys": keys_list, "ox": 0, "oy": 0, "oz": 0})
                continue

            v["prog"] += 4.5 * dt
            if v["prog"] >= 1.0:
                v["prog"] -= 1.0
                for x, y, z, _ in parts:
                    set_block(x, y, z, None)
                new_blocks = {}
                for x, y, z, cb in parts:
                    set_block(x + dx, y + dy, z + dz, cb)
                    new_blocks[key_str(x + dx, y + dy, z + dz)] = cb
                v["seat"] = (sx + dx, sy + dy, sz + dz)
                await broadcast({"type": "veh_step", "old": keys_list, "new_blocks": new_blocks, "dx": dx, "dy": dy, "dz": dz, "seat": list(v["seat"]), "driver": pid})
            else:
                await broadcast({"type": "veh_sync", "keys": keys_list, "ox": dx * v["prog"], "oy": dy * v["prog"], "oz": dz * v["prog"], "driver": pid})

        # 2. Плавный Лифт (вверх и вниз с переносом игроков на платформе)
        for ekey, ev in list(elevators.items()):
            ex, ey, ez = map(int, ekey.split(","))
            lb = get_block(ex, ey, ez)
            if not lb or lb["type"] != "lift":
                elevators.pop(ekey, None)
                continue
            parts, _, _ = get_slime_structure(ex, ey, ez)
            keys_list = [key_str(x, y, z) for x, y, z, _ in parts]
            old_set = set(keys_list)
            dy = ev["dir"]
            blocked = any(get_block(x, y + dy, z) and key_str(x, y + dy, z) not in old_set for x, y, z, _ in parts)
            if blocked or ev["moved"] >= 8:
                elevators.pop(ekey, None)
                await broadcast({"type": "veh_sync", "keys": keys_list, "ox": 0, "oy": 0, "oz": 0})
                continue

            ev["prog"] += 3.2 * dt
            if ev["prog"] >= 1.0:
                ev["prog"] = 0.0
                ev["moved"] += 1
                for x, y, z, _ in parts:
                    set_block(x, y, z, None)
                new_blocks = {}
                for x, y, z, cb in parts:
                    set_block(x, y + dy, z, cb)
                    new_blocks[key_str(x, y + dy, z)] = cb
                elevators.pop(ekey, None)
                elevators[key_str(ex, ey + dy, ez)] = ev
                await broadcast({"type": "veh_step", "old": keys_list, "new_blocks": new_blocks, "dx": 0, "dy": dy, "dz": 0})
            else:
                await broadcast({"type": "veh_sync", "keys": keys_list, "ox": 0, "oy": dy * ev["prog"], "oz": 0})

        # 3. Вращающийся подшипник
        if bearings:
            rot_list = []
            for bkey, bd in list(bearings.items()):
                bx, by, bz = map(int, bkey.split(","))
                bb = get_block(bx, by, bz)
                if not bb or bb["type"] != "bearing":
                    bearings.pop(bkey, None)
                    continue
                bd["angle"] += 2.2 * dt
                parts, _, _ = get_slime_structure(bx, by, bz)
                rot_list.append({"cx": bx, "cy": by, "cz": bz, "ang": bd["angle"], "keys": [key_str(x, y, z) for x, y, z, _ in parts if (x, y, z) != (bx, by, bz)]})
            if rot_list:
                await broadcast({"type": "bearings", "list": rot_list})
        # 4. Поршни на все 6 сторон (N, E, S, W, U, D)
        if piston_t >= 0.65:
            piston_t = 0.0
            for k, val in list(world_mods.items()):
                if not val or val.get("type") != "piston":
                    continue
                px, py, pz = map(int, k.split(","))
                dx, dy, dz = DIRS_6.get(val.get("dir", "N"), (0, 0, -1))
                chain = []
                for step in range(1, 7):
                    nb = get_block(px + dx*step, py + dy*step, pz + dz*step)
                    if nb:
                        if nb["type"] == "piston":
                            chain = []
                            break
                        chain.append((px + dx*step, py + dy*step, pz + dz*step, nb))
                    else:
                        for bx, by, bz, cb in reversed(chain):
                            set_block(bx, by, bz, None)
                            set_block(bx + dx, by + dy, bz + dz, cb)
                            await broadcast({"type": "block_remove", "x": bx, "y": by, "z": bz})
                            await broadcast({"type": "block_set", "x": bx + dx, "y": by + dy, "z": bz + dz, "block": cb["type"], "dir": cb.get("dir", "N")})
                        break

        # 5. ИИ Мобов (Блейз 2.0 и Волчак)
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
                    m["y"] += ((nearest_p["y"] + 1.8) - m["y"]) * 2.0 * dt
                    if 4.5 < min_dist < 24:
                        ang = math.atan2(nearest_p["z"] - m["z"], nearest_p["x"] - m["x"])
                        m["x"] += math.cos(ang) * 2.0 * dt
                        m["z"] += math.sin(ang) * 2.0 * dt
                    if min_dist < 18 and m["cd"] <= 0:
                        m["cd"] = 2.2
                        dx, dy, dz = nearest_p["x"] - m["x"], (nearest_p["y"] + 1.0) - m["y"], nearest_p["z"] - m["z"]
                        d3 = max(0.1, math.sqrt(dx*dx + dy*dy + dz*dz))
                        fireballs.append({"x": m["x"], "y": m["y"], "z": m["z"], "vx": (dx/d3)*9.0, "vy": (dy/d3)*9.0, "vz": (dz/d3)*9.0, "life": 3.0})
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
                    await broadcast({"type": "player_update", "player": p})
                    hit = True
                    break
            if hit or fb["life"] <= 0 or get_block(round(fb["x"]), round(fb["y"]), round(fb["z"])):
                fireballs.remove(fb)

        if mob_net_t >= 0.1 and (mobs or fireballs):
            mob_net_t = 0.0
            await broadcast({"type": "mobs", "mobs": mobs, "fireballs": fireballs})
async def handle_player_message(ws, data):
    p = players.get(ws)
    if not p:
        return
    pid = p["id"]
    mtype = data.get("type")

    if mtype == "ping":
        await ws.send_str('{"type":"pong"}')
    elif mtype == "set_profile":
        race_id = data.get("race", "human")
        base = RACES.get(race_id, RACES["human"])
        p["name"] = str(data.get("name", p["name"]))[:20] or "Игрок"
        p["race"] = race_id
        p["customRaceName"] = str(data.get("customRaceName", base["name"]))[:24]
        p["appearance"] = data.get("appearance", p.get("appearance", {}))
        p["maxHp"] = max(50, min(5000, int(data.get("maxHp", base["hp"]))))
        p["hp"] = p["maxHp"]
        p["speed"] = max(0.3, min(5.0, float(data.get("speed", base["speed"]))))
        p["jump"] = max(0.3, min(5.0, float(data.get("jump", base["jump"]))))
        p["scale"] = max(0.4, min(100.0, float(data.get("scale", base["scale"]))))
        await broadcast({"type": "player_update", "player": p})
    elif mtype == "move":
        p.update({"x": float(data.get("x", p["x"])), "y": float(data.get("y", p["y"])), "z": float(data.get("z", p["z"])), "yaw": float(data.get("yaw", p["yaw"])), "pitch": float(data.get("pitch", p["pitch"]))})
        await broadcast({"type": "player_move", "id": pid, "x": p["x"], "y": p["y"], "z": p["z"], "yaw": p["yaw"], "pitch": p["pitch"], "flying": bool(data.get("flying"))}, exclude=ws)
    elif mtype == "place_block":
        bx, by, bz = int(data["x"]), int(data["y"]), int(data["z"])
        btype = str(data.get("block", "stone"))
        bdir = str(data.get("dir", "N"))
        if bdir not in DIR_ORDER:
            bdir = "N"
        set_block(bx, by, bz, {"type": btype, "dir": bdir})
        await broadcast({"type": "block_set", "x": bx, "y": by, "z": bz, "block": btype, "dir": bdir})
    elif mtype == "break_block":
        bx, by, bz = int(data["x"]), int(data["y"]), int(data["z"])
        set_block(bx, by, bz, None)
        elevators.pop(key_str(bx, by, bz), None)
        bearings.pop(key_str(bx, by, bz), None)
        await broadcast({"type": "block_remove", "x": bx, "y": by, "z": bz})
    elif mtype == "interact":
        bx, by, bz = int(data["x"]), int(data["y"]), int(data["z"])
        if pid in vehicles:
            v = vehicles.pop(pid)
            parts, _, _ = get_slime_structure(*v["seat"])
            await broadcast({"type": "veh_sync", "keys": [key_str(x, y, z) for x, y, z, _ in parts], "ox": 0, "oy": 0, "oz": 0})
            await ws.send_str('{"type":"driving","active":false}')
            return
        b = get_block(bx, by, bz)
        if not b:
            return
        if b["type"] in ("seat", "seat2"):
            vehicles[pid] = {"seat": (bx, by, bz), "dx": 0, "dy": 0, "dz": 0, "prog": 0.0}
            await ws.send_str(json.dumps({"type": "driving", "active": True, "seat": [bx, by, bz]}))
        elif b["type"] == "lift":
            ek = key_str(bx, by, bz)
            if ek in elevators:
                elevators.pop(ek, None)
            else:
                elevators[ek] = {"dir": -1 if data.get("down") else 1, "moved": 0, "prog": 0.0}
        elif b["type"] == "bearing":
            bk = key_str(bx, by, bz)
            if bk in bearings:
                bearings.pop(bk, None)
                await broadcast({"type": "bearings", "list": []})
            else:
                bearings[bk] = {"angle": 0.0}
        elif b["type"] == "drill":
            for ox in (-1, 0, 1):
                for oz in (-1, 0, 1):
                    set_block(bx + ox, by - 1, bz + oz, None)
                    await broadcast({"type": "block_remove", "x": bx + ox, "y": by - 1, "z": bz + oz})
    elif mtype == "drive_input" and pid in vehicles:
        vehicles[pid]["dx"] = max(-1, min(1, int(data.get("dx", 0))))
        vehicles[pid]["dy"] = max(-1, min(1, int(data.get("dy", 0))))
        vehicles[pid]["dz"] = max(-1, min(1, int(data.get("dz", 0))))
    elif mtype == "spawn_mob":
        if len(mobs) < 20:
            mid = str(random.randint(10000, 99999))
            mt = data.get("mob", "blaze2")
            mhp = 80 if mt == "blaze2" else 35
            mobs[mid] = {"type": mt, "x": float(data["x"]), "y": float(data["y"]) + 1.0, "z": float(data["z"]), "hp": mhp, "max_hp": mhp, "cd": 1.0}
            await broadcast({"type": "mobs", "mobs": mobs, "fireballs": fireballs})
    elif mtype == "attack":
        tx, ty, tz = float(data["x"]), float(data["y"]), float(data["z"])
        dmg = int(data.get("damage", 25))
        for mid, m in list(mobs.items()):
            if math.dist((tx, ty, tz), (m["x"], m["y"], m["z"])) < 3.0:
                m["hp"] -= dmg
                if m["hp"] <= 0:
                    mobs.pop(mid, None)
                await broadcast({"type": "mobs", "mobs": mobs, "fireballs": fireballs})
        for op in list(players.values()):
            if op["id"] != pid and math.dist((tx, ty, tz), (op["x"], op["y"] + 0.9, op["z"])) < 3.0:
                op["hp"] = max(0, op["hp"] - dmg)
                if op["hp"] == 0:
                    op["hp"] = op["maxHp"]
                await broadcast({"type": "player_update", "player": op})
    elif mtype == "chat":
        txt = str(data.get("text", "")).strip()[:200]
        if txt:
            await broadcast({"type": "chat", "name": p["name"], "race": p.get("customRaceName", ""), "text": txt})
    elif mtype == "load_world_file":
        mods_in = data.get("mods")
        if isinstance(mods_in, dict):
            world_mods.clear()
            world_mods.update(mods_in)
            save_world_to_disk()
            await broadcast({"type": "world_full", "mods": world_mods})

async def websocket_handler(request):
    ws = web.WebSocketResponse(max_msg_size=16 * 1024 * 1024, heartbeat=15.0)
    await ws.prepare(request)
    pid = f"p_{random.randint(10000, 99999)}"
    player_data = {
        "id": pid, "name": f"Игрок_{pid[-3:]}", "race": "human", "customRaceName": "Человек",
        "appearance": {}, "x": 0.0, "y": 14.0, "z": 0.0, "yaw": 0.0, "pitch": 0.0,
        "hp": 100, "maxHp": 100, "speed": 1.0, "jump": 1.0, "scale": 1.0
    }
    players[ws] = player_data
    await ws.send_str(json.dumps({"type": "init", "selfId": pid, "mods": world_mods, "players": {pl["id"]: pl for pl in players.values()}, "mobs": mobs}))
    await broadcast({"type": "player_join", "player": player_data}, exclude=ws)
    try:
        async for msg in ws:
            if msg.type == web.WSMsgType.TEXT:
                try:
                    await handle_player_message(ws, json.loads(msg.data))
                except Exception as e:
                    print("Msg error:", e)
    finally:
        left = players.pop(ws, None)
        if left:
            vehicles.pop(left["id"], None)
            await broadcast({"type": "player_leave", "id": left["id"]})
        if not players:
            save_world_to_disk()
    return ws

async def index_handler(request):
    return web.FileResponse("index.html")

async def on_startup(app):
    load_world_from_disk()
    app["bg_task"] = asyncio.create_task(engine_loop())

async def on_cleanup(app):
    save_world_to_disk()
    app["bg_task"].cancel()

app = web.Application(client_max_size=16 * 1024 * 1024)
app.on_startup.append(on_startup)
app.on_cleanup.append(on_cleanup)
app.router.add_get("/", index_handler)
app.router.add_get("/ws", websocket_handler)

port = int(os.environ.get("PORT", 10000))
web.run_app(app, host="0.0.0.0", port=port)
