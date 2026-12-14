import random

RARITY_WEIGHTS = {
    "common": 42,
    "uncommon": 26,
    "rare": 15,
    "legendary": 8,
    "mythic": 4.5,
    "secret": 2.2,
    "exotic": 1.5,
    "apex": 0.8
}

MUTATIONS = [
    {"id": "normal", "name": "", "mult": 1.0, "color": "#f8fafc"},
    {"id": "neon", "name": "Неоновый", "mult": 1.6, "color": "#22d3ee"},
    {"id": "ghostly", "name": "Призрачный", "mult": 2.0, "color": "#c084fc"},
    {"id": "skeletal", "name": "Костяной", "mult": 2.2, "color": "#e2e8f0"},
    {"id": "eternity", "name": "Заражённый Вечностью", "mult": 3.5, "color": "#a855f7"},
    {"id": "molten", "name": "Расплавленный", "mult": 2.5, "color": "#f97316"},
]

FISH_DB = [
    {"id": "void_krill", "name": "Пустотный криль", "biome": "void", "rarity": "common", "hp": 0, "size": [0.3, 0.2, 0.4], "mech": []},
    {"id": "ghost_bleak", "name": "Призрачная уклейка", "biome": "void", "rarity": "common", "hp": 0, "size": [0.4, 0.3, 0.6], "mech": []},
    {"id": "shard_crucian", "name": "Осколочный карась", "biome": "void", "rarity": "common", "hp": 0, "size": [0.6, 0.5, 0.8], "mech": []},
    {"id": "faceless_gudgeon", "name": "Безликий пескарь", "biome": "void", "rarity": "uncommon", "hp": 0, "size": [0.5, 0.4, 0.9], "mech": []},
    {"id": "bone_roach", "name": "Костяная плотва", "biome": "void", "rarity": "uncommon", "hp": 0, "size": [0.5, 0.4, 0.8], "mech": []},
    {"id": "star_ray", "name": "Звездный скат", "biome": "void", "rarity": "rare", "hp": 0, "size": [1.5, 0.3, 1.5], "mech": []},
    {"id": "void_eel", "name": "Пустотный угорь", "biome": "void", "rarity": "rare", "hp": 0, "size": [0.4, 0.4, 2.5], "mech": []},
    {"id": "gravity_puffer", "name": "Гравитационная фугу", "biome": "void", "rarity": "rare", "hp": 0, "size": [0.8, 0.8, 0.8], "mech": ["knockup_on_catch"]},
    {"id": "phantom_angler", "name": "Фантомный удильщик", "biome": "void", "rarity": "legendary", "hp": 0, "size": [1.2, 1.2, 1.5], "mech": ["lure_aura"]},
    {"id": "astral_sturgeon", "name": "Астральный осетр", "biome": "void", "rarity": "legendary", "hp": 0, "size": [1.0, 1.0, 3.0], "mech": []},
    {"id": "chrono_carp", "name": "Хроно-карп", "biome": "void", "rarity": "legendary", "hp": 0, "size": [1.0, 0.8, 1.4], "mech": ["locked_minus_progress"]},
    {"id": "spark_devourer", "name": "Пожиратель искр", "biome": "void", "rarity": "mythic", "hp": 0, "size": [1.5, 1.5, 2.2], "mech": ["bite_control_loss"]},
    {"id": "void_skeleton_whale", "name": "Пустотный скелет синего кита", "biome": "void", "rarity": "mythic", "hp": 500, "size": [6.0, 3.0, 2.0], "mech": ["ridable"]},
    {"id": "abyssal_leviathan", "name": "Бездонный левиафан", "biome": "void", "rarity": "mythic", "hp": 400, "size": [4.0, 4.0, 12.0], "mech": ["minus_progress"]},
    {"id": "void_worm", "name": "Червь пустоты", "biome": "void", "rarity": "secret", "hp": 500, "size": [10.0, 10.0, 60.0], "mech": ["minus_progress"]},
    {"id": "ghost_nessie", "name": "Призрачный Несси", "biome": "void", "rarity": "exotic", "hp": 0, "size": [4.0, 6.0, 10.0], "mech": ["locked_minus_progress"]},
    {"id": "bone_nessie", "name": "Костяной Несси", "biome": "void", "rarity": "exotic", "hp": 0, "size": [4.0, 6.0, 10.0], "mech": ["minus_true_progress"]},
    {"id": "styx_angler", "name": "Стикс англер", "biome": "void", "rarity": "exotic", "hp": 0, "size": [9.0, 12.0, 9.0], "mech": ["minus_true_progress", "bite_control_loss"]},
    {"id": "ancient_void_worm", "name": "Древний червь пустоты", "biome": "void", "rarity": "apex", "hp": 5000, "size": [20.0, 20.0, 120.0], "mech": ["locked_minus_progress", "minus_true_progress", "harpoon_only", "nuke_wipe_trigger"]},
    {"id": "phantom_ancient_void_worm", "name": "Фантом Древнего червя", "biome": "void", "rarity": "apex", "hp": 999999, "size": [25.0, 25.0, 140.0], "mech": ["instant_kill_area"]},
    {"id": "cube_crucian", "name": "Карась-кубик", "biome": "freshwater", "rarity": "common", "hp": 0, "size": [0.5, 0.5, 0.6], "mech": []},
    {"id": "river_perch", "name": "Речной окунь", "biome": "freshwater", "rarity": "common", "hp": 0, "size": [0.4, 0.5, 0.8], "mech": []},
    {"id": "swamp_rotan", "name": "Болотный ротан", "biome": "freshwater", "rarity": "common", "hp": 0, "size": [0.4, 0.4, 0.6], "mech": []},
    {"id": "roach", "name": "Плотва", "biome": "freshwater", "rarity": "common", "hp": 0, "size": [0.3, 0.4, 0.7], "mech": []},
    {"id": "driller_gudgeon", "name": "Пескарь-бурильщик", "biome": "freshwater", "rarity": "uncommon", "hp": 0, "size": [0.3, 0.3, 0.8], "mech": []},
    {"id": "mirror_carp", "name": "Зеркальный карп", "biome": "freshwater", "rarity": "uncommon", "hp": 0, "size": [0.7, 0.8, 1.3], "mech": []},
    {"id": "tiger_ruffe", "name": "Тигровый ерш", "biome": "freshwater", "rarity": "uncommon", "hp": 0, "size": [0.4, 0.4, 0.6], "mech": ["damage_on_catch"]},
    {"id": "brook_trout", "name": "Ручьевая форель", "biome": "freshwater", "rarity": "rare", "hp": 0, "size": [0.5, 0.6, 1.1], "mech": []},
    {"id": "trap_pike", "name": "Щука-капкан", "biome": "freshwater", "rarity": "rare", "hp": 0, "size": [0.6, 0.6, 2.0], "mech": ["bite_control_loss"]},
    {"id": "electric_eel", "name": "Электрический угорь", "biome": "freshwater", "rarity": "rare", "hp": 0, "size": [0.4, 0.4, 2.2], "mech": ["bite_control_loss"]},
    {"id": "chameleon_tench", "name": "Линь-хамелеон", "biome": "freshwater", "rarity": "rare", "hp": 0, "size": [0.6, 0.7, 1.1], "mech": []},
    {"id": "two_headed_catfish", "name": "Двухголовый сом", "biome": "freshwater", "rarity": "legendary", "hp": 0, "size": [1.5, 1.0, 2.8], "mech": ["minus_progress"]},
    {"id": "crystal_grayling", "name": "Кристальный хариус", "biome": "freshwater", "rarity": "legendary", "hp": 0, "size": [0.5, 0.7, 1.2], "mech": []},
    {"id": "tsar_sturgeon", "name": "Царь-осетр", "biome": "freshwater", "rarity": "legendary", "hp": 0, "size": [1.2, 1.2, 3.5], "mech": ["minus_progress"]},
    {"id": "alligator_gar", "name": "Аллигаторова щука", "biome": "freshwater", "rarity": "mythic", "hp": 300, "size": [1.0, 1.0, 3.2], "mech": ["bite_control_loss"]},
    {"id": "river_tiger_taimen", "name": "Речной тигр (Таймень)", "biome": "freshwater", "rarity": "mythic", "hp": 0, "size": [1.1, 1.2, 2.8], "mech": ["minus_progress"]},
    {"id": "ancient_paddlefish", "name": "Древний веслонос", "biome": "freshwater", "rarity": "secret", "hp": 0, "size": [1.5, 1.5, 4.0], "mech": ["locked_minus_progress"]},
    {"id": "lake_behemoth", "name": "Озерный бегемот", "biome": "freshwater", "rarity": "exotic", "hp": 400, "size": [4.0, 2.0, 2.0], "mech": ["locked_minus_progress"]},
    {"id": "wish_goldfish", "name": "Золотая рыбка-желание", "biome": "freshwater", "rarity": "exotic", "hp": 0, "size": [0.3, 0.3, 0.4], "mech": ["random_rare_loot"]},
    {"id": "waterfall_spirit", "name": "Дух Водопада", "biome": "freshwater", "rarity": "apex", "hp": 1500, "size": [6.0, 6.0, 12.0], "mech": ["locked_minus_progress", "minus_true_progress"]},
    {"id": "pixel_cod", "name": "Пиксельная треска", "biome": "saltwater", "rarity": "common", "hp": 0, "size": [0.5, 0.6, 1.1], "mech": []},
    {"id": "clownfish", "name": "Рыба-клоун", "biome": "saltwater", "rarity": "common", "hp": 0, "size": [0.3, 0.3, 0.4], "mech": []},
    {"id": "sea_urchin", "name": "Морской еж-шар", "biome": "saltwater", "rarity": "common", "hp": 0, "size": [0.4, 0.4, 0.4], "mech": ["damage_on_eat"]},
    {"id": "torpedo_mackerel", "name": "Скумбрия-торпеда", "biome": "saltwater", "rarity": "uncommon", "hp": 0, "size": [0.4, 0.4, 1.0], "mech": []},
    {"id": "butterflyfish", "name": "Рыба-бабочка", "biome": "saltwater", "rarity": "uncommon", "hp": 0, "size": [0.2, 0.5, 0.5], "mech": []},
    {"id": "carpet_flounder", "name": "Камбала-коврик", "biome": "saltwater", "rarity": "uncommon", "hp": 0, "size": [1.0, 0.1, 1.2], "mech": []},
    {"id": "pipe_moray", "name": "Мурена-труба", "biome": "saltwater", "rarity": "rare", "hp": 0, "size": [0.5, 0.5, 2.5], "mech": ["bite_control_loss"]},
    {"id": "pufferfish", "name": "Рыба-фугу", "biome": "saltwater", "rarity": "rare", "hp": 0, "size": [0.7, 0.7, 0.7], "mech": []},
    {"id": "fan_lionfish", "name": "Крылатка-веер", "biome": "saltwater", "rarity": "rare", "hp": 0, "size": [0.8, 0.8, 0.9], "mech": []},
    {"id": "swordfish", "name": "Рыба-меч", "biome": "saltwater", "rarity": "legendary", "hp": 0, "size": [0.8, 1.0, 3.5], "mech": ["weapon_item"]},
    {"id": "hammerhead_shark", "name": "Акула-молот", "biome": "saltwater", "rarity": "legendary", "hp": 250, "size": [1.8, 1.5, 4.0], "mech": ["bite_control_loss"]},
    {"id": "manta_ray", "name": "Скат-манта", "biome": "saltwater", "rarity": "legendary", "hp": 0, "size": [4.0, 0.5, 3.5], "mech": ["glider_item"]},
    {"id": "bluefin_tuna", "name": "Синеперый тунец", "biome": "saltwater", "rarity": "mythic", "hp": 0, "size": [1.5, 1.5, 3.2], "mech": ["locked_minus_progress"]},
    {"id": "tiger_shark", "name": "Тигровая акула", "biome": "saltwater", "rarity": "mythic", "hp": 500, "size": [2.0, 1.8, 4.5], "mech": ["bite_control_loss"]},
    {"id": "mola_mola", "name": "Рыба-луна", "biome": "saltwater", "rarity": "mythic", "hp": 0, "size": [0.8, 3.5, 3.0], "mech": ["minus_progress"]},
    {"id": "oarfish", "name": "Сельдяной король", "biome": "saltwater", "rarity": "secret", "hp": 0, "size": [0.8, 1.5, 15.0], "mech": ["locked_minus_progress"]},
    {"id": "coelacanth", "name": "Латимерия", "biome": "saltwater", "rarity": "exotic", "hp": 0, "size": [1.2, 1.2, 2.5], "mech": ["minus_true_progress"]},
    {"id": "ghost_megalodon", "name": "Мегалодон-призрак", "biome": "saltwater", "rarity": "exotic", "hp": 1500, "size": [5.0, 4.0, 12.0], "mech": ["harpoon_only", "bite_control_loss"]},
    {"id": "kraken_squid", "name": "Кракен-кальмар", "biome": "saltwater", "rarity": "exotic", "hp": 1200, "size": [8.0, 8.0, 10.0], "mech": ["minus_true_progress"]},
    {"id": "abyss_leviathan_king", "name": "Левиафан Бездны", "biome": "saltwater", "rarity": "apex", "hp": 4000, "size": [10.0, 10.0, 20.0], "mech": ["locked_minus_progress", "minus_true_progress"]},
    {"id": "coal_gudgeon", "name": "Угольный пескарь", "biome": "lava", "rarity": "common", "hp": 0, "size": [0.4, 0.4, 0.7], "mech": []},
    {"id": "ash_roach", "name": "Пепельная плотва", "biome": "lava", "rarity": "common", "hp": 0, "size": [0.4, 0.4, 0.8], "mech": []},
    {"id": "magma_crucian", "name": "Магмовый карась", "biome": "lava", "rarity": "uncommon", "hp": 0, "size": [0.6, 0.6, 0.8], "mech": []},
    {"id": "obsidian_perch", "name": "Обсидиановый окунь", "biome": "lava", "rarity": "uncommon", "hp": 0, "size": [0.6, 0.7, 1.0], "mech": ["minus_progress"]},
    {"id": "fire_lionfish", "name": "Огненная крылатка", "biome": "lava", "rarity": "rare", "hp": 0, "size": [0.9, 0.9, 1.0], "mech": []},
    {"id": "sulfur_eel", "name": "Серный угорь", "biome": "lava", "rarity": "rare", "hp": 0, "size": [0.5, 0.5, 2.4], "mech": []},
    {"id": "basalt_flounder", "name": "Базальтовая камбала", "biome": "lava", "rarity": "rare", "hp": 0, "size": [1.2, 0.2, 1.4], "mech": []},
    {"id": "pyro_puffer", "name": "Пиро-фугу", "biome": "lava", "rarity": "legendary", "hp": 0, "size": [0.8, 0.8, 0.8], "mech": ["explode_on_catch"]},
    {"id": "lava_ray", "name": "Лавовый скат", "biome": "lava", "rarity": "legendary", "hp": 0, "size": [2.5, 0.4, 2.5], "mech": []},
    {"id": "flame_swordfish", "name": "Пламенная рыба-меч", "biome": "lava", "rarity": "mythic", "hp": 0, "size": [1.0, 1.2, 3.8], "mech": ["weapon_item"]},
    {"id": "magma_angler", "name": "Магмовый удильщик", "biome": "lava", "rarity": "mythic", "hp": 0, "size": [1.8, 1.8, 2.2], "mech": ["minus_progress"]},
    {"id": "salamander_dragon", "name": "Саламандра-дракон", "biome": "lava", "rarity": "secret", "hp": 800, "size": [2.5, 2.0, 5.0], "mech": ["bite_control_loss"]},
    {"id": "phoenix_carp", "name": "Феникс-карп", "biome": "lava", "rarity": "exotic", "hp": 600, "size": [1.5, 1.5, 2.5], "mech": ["reborn_in_lava"]},
    {"id": "obsidian_leviathan", "name": "Обсидиановый Левиафан", "biome": "lava", "rarity": "exotic", "hp": 2000, "size": [6.0, 6.0, 14.0], "mech": ["armor_break_required", "locked_minus_progress"]},
    {"id": "core_overlord", "name": "Повелитель Ядра", "biome": "lava", "rarity": "apex", "hp": 5000, "size": [12.0, 12.0, 40.0], "mech": ["locked_minus_progress", "rod_overheat"]},
]

GEAR_DB = {
    "wooden_rod":      {"name": "Деревянная удочка", "type": "rod", "tier": 1, "control": 0.26, "prog": 1.0,  "dmg": 0,   "liquids": ["freshwater", "saltwater"], "special": []},
    "iron_rod":        {"name": "Железная удочка",   "type": "rod", "tier": 2, "control": 0.35, "prog": 1.25, "dmg": 0,   "liquids": ["freshwater", "saltwater"], "special": ["bite_resist"]},
    "steel_rod":       {"name": "Стальная удочка",   "type": "rod", "tier": 3, "control": 0.45, "prog": 1.5,  "dmg": 0,   "liquids": ["freshwater", "saltwater", "lava"], "special": ["bite_resist", "heatproof"]},
    "void_weaver_rod": {"name": "Удочка Пустоты",    "type": "rod", "tier": 4, "control": 0.56, "prog": 1.85, "dmg": 0,   "liquids": ["freshwater", "saltwater", "lava", "void"], "special": ["bite_resist", "heatproof", "void_stabilizer"]},
    "wooden_spear":    {"name": "Деревянное копьё",  "type": "spear", "tier": 1, "control": 0, "prog": 0, "dmg": 15,  "liquids": ["freshwater", "saltwater"], "special": ["melee_throw"]},
    "stone_spear":     {"name": "Каменное копьё",    "type": "spear", "tier": 2, "control": 0, "prog": 0, "dmg": 30,  "liquids": ["freshwater", "saltwater"], "special": ["melee_throw"]},
    "iron_spear":      {"name": "Железное копьё",    "type": "spear", "tier": 3, "control": 0, "prog": 0, "dmg": 55,  "liquids": ["freshwater", "saltwater", "void"], "special": ["melee_throw"]},
    "steel_spear":     {"name": "Стальное копьё",    "type": "spear", "tier": 4, "control": 0, "prog": 0, "dmg": 90,  "liquids": ["freshwater", "saltwater", "lava", "void"], "special": ["melee_throw", "armor_pierce"]},
    "steel_harpoon":   {"name": "Стальной гарпун",   "type": "harpoon", "tier": 3, "control": 0.42, "prog": 1.4, "dmg": 12, "liquids": ["freshwater", "saltwater", "lava", "void"], "special": ["attach_to_fish", "two_in_one_combat"]},
    "halibut_harpoon": {"name": "Халибут гарпун",    "type": "harpoon", "tier": 5, "control": 0.65, "prog": 2.2, "dmg": 35, "liquids": ["freshwater", "saltwater", "lava", "void"], "special": ["attach_to_fish", "two_in_one_combat", "phantom_barrage", "void_pierce"]},
    "ship_harpoon":    {"name": "Корабельный гарпун","type": "ship_harpoon", "tier": 4, "control": 0, "prog": 0, "dmg": 120, "liquids": ["freshwater", "saltwater", "lava", "void"], "special": ["cannon_block", "void_pierce"]},
}

def roll_fish_catch(biome, gear_id):
    pool = [f for f in FISH_DB if f["biome"] == biome]
    if not pool:
        pool = [f for f in FISH_DB if f["biome"] == "freshwater"]
    gear = GEAR_DB.get(gear_id, GEAR_DB["wooden_rod"])
    tier_luck = gear.get("tier", 1)
    weights = []
    for f in pool:
        w = RARITY_WEIGHTS.get(f["rarity"], 10)
        if f["rarity"] in ("legendary", "mythic", "secret", "exotic", "apex"):
            w *= (1.0 + (tier_luck - 1) * 0.45)
        weights.append(w)
    fish = random.choices(pool, weights=weights, k=1)[0]
    mut = random.choices(MUTATIONS, weights=[55, 16, 11, 8, 5, 5], k=1)[0]
    sz = fish["size"]
    base_kg = max(0.2, sz[0] * sz[1] * sz[2] * 14.0)
    weight_kg = round(base_kg * random.uniform(0.75, 1.45) * mut["mult"], 2)
    return {"fish": fish, "mutation": mut, "weight": weight_kg}
