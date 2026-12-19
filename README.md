# CS2 Cases — сайт сервера

Статический сайт паблика CS2 с кейсами и серверным инвентарём. Хостится на GitHub Pages.

- `index.html`, `assets/` — страница, стили, скрипт.
- `data/cases.json` — кейсы, шансы и картинки. Генерируется из конфига сервера: `python -I scripts/export-site-data.py` в репозитории сервера.
- IP сервера и ссылка на Discord задаются в начале `assets/app.js` (объект `SITE`).

Картинки предметов: каталог [cs2-WeaponPaints](https://github.com/Nereziel/cs2-WeaponPaints). Фан-сервер, не связан с Valve.
