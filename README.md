# Farzii UI

The customer, rider and kitchen apps for Farzii, a food delivery service. Plain HTML, CSS and JavaScript, with nothing to install or build.

This is the interface only. It runs on made-up orders kept in your browser, so there is no server, no login and no real data in this repository.

![The customer, rider and kitchen apps side by side](docs/all.png)

## Run it

```bash
git clone https://github.com/ishan-one8/farzii-partner-ui.git
cd farzii-partner-ui
python3 -m http.server 8000
```

Open http://localhost:8000. Any other static server works too. Opening the file directly does not, because browsers block JavaScript modules there.

| Page | Shows |
| --- | --- |
| `/` | All three phones side by side, sharing the same orders |
| `/customer/` | Only the customer app, full screen |
| `/app.html?as=rider` | Only the rider app, full screen |
| `/app.html?as=kitchen` | Only the kitchen app, with three columns on a tablet |

## Customer

| Home | See all | Track order |
| --- | --- | --- |
| ![Home](docs/home.png) | ![All food categories](docs/categories.png) | ![Track order](docs/track.png) |

- Swipe through full-width offers. The 3,000-step breakfast offer demonstrates the design only. It does not collect activity data or issue rewards.
- Tap **See all** or swipe past the last banner to open all categories.
- **Pick for me** suggests a dish. **Order again** rebuilds a past basket at current prices.
- The scooter appears when you add a dish. Slide it to place a sample order.
- Use **Track** to follow a live order. Reduced motion turns off autoplay and transitions.

Order from Udupi Corner to see it arrive in the kitchen and rider apps. The other kitchens accept and cook on their own, then wait for the rider.

## Rider

| Orders | Pick up | Deliver |
| --- | --- | --- |
| ![New orders](docs/orders.png) | ![Pickup location](docs/pickup.png) | ![Delivery location](docs/deliver.png) |

1. Slide to accept an order.
2. The app shows the pickup location and the order code.
3. Slide to receive the package.
4. The app shows the delivery location and the cash to collect.
5. Enter the customer's 4-digit code to finish. On the `/` page, that code appears under the phones, and in the customer app for its own orders.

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
| `sample-api.js`, `sample-menu.js` | The made-up orders and menus. Replace these to use a real server |
| `customer/app.js` | Customer screens |
| `customer/shop.js`, `customer/clay.js` | Home offers, the 3D characters and the cart |
| `customer/road.js`, `customer/door.js` | Tracking and the address map |
