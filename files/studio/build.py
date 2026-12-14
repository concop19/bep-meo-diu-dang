"""Build the portable studio HTML with Python's standard library."""
import json
import re
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT.parent / "dailymate_m_o_lineless_2d_studio.html"
FURNITURE = ("fridge", "medicine", "chair", "table", "fruit")


def read(path):
    return (ROOT / path).read_text(encoding="utf-8").strip()


def data(path):
    return json.loads(read(path))


def svg_body(path):
    svg = read(path)
    ElementTree.fromstring(svg)
    return re.sub(r">\s+<", "><", svg.split(">", 1)[1].rsplit("</svg>", 1)[0].strip())


def declaration(name, value):
    payload = json.dumps(value, ensure_ascii=False).replace("</", r"<\/")
    return f"const {name} = {payload};"


def build():
    tabs = data("cat/tabs.json")
    collection = {key: data(f"kitchen/{key}/catalog.json") for key in FURNITURE}
    collection["outfit"] = data("cat/outfits/catalog.json")
    for key in ("floor", "wall", "frame"):
        collection[key] = data(f"colors/{key}.json")
    for key, items in collection.items():
        if len({item["id"] for item in items}) != len(items):
            raise ValueError(f"Duplicate ID in {key}")

    wardrobe = {}
    for folder, items in (
        ("outfits", collection["outfit"] + [{"id": "royal"}]),
        ("headwear", tabs["headwear"] + [{"id": "straw_hat"}, {"id": "strawberry_hat"}]),
        ("props", tabs["prop"] + [{"id": "basket"}, {"id": "bowl_chopsticks"}]),
    ):
        wardrobe[folder] = {
            item["id"]: svg_body(f"cat/{folder}/{item['id']}.svg")
            for item in items if item["id"] != "none"
        }

    scene = read("kitchen/scene.svg")
    if scene.count("<!-- CAT -->") != 1:
        raise ValueError("Expected one cat slot in kitchen/scene.svg")
    cat = read("cat/cat.svg").split(">", 1)[1].rsplit("</svg>", 1)[0]
    scene = scene.replace("<!-- CAT -->", cat)
    ElementTree.fromstring(scene)
    modules = [
        "primitives", "state", "cat/face", "cat/wardrobe", "cat/animation",
        "ui/controls", "scenes", "kitchen/effects",
        *(f"kitchen/{key}/draw" for key in FURNITURE), "ui/collection", "main",
    ]
    scripts = [declaration("CATALOG", tabs), declaration("collection", collection),
               declaration("wardrobe", wardrobe)]
    scripts.extend(f"// {name}.js\n{read(name + '.js')}" for name in modules)
    html = read("layout.html").replace("{{styles}}", read("ui/studio.css") + "\n" + read("colors/cat.css"))
    html = html.replace("{{scene}}", scene).replace("{{scripts}}", "\n\n".join(scripts))
    OUTPUT.write_text(html + "\n", encoding="utf-8")
    print(OUTPUT)


if __name__ == "__main__":
    build()
