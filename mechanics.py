from world_gen import DIRS_6, world_mods, key_str, get_block, set_block

vehicles = {}
elevators = {}
bearings = {}
magnets = {}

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
        if not b or b["type"] in ("grass", "dirt", "stone", "water", "lava"):
            continue
        if b["type"] == "balloon":
            has_balloon = True
        if b["type"] == "drill":
            drills.append((cx, cy, cz, b.get("dir", "N")))
        visited.add(k)
        result.append((cx, cy, cz, b))
        is_glue = (cx == sx and cy == sy and cz == sz) or (b["type"] == "slime")
        if is_glue:
            for dx, dy, dz in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
                queue.append((cx + dx, cy + dy, cz + dz))
    return result, has_balloon, drills

async def step_mechanics(dt, broadcast, mobs):
    # 1. Транспорт (Руль 1 и Руль 2.0 + Шар + Бур 1x1x1)
    for pid, v in list(vehicles.items()):
        sx, sy, sz = v["seat"]
        seat = get_block(sx, sy, sz)
        if not seat or seat["type"] not in ("seat", "seat2"):
            vehicles.pop(pid, None)
            continue
        parts, has_balloon, drills = get_slime_structure(sx, sy, sz)
        speed_mult = 1.6 if seat["type"] == "seat2" else 1.0
        dx, dy, dz = v["dx"], (v["dy"] if has_balloon else 0), v["dz"]
        keys_list = [key_str(x, y, z) for x, y, z, _ in parts]
        if dx == 0 and dy == 0 and dz == 0:
            if v["prog"] != 0:
                v["prog"] = 0
                await broadcast({"type": "veh_sync", "keys": keys_list, "ox": 0, "oy": 0, "oz": 0, "driver": pid})
            continue

        for bx, by, bz, ddir in drills:
            ddx, ddy, ddz = DIRS_6.get(ddir, (0, 0, -1))
            tx, ty, tz = bx + ddx, by + ddy, bz + ddz
            if key_str(tx, ty, tz) not in keys_list and get_block(tx, ty, tz):
                set_block(tx, ty, tz, None)
                await broadcast({"type": "block_remove", "x": tx, "y": ty, "z": tz})

        old_set = set(keys_list)
        blocked = any(get_block(x + dx, y + dy, z + dz) is not None and key_str(x + dx, y + dy, z + dz) not in old_set for x, y, z, _ in parts)
        if blocked:
            v["prog"] = 0
            await broadcast({"type": "veh_sync", "keys": keys_list, "ox": 0, "oy": 0, "oz": 0, "driver": pid})
            continue

        v["prog"] += 4.2 * speed_mult * dt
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

    # 2. Плавный Лифт (вверх на E, вниз на Shift+E)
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
        blocked = any(get_block(x, y + dy, z) is not None and key_str(x, y + dy, z) not in old_set for x, y, z, _ in parts)
        if blocked or ev["moved"] >= 8:
            elevators.pop(ekey, None)
            await broadcast({"type": "veh_sync", "keys": keys_list, "ox": 0, "oy": 0, "oz": 0})
            continue

        ev["prog"] += 2.8 * dt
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

    # 3. Подшипник и Магнит
    if bearings:
        rot_list = []
        for bkey, bd in list(bearings.items()):
            bx, by, bz = map(int, bkey.split(","))
            bb = get_block(bx, by, bz)
            if not bb or bb["type"] != "bearing":
                bearings.pop(bkey, None)
                continue
            bd["angle"] += 2.0 * dt
            parts, _, _ = get_slime_structure(bx, by, bz)
            rot_list.append({"cx": bx, "cy": by, "cz": bz, "ang": bd["angle"], "keys": [key_str(x, y, z) for x, y, z, _ in parts if (x, y, z) != (bx, by, bz)]})
        if rot_list:
            await broadcast({"type": "bearings", "list": rot_list})

    for mkey, mode in list(magnets.items()):
        mx, my, mz = map(int, mkey.split(","))
        mb = get_block(mx, my, mz)
        if not mb or mb["type"] != "magnet":
            magnets.pop(mkey, None)
            continue
        sign = 1 if mode == "pull" else -1
        for m in mobs.values():
            d = ((m["x"] - mx)**2 + (m["z"] - mz)**2) ** 0.5
            if 0.8 < d < 9.0:
                m["x"] += ((mx - m["x"]) / d) * 4.5 * dt * sign
                m["z"] += ((mz - m["z"]) / d) * 4.5 * dt * sign

async def step_pistons(broadcast):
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
