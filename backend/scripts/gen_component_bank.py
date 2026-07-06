import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from data.component_library import COMPONENT_LIBRARY, CATEGORIAS

lines = ["# COMPONENT BANK — HTML Creative Builder", "", f"Total: {len(COMPONENT_LIBRARY)} componentes em {len(CATEGORIAS)} categorias", ""]

cats = {}
for c in COMPONENT_LIBRARY:
    cats.setdefault(c["categoria"], []).append(c)

for cat_name, cat_desc in sorted(CATEGORIAS.items()):
    comps = cats.get(cat_name, [])
    if not comps:
        continue
    lines.append(f"## {cat_name}")
    lines.append(cat_desc)
    lines.append("")
    for i, c in enumerate(comps, 1):
        lines.append(f"### {i}. {c['nome']}")
        lines.append(c["descricao"])
        if c.get("dica"):
            lines.append(f"**Dica:** {c['dica']}")
        tags = c.get("tags", [])
        if tags:
            lines.append(f"**Tags:** {', '.join(tags)}")
        if c.get("elementos"):
            lines.append("```json")
            lines.append(json.dumps(c["elementos"], ensure_ascii=False, indent=2))
            lines.append("```")
        lines.append("")
    lines.append("")

with open(os.path.join(os.path.dirname(__file__), "..", "data", "COMPONENT_BANK.md"), "w") as f:
    f.write("\n".join(lines))
print(f"Generated {len(lines)} lines")
