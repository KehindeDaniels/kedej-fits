# Putting the catalogue on the site

There are two ways to add pieces. Both price everything from the rate card in
**Admin → Pricing**, so a price is never typed in by hand.

| | When | Who |
|---|---|---|
| **Folder import** | Launch, or any big batch (10+ pieces) | The owner sends folders; a developer runs one command |
| **Quick add** (Admin → Products → + Quick add) | Day to day, one piece at a time — works on a phone | The owner |

---

## 1. Folder import

### What the owner sends

One folder per collection, one folder per piece inside it. Google Drive,
Dropbox, or a zip — anything that keeps the folders.

```
Kedej Fits catalogue/
  Agbada/
    cover.jpg                          ← optional: the collection's cover photo
    Royal Blue Aso-Oke - Silver/
      1.jpg
      2.jpg
      about.txt                        ← optional
    Slate Grand Agbada - Gold/
      1.jpg
  Suits/
    Cognac Three-Piece - Three-piece suit - Silver/
      1.jpg
      2.jpg
  Native/
    Crimson Buba - Senator - Bronze/
      1.jpg
```

**Collection folders** use the collection's name exactly as it appears on
the site (Agbada, Senator, Kaftans, Suits, Shirts, Native). Create a new
collection in Admin → Collections first.

**Piece folders** are named `Name - Tier`, or `Name - What it is - Tier`:

- **Tier:** always last, and one of `Bronze`, `Silver` or `Gold`.
- **What it is:** only needed where a collection holds more than one kind of
  garment, e.g. Native, or a three-piece in Suits. One of:
  - `Agbada`
  - `Senator`
  - `Kaftan`
  - `Buba`
  - `Suit`
  - `Three-piece suit`
  - `Shirt`
  - `Trousers`
  - `Waistcoat`

  Without it, the collection decides:

  | Collection | Default |
  |---|---|
  | Agbada | Agbada |
  | Senator, Kaftans | Two-piece |
  | Suits | Suit |
  | Shirts | Shirt |

**Photos** are JPEG, PNG or WebP. They are shown in name order (1, 2, 3…), and
the first is the main photo. On an iPhone, share as JPEG ("Most Compatible"),
because HEIC files are skipped.

**about.txt** is optional. Put any of these lines at the top, then the
description:

```
colour: Royal blue
featured: yes

Indigo aso-oke with magenta stripes, worn with a matching fila.
```

- `colour` is the colour in the photo, offered first on the product page.
- `featured: yes` puts the piece on the homepage.

### Running it

```bash
# 1. Preview. Changes nothing, and lists every piece with its price and any problems.
node --env-file=.env.local scripts/import-catalogue.mjs "path/to/Kedej Fits catalogue"

# 2. Import.
node --env-file=.env.local scripts/import-catalogue.mjs "path/to/Kedej Fits catalogue" --apply
```

| Option | What it does |
|---|---|
| `--update` | Pieces that already exist (same name) take the folder's details and photos. Without it they're skipped, so edits made in the admin are safe. |
| `--remove-missing` | Deletes every piece that isn't in the folder. **Use once at launch** to clear the test catalogue. Always preview first: the preview lists exactly what would go. |

The launch run is usually:

```bash
node --env-file=.env.local scripts/import-catalogue.mjs "Kedej Fits catalogue" --remove-missing            # check the list
node --env-file=.env.local scripts/import-catalogue.mjs "Kedej Fits catalogue" --remove-missing --apply
```

Afterwards, on the live site, save anything in the admin (or redeploy) so the
cached pages refresh.

---

## 2. Quick add

Go to **Admin → Products → + Quick add**:

1. **Photos:** tap to add. They upload while you fill in the rest. Tap a photo to make it the main one.
2. **Name**
3. **Collection**
4. **What is it?** This is picked for you from the collection; change it if needed.
5. **Tier:** each option shows its price from the rate card.

Then press **Publish**. An optional section takes a one-line description, the
colour in the photo, and "show on the homepage".

Everything else is filled in for you: the web address, fabric and colour
choices, "complete the look" add-ons, and search-engine text. Change any of
it later with **Edit all details**.

---

## Defaults

Fabric lists, colours, add-ons and the garment words both tools understand
live in `src/lib/admin/catalogue-defaults.json`. Edit that file to change what
new pieces start with. Pieces already on the site keep their own lists.

## Before launch

- Fill in what each tier includes: **Admin → Pricing**, under each tier.
- Replace the collection cover photos (`cover.jpg` in the import, or Admin → Collections).
- Reject the test entries in **Admin → Testimonials**.
- Check the WhatsApp number in **Admin → Settings**.
