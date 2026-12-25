const { createApp, fail, num, text } = require('./core');
const item = (id, name, category, price, stock, icon, about) => ({ id, name, category, price, stock, icon, about, seller: 0, sellerName: 'LeafCare Store' });
const products = [
  item(1, 'Tomato seeds (hybrid)', 'Seeds', 90, 80, '🍅', 'Pack of 50 seeds'), item(2, 'Chilli seeds', 'Seeds', 60, 90, '🌶️', 'Pack of 100 seeds'),
  item(3, 'Marigold seeds', 'Seeds', 45, 120, '🌼', 'Pack of 100 seeds'), item(4, 'Neem oil 500 ml', 'Plant care', 240, 40, '🧴', 'Cold pressed neem oil'),
  item(5, 'Vermicompost 5 kg', 'Fertiliser', 199, 60, '🪱', 'Organic compost'), item(6, 'Cocopeat block 5 kg', 'Fertiliser', 260, 35, '🥥', 'Expands in water'),
  item(7, 'Garden tool set', 'Tools', 499, 25, '🧰', 'Trowel, fork and pruner'), item(8, 'Spray pump 2 L', 'Tools', 320, 30, '💦', 'Hand pressure sprayer'),
  item(9, 'Money plant', 'Plants', 149, 20, '🪴', 'With pot'), item(10, 'Snake plant', 'Plants', 299, 15, '🌵', 'Low maintenance'),
  item(11, 'Rose sapling', 'Plants', 179, 18, '🌹', 'Red flowering variety'), item(12, 'Fresh turmeric 1 kg', 'Produce', 120, 50, '🫚', 'Farm produce'),
];
const mine = (ctx, id) => ctx.db.products.find(p => p.id === +id) || fail(404, 'Listing not found');
createApp({
  dir: __dirname, port: 3005,
  users: [{ name: 'Demo Farmer', email: 'user@demo.test', password: 'demo123', role: 'user' }, { name: 'Admin', email: 'admin@demo.test', password: 'admin123', role: 'admin' }],
  seed: () => ({ products, orders: [], scans: [] }),
  routes: {
    'GET /api/products': ({ db }) => db.products.filter(p => !p.removed),
    'POST /api/products': ctx => {
      const u = ctx.need(), b = ctx.body;
      const image = typeof b.image === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,300000}$/.test(b.image) ? b.image : '';
      ctx.db.products.push({ id: ctx.nextId(), name: text(b.name, 'Name', 60), category: text(b.category, 'Category', 20), price: num(b.price, 'price', 1, 1e6), stock: Math.round(num(b.stock, 'quantity', 1, 10000)), about: text(b.about, 'Description', 300), icon: '🌿', image, seller: u.id, sellerName: u.name });
    },
    'POST /api/products/:id/remove': ctx => { const u = ctx.need(), p = mine(ctx, ctx.params.id); if (p.seller !== u.id && u.role !== 'admin') fail(403, 'Not allowed'); p.removed = true; },
    'POST /api/orders': ctx => {
      const u = ctx.need(), address = text(ctx.body.address, 'Address', 200), phone = text(ctx.body.phone, 'Phone', 20);
      const lines = Object.entries(ctx.body.cart || {}).map(([id, q]) => {
        const p = mine(ctx, id), qty = Math.round(num(q, 'quantity', 1, 1000));
        if (p.removed || p.stock < qty) fail(409, p.name + ' is not available in that quantity');
        return { p, qty };
      });
      if (!lines.length) fail(400, 'Your cart is empty');
      lines.forEach(({ p, qty }) => { p.stock -= qty; });
      ctx.db.orders.push({ id: ctx.nextId(), user: u.id, buyer: u.name, address, phone, time: Date.now(), total: lines.reduce((s, l) => s + l.p.price * l.qty, 0),
        items: lines.map(({ p, qty }) => ({ name: p.name, qty, price: p.price, seller: p.seller })) });
    },
    'GET /api/orders': ctx => {
      const u = ctx.need(), all = [...ctx.db.orders].reverse();
      return { bought: all.filter(o => o.user === u.id),
        sold: all.flatMap(o => o.items.filter(i => i.seller === u.id).map(i => ({ ...i, order: o.id, buyer: o.buyer, address: o.address, phone: o.phone }))) };
    },
  },
});
