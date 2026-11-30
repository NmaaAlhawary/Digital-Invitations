# Digital Invitations

Shop site + interactive invitation designs (static, no build step).

- Run: `python3 -m http.server 5213` → http://localhost:5213 (shop)
- **Shop settings** (brand, WhatsApp for orders, prices): `shop/settings.js`
- **Catalogue** (names, occasion, tags): `shop/designs.js`; thumbnails in `shop/thumbs/` (regenerate after changing a design's intro).
- Orders are sent as a WhatsApp message to `SHOP.whatsapp`.

## Making an order
Copy a design folder (e.g. `designs/classic-envelope` → `designs/ahmad-sara`) and edit its `config.js`:
names, date, schedule, venue, RSVP WhatsApp, optional `music: 'song.mp3'`.
Guest link: `?to=Name` · skip intro: `?open` · colours: `vars: { '--accent': '#...' }`.

## Designs (17)
wedding: garden-gate, olive-lace, classic-envelope, velvet-stage, blooming-arch, save-the-date · henna: arabesque-door ·
engagement: ring-box, fireworks-night · graduation: diploma-scroll, storybook · birthday: gift-box, birthday-times, disco-night ·
baby: cloud-dream, cloud-dream-pink · iftar: lantern-night

Config keys: `occasion` (wedding/engagement/henna/graduation/birthday/baby/iftar/savedate), couple = `groom/bride(+Ar)`, one person = `people/peopleAr`, `subtitle`, `labels`, `verse: false`, `confetti`, `vars`.
