import asyncio
import json
import math
import os
import random
from aiohttp import web

from world_gen import DIRS_6, DIR_ORDER, world_mods, key_str, get_block, set_block, save_world_to_disk, load_world_from_disk
from mechanics import vehicles, elevators, bearings, magnets, get_slime_structure, step_mechanics, step_pistons
from mobs_fishing import mobs, fireballs, bobbers, wild_fish, spawn_mob, cast_bobber, step_mobs, step_fishing
from fishing_data import GEAR_DB

players = {}
ship_harpoon_cd = {}

RACES = {
    "human":  {"name": "Человек", "hp": 100, "speed": 1.0,  "jump": 1.0,  "scale": 1.0},
    "elf":    {"name": "Эльф",    "hp": 85,  "speed": 1.32, "jump": 1.25, "scale": 0.96},
    "cyborg": {"name": "Киборг",  "hp": 150, "speed": 1.12, "jump": 1.1,  "scale": 1.04},
    "golem":  {"name": "Голем",   "hp": 220, "speed": 0.85, "jump": 0.9,  "scale": 1.28},
}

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

        await step_mechanics(dt, broadcast, mobs)

        if piston_t >= 0.7:
            piston_t = 0.0
            await step_pistons(broadcast)

        await step_mobs(dt, players, broadcast)
        await step_fishing(dt, players, broadcast)

        if mob_net_t >= 0.1 and (mobs or fireballs or bobbers or wild_fish):
            mob_net_t = 0.0
            await broadcast({
                "type": "mobs",
                "mobs": mobs,
                "fireballs": fireballs,
                "bobbers": bobbers,
                "wild_fish": wild_fish
            })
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
    elif mtype == "respawn":
        p["hp"] = p["maxHp"]
        p["x"], p["y"], p["z"] = 0.0, 18.0, 0.0
        await broadcast({"type": "player_update", "player": p, "respawned": True})
    elif mtype == "move":
        p.update({
            "x": float(data.get("x", p["x"])),
            "y": float(data.get("y", p["y"])),
            "z": float(data.get("z", p["z"])),
            "yaw": float(data.get("yaw", p["yaw"])),
            "pitch": float(data.get("pitch", p["pitch"]))
        })
        await broadcast({
            "type": "player_move", "id": pid,
            "x": p["x"], "y": p["y"], "z": p["z"],
            "yaw": p["yaw"], "pitch": p["pitch"],
            "flying": bool(data.get("flying")),
            "holdingSword": bool(data.get("holdingSword")),
            "swing": bool(data.get("swing"))
        }, exclude=ws)
    elif mtype == "place_block":
        bx, by, bz = int(data["x"]), int(data["y"]), int(data["z"])
        if get_block(bx, by, bz) is not None:
            return
        btype = str(data.get("block", "stone"))
        bdir = str(data.get("dir", "N"))
        if bdir not in DIR_ORDER:
            bdir = "N"
        set_block(bx, by, bz, {"type": btype, "dir": bdir})
        await broadcast({"type": "block_set", "x": bx, "y": by, "z": bz, "block": btype, "dir": bdir})
    elif mtype == "break_block":
        bx, by, bz = int(data["x"]), int(data["y"]), int(data["z"])
        set_block(bx, by, bz, None)
        ek = key_str(bx, by, bz)
        elevators.pop(ek, None)
        bearings.pop(ek, None)
        magnets.pop(ek, None)
        await broadcast({"type": "block_remove", "x": bx, "y": by, "z": bz})
    elif mtype == "cast_bobber":
        gear_id = str(data.get("gear", "wooden_rod"))
        cast_bobber(pid, p, gear_id, float(data.get("dx", 0)), float(data.get("dy", 0)), float(data.get("dz", -1)))
    elif mtype == "fish_result":
        bob = bobbers.pop(pid, None)
        if data.get("success") and bob and bob.get("hooked"):
            caught = bob["hooked"]
            await ws.send_str(json.dumps({"type": "fish_caught", "catch": caught}))
            f_name = caught["fish"]["name"]
            mut_name = caught["mutation"]["name"]
            prefix = f"{mut_name} " if mut_name else ""
            await broadcast({"type": "chat", "name": "🎣 Улов", "race": p["name"], "text": f"Вытянул: {prefix}{f_name} ({caught['weight']} кг)!"})
    elif mtype == "eat_fish":
        heal = max(5, min(200, int(data.get("heal", 20))))
        dmg = int(data.get("damage", 0))
        if dmg > 0:
            p["hp"] = max(1, p["hp"] - dmg)
        else:
            p["hp"] = min(p["maxHp"], p["hp"] + heal)
        await broadcast({"type": "player_update", "player": p})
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
            vehicles[pid] = {"seat": (bx, by, bz), "dx": 0, "dy": 0, "dz": 0, "turn": 0, "prog": 0.0}
            await ws.send_str(json.dumps({"type": "driving", "active": True, "seat": [bx, by, bz]}))
        elif b["type"] == "lift":
            ek = key_str(bx, by, bz)
            if ek not in elevators:
                elevators[ek] = {"dir": -1 if data.get("down") else 1, "moved": 0, "prog": 0.0}
        elif b["type"] == "bearing":
            bk = key_str(bx, by, bz)
            if bk in bearings:
                bearings[bk]["active"] = not bearings[bk].get("active", True)
            else:
                bearings[bk] = {"angle": 0.0, "active": True}
        elif b["type"] == "magnet":
            mk = key_str(bx, by, bz)
            cur = magnets.get(mk)
            if cur is None:
                magnets[mk] = "pull"
                await ws.send_str('{"type":"toast","text":"🔵 Магнит: ПРИТЯЖЕНИЕ"}')
            elif cur == "pull":
                magnets[mk] = "push"
                await ws.send_str('{"type":"toast","text":"🔴 Магнит: ОТТАЛКИВАНИЕ"}')
            else:
                magnets.pop(mk, None)
                await ws.send_str('{"type":"toast","text":"⚪ Магнит выключен"}')
        elif b["type"] == "drill":
            ddx, ddy, ddz = DIRS_6.get(b.get("dir", "N"), (0, 0, -1))
            tx, ty, tz = bx + ddx, by + ddy, bz + ddz
            set_block(tx, ty, tz, None)
            await broadcast({"type": "block_remove", "x": tx, "y": ty, "z": tz})
        elif b["type"] == "ship_harpoon":
            now = asyncio.get_event_loop().time()
            hk = key_str(bx, by, bz)
            if now - ship_harpoon_cd.get(hk, 0) < 8.0:
                await ws.send_str('{"type":"toast","text":"⏳ Корабельный гарпун перезаряжается (8 сек)"}')
                return
            ship_harpoon_cd[hk] = now
            ddx, ddy, ddz = DIRS_6.get(b.get("dir", "N"), (0, 0, -1))
            await ws.send_str('{"type":"toast","text":"🔱 ВЫСТРЕЛ КОРАБЕЛЬНОГО ГАРПУНА (-120 HP)!"}')
            for mid, m in list(mobs.items()):
                if math.dist((bx + ddx * 8, by + ddy * 8, bz + ddz * 8), (m["x"], m["y"], m["z"])) < 10.0:
                    m["hp"] -= 120
                    if m["hp"] <= 0:
                        mobs.pop(mid, None)
    elif mtype == "drive_input" and pid in vehicles:
        vehicles[pid]["dx"] = max(-1, min(1, int(data.get("dx", 0))))
        vehicles[pid]["dy"] = max(-1, min(1, int(data.get("dy", 0))))
        vehicles[pid]["dz"] = max(-1, min(1, int(data.get("dz", 0))))
        vehicles[pid]["turn"] = max(-1, min(1, int(data.get("turn", 0))))
    elif mtype == "spawn_mob":
        spawn_mob(data.get("mob", "blaze2"), data["x"], data["y"], data["z"])
        await broadcast({"type": "mobs", "mobs": mobs, "fireballs": fireballs})
    elif mtype == "attack":
        tx, ty, tz = float(data["x"]), float(data["y"]), float(data["z"])
        dmg = int(data.get("damage", 25))
        for mid, m in list(mobs.items()):
            if math.dist((tx, ty, tz), (m["x"], m["y"], m["z"])) < 3.2:
                m["hp"] -= dmg
                if m["hp"] <= 0:
                    mobs.pop(mid, None)
                await broadcast({"type": "mobs", "mobs": mobs, "fireballs": fireballs})
        for op in list(players.values()):
            if op["id"] != pid and math.dist((tx, ty, tz), (op["x"], op["y"] + 0.9, op["z"])) < 3.0:
                op["hp"] = max(0, op["hp"] - dmg)
                resp = False
                if op["hp"] == 0:
                    op["hp"] = op["maxHp"]
                    op["x"], op["y"], op["z"] = 0.0, 18.0, 0.0
                    resp = True
                await broadcast({"type": "player_update", "player": op, "respawned": resp})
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
        "appearance": {}, "x": 0.0, "y": 18.0, "z": 0.0, "yaw": 0.0, "pitch": 0.0,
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
        bobbers.pop(pid, None)
        if left:
            vehicles.pop(left["id"], None)
            await broadcast({"type": "player_leave", "id": left["id"]})
        if not players:
            save_world_to_disk()
    return ws

async def file_handler(request):
    fname = request.match_info.get("name", "index.html")
    if fname in ("index.html", "blocks.js", "character.js", "game.js") and os.path.exists(fname):
        return web.FileResponse(fname)
    return web.Response(status=404, text="Not found")

async def on_startup(app):
    load_world_from_disk()
    app["bg_task"] = asyncio.create_task(engine_loop())

async def on_cleanup(app):
    save_world_to_disk()
    app["bg_task"].cancel()

app = web.Application(client_max_size=16 * 1024 * 1024)
app.on_startup.append(on_startup)
app.on_cleanup.append(on_cleanup)
app.router.add_get("/", lambda req: web.FileResponse("index.html"))
app.router.add_get("/ws", websocket_handler)
app.router.add_get("/{name}", file_handler)

port = int(os.environ.get("PORT", 10000))
web.run_app(app, host="0.0.0.0", port=port)
