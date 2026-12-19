"""Builds index.html and js/samples.js from the files in this folder.  Run:  python build.py"""
import json, pathlib
root = pathlib.Path(__file__).parent
samples = [("Maths formulas", "en-US", "maths-formulas.csv"), ("Python basics", "en-US", "python-basics.csv"), ("English to Urdu", "ur-PK", "english-urdu.csv")]
js = "\"use strict\";\n/* Sample decks. Generated from the CSV files in data/ by build.py. */\nconst SAMPLES = " + json.dumps(
    [{"name": n, "lang": l, "csv": (root / "data" / f).read_text(encoding="utf-8")} for n, l, f in samples], ensure_ascii=False, indent=1) + ";\n"
(root / "js" / "samples.js").write_text(js, encoding="utf-8")
order = ["util", "scheduler", "csv", "store", "decks", "session", "stats", "samples", "views", "main"]
tags = "\n".join(f'<script src="js/{n}.js"></script>' for n in order)
html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Recall: spaced repetition flashcards</title>
<meta name="description" content="Flashcards that show each card again just before you forget it. Works offline, supports Urdu and English.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Figtree:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/style.css">
<script>try{{var t=localStorage.getItem("recall:theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
</head>
<body>
<div class="wrap">
<header class="top"><a class="logo" href="#/">Re<span>call</span></a>
<nav class="nav" aria-label="Main"><a href="#/" data-r="home" aria-current="true">Decks</a><a href="#/stats" data-r="stats" aria-current="false">Stats</a></nav>
<button class="btn sm" id="tg" type="button" aria-label="Switch light and dark theme">Theme</button></header>
<main id="app"></main>
</div>
<div class="toast" id="toast" role="status"></div>
{tags}
</body>
</html>
"""
(root / "index.html").write_text(html, encoding="utf-8")
print("built index.html and js/samples.js")
