# Farzii Partner UI

The rider app and the kitchen app for Farzii, a food delivery service. Plain HTML, CSS and JavaScript, with nothing to install or build.

This is the interface only. It runs on made-up orders kept in your browser, so there is no server, no login and no real data in this repository.

![The rider app and the kitchen app side by side](docs/both.png)

## Run it

```bash
git clone https://github.com/ishan-one8/farzii-partner-ui.git
cd farzii-partner-ui
python3 -m http.server 8000
```

Open http://localhost:8000. Any other static server works too. Opening the file directly does not, because browsers block JavaScript modules there.

| Page | Shows |
| --- | --- |
| `/` | Both phones side by side, sharing the same orders |
| `/app.html?as=rider` | Only the rider app, full screen |
| `/app.html?as=kitchen` | Only the kitchen app, with three columns on a tablet |

## Rider

| Orders | Pick up | Deliver |
| --- | --- | --- |
| ![New orders](docs/orders.png) | ![Pickup location](docs/pickup.png) | ![Delivery location](docs/deliver.png) |

1. Slide to accept an order.
2. The app shows the pickup location and the order code.
3. Slide to receive the package.
4. The app shows the delivery location and the cash to collect.
5. Enter the customer's 4-digit code to finish. On the `/` page, that code appears under the phones.

## Kitchen

| New | Cooking | Ready |
| --- | --- | --- |
| ![New orders](docs/new.png) | ![Cooking](docs/cook.png) | ![Ready](docs/ready.png) |

Accept an order, tick off dishes while cooking, then mark the food ready. The kitchen and the rider see the same order code, so the right bag goes to the right rider.

## Files

| File | What it does |
| --- | --- |
| `partner.js` | Rider screens and the frame both apps share |
| `kitchen.js` | Kitchen screens |
| `guide.js` | The "How codes work" guide |
| `map.js` | The map and the route |
| `theme.js` | Colours, the scooter and the awning |
| `feel.js`, `chime.js` | Slides, keypad, vibration and tap sounds |
| `partner.css`, `base.css` | All styling |
| `app.js` | Starts one app, handles taps and refreshes every 6 seconds |
| `sample-api.js` | The made-up orders. Replace this to use a real server |

## Connect a real server

`app.js` calls `api(role, path, body, method)` for everything. Replace the import from `sample-api.js` with a function that takes the same arguments, calls your server and returns the JSON reply. `sample-api.js` shows the shape of each reply. `index.html` also uses that file for its sample buttons, so it stays a preview page.

## Credits

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, © [OpenMapTiles](https://openmaptiles.org), served by [OpenFreeMap](https://openfreemap.org). The Outfit and Geist fonts are under the SIL Open Font License, included in `media`.
