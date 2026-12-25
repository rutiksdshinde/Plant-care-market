let cart = load('cart', {}), colors = null;
// share of each colour among the leaf pixels of a photo
function analyse(img) {
  const c = document.createElement('canvas'), k = 200 / Math.max(img.width, img.height);
  c.width = img.width * k; c.height = img.height * k;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data, n = { green: 0, yellow: 0, brown: 0, orange: 0, white: 0, dark: 0 }; let total = 0;
  for (let i = 0; i < d.length; i += 4) {
    const [r, gr, b] = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], max = Math.max(r, gr, b), min = Math.min(r, gr, b), diff = max - min;
    const s = max ? diff / max : 0;
    let h = !diff ? 0 : max === r ? 60 * ((gr - b) / diff) : max === gr ? 60 * ((b - r) / diff + 2) : 60 * ((r - gr) / diff + 4); if (h < 0) h += 360;
    let type = null;
    if (max < .18) type = 'dark';
    else if (s < .18) type = max > .72 && max < .95 ? 'white' : null; // plain bright background is skipped
    else if (h >= 65 && h <= 170) type = 'green';
    else if (h >= 40 && h < 65) type = 'yellow';
    else if (h >= 8 && h < 40) type = max < .6 ? 'brown' : 'orange';
    if (type) { n[type]++; total++; }
  }
  return Object.fromEntries(Object.entries(n).map(([key, v]) => [key, total ? v / total : 0]));
}
const readImage = file => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });

function doctor(v) {
  colors = null;
  v.innerHTML = `<section class="hero"><h1>Sick leaf?<br><span class="grad">Check it here.</span></h1><p>Add a photo and tick what you see for a list of likely problems.</p><span class="float">🌿</span></section>
    <div class="grid" style="margin-top:16px"><form class="card form" id="f"><label>1. Crop<select name="crop">${['Tomato', 'Potato', 'Chilli', 'Rice', 'Wheat', 'Cotton', 'Cucumber', 'Bean', 'Grape', 'Rose', 'Other'].map(c => `<option>${c}</option>`).join('')}</select></label>
    <label>2. Leaf photo (close up, plain background)<input type="file" accept="image/*" id="photo"></label><div id="preview"></div>
    <b>3. What do you see?</b>${Object.entries(SYMPTOMS).map(([k, t]) => `<label><input type="checkbox" name="s" value="${k}"> ${t}</label>`).join('')}<button class="btn">Check plant</button></form>
    <div class="card" id="result"><p class="muted">Results appear here.</p><p class="muted">This is a rule-based screening helper that looks at leaf colours and your answers. It is not a trained AI model and can be wrong. Confirm with a local agriculture officer before spraying anything.</p></div></div>`;
  $('#photo').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const img = await readImage(file); colors = analyse(img);
      $('#preview').innerHTML = `<div class="scan"><img class="photo" alt="Your leaf"></div><p class="muted">Green ${pct('green')} · Yellow ${pct('yellow')} · Brown ${pct('brown')} · White ${pct('white')}</p>`;
      $('#preview img').src = img.src;
    } catch { toast('Could not read that image'); }
  };
  const pct = k => Math.round(colors[k] * 100) + '%';
  $('#f').onsubmit = e => {
    e.preventDefault();
    const crop = $('[name=crop]').value, seen = $$('[name=s]:checked').map(x => x.value);
    if (!seen.length && !colors) return toast('Add a photo or tick at least one sign');
    const found = DISEASES.filter(d => d.crops.includes(crop)).map(d => {
      const symptom = seen.length ? d.signs.filter(s => seen.includes(s)).length / new Set([...d.signs, ...seen]).size : 0;
      const colour = colors ? Math.min(1, d.colors.reduce((s, c) => s + colors[c], 0) * 2.5) : 0;
      return { ...d, score: Math.round(100 * (seen.length && colors ? symptom * .75 + colour * .25 : seen.length ? symptom : colour * .5)) };
    }).filter(d => d.score >= 12).sort((a, b) => b.score - a.score).slice(0, 3);
    const healthy = !seen.length && colors && colors.green > .9;
    $('#result').innerHTML = healthy ? '<h2>✅ Leaf looks mostly green</h2><p>No clear problem from the colours. Tick any signs you see to check further.</p>'
      : found.length ? '<h2>Possible causes</h2>' + found.map((d, i) => `<div class="reveal" style="margin-bottom:16px"><h3>${i + 1}. ${d.name}</h3><div class="meter"><i style="width:${d.score}%"></i></div><p class="muted">Match score ${d.score}/100 (not a probability)</p><p><b>What to do:</b> ${d.treat}</p><p><b>Prevent:</b> ${d.prevent}</p></div>`).join('') + '<a class="btn" href="#market">Shop plant care</a>'
      : '<h2>No good match</h2><p>Try ticking more signs, or show the leaf to a local agriculture officer.</p>';
    animate($('#result'));
  };
}
const picture = p => p.image ? `<img class="photo" src="${esc(p.image)}" alt="">` : `<span class="emoji">${esc(p.icon)}</span>`;
function cartModal(all) {
  const lines = Object.entries(cart).map(([id, q]) => ({ p: all.find(x => x.id === +id), q })).filter(l => l.p);
  const m = modal(`<h2>Your cart</h2>${lines.map(l => `<div class="row between"><span>${esc(l.p.name)} × ${l.q}</span><span><b>${rs(l.p.price * l.q)}</b> <button class="btn small ghost" data-less="${l.p.id}">−</button></span></div>`).join('') || '<p>Cart is empty.</p>'}
    ${lines.length ? `<h3>Total ${rs(lines.reduce((s, l) => s + l.p.price * l.q, 0))}</h3><form class="form"><input name="address" placeholder="Delivery address" required><input name="phone" placeholder="Phone" required><button class="btn">Order (cash on delivery, demo)</button></form>` : ''}`);
  $$('[data-less]', m).forEach(b => b.onclick = () => { const id = b.dataset.less; if (--cart[id] < 1) delete cart[id]; keep('cart', cart); cartModal(all); });
  if ($('form', m)) $('form', m).onsubmit = async e => { e.preventDefault(); if (!me) return signIn(); await api('orders', { cart, ...formData(e.target) }); cart = {}; keep('cart', cart); closeModal(); confetti(); toast('Order placed!'); refresh(); };
}
async function market(v) {
  const all = await api('products');
  for (const id in cart) if (!all.some(p => p.id === +id)) delete cart[id];
  v.innerHTML = `<h1>Plant <span class="grad">market</span></h1><div class="card row"><input id="q" placeholder="Search" style="max-width:260px"><select id="cat" style="width:auto"><option value="">All categories</option>${[...new Set(all.map(p => p.category))].map(c => `<option>${esc(c)}</option>`).join('')}</select><button class="btn" id="cart"></button></div><div class="grid" id="g" style="margin-top:16px"></div>`;
  const count = () => { $('#cart').textContent = `🛒 Cart (${Object.values(cart).reduce((a, b) => a + b, 0)})`; };
  const draw = () => {
    $('#g').innerHTML = all.filter(p => p.name.toLowerCase().includes($('#q').value.toLowerCase()) && (!$('#cat').value || p.category === $('#cat').value)).map(p => `<div class="card hover reveal">${picture(p)}<h3>${esc(p.name)}</h3><p class="muted">${esc(p.about)} · by ${esc(p.sellerName)}</p><div class="row between"><b>${rs(p.price)}</b><button class="btn small" data-add="${p.id}" ${p.stock ? '' : 'disabled'}>${p.stock ? 'Add' : 'Sold out'}</button></div></div>`).join('') || '<p>Nothing found.</p>';
    $$('[data-add]').forEach(b => b.onclick = () => { const p = all.find(x => x.id === +b.dataset.add); if ((cart[p.id] || 0) >= p.stock) return toast('No more stock'); cart[p.id] = (cart[p.id] || 0) + 1; keep('cart', cart); count(); toast(p.name + ' added'); });
    animate($('#g'));
  };
  $('#q').oninput = $('#cat').onchange = draw; $('#cart').onclick = () => cartModal(all); count(); draw();
}
async function sell(v) {
  if (!me) { v.innerHTML = '<div class="card">Sign in to sell your plants and produce.</div>'; return; }
  const [all, orders] = await Promise.all([api('products'), api('orders')]);
  let image = '';
  v.innerHTML = `<h1>Sell <span class="grad">your harvest</span></h1><form class="card form" id="s"><input name="name" placeholder="What are you selling?" required><select name="category">${['Produce', 'Plants', 'Seeds', 'Fertiliser', 'Tools', 'Plant care'].map(c => `<option>${c}</option>`).join('')}</select><input name="price" type="number" min="1" placeholder="Price (₹)" required><input name="stock" type="number" min="1" placeholder="Quantity" required><textarea name="about" placeholder="Description" required></textarea><label>Photo (optional)<input type="file" accept="image/*" id="img"></label><button class="btn">Publish listing</button></form>
    <h2>My listings</h2><div class="grid">${all.filter(p => p.seller === me.id).map(p => `<div class="card">${picture(p)}<h3>${esc(p.name)}</h3><p>${rs(p.price)} · ${p.stock} left</p><button class="btn small ghost" data-rm="${p.id}">Remove</button></div>`).join('') || '<p>No listings yet.</p>'}</div>
    <h2>Orders for my items</h2>${orders.sold.map(s => `<div class="card">${esc(s.name)} × ${s.qty} · ${esc(s.buyer)}, ${esc(s.address)}, ${esc(s.phone)}</div>`).join('') || '<p>None yet.</p>'}
    <h2>My purchases</h2>${orders.bought.map(o => `<div class="card">#${o.id} · ${o.items.map(i => esc(i.name) + ' × ' + i.qty).join(', ')} · <b>${rs(o.total)}</b></div>`).join('') || '<p>None yet.</p>'}`;
  $('#img').onchange = async e => {
    if (!e.target.files[0]) return;
    const i = await readImage(e.target.files[0]), c = document.createElement('canvas'), k = Math.min(1, 600 / Math.max(i.width, i.height));
    c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); image = c.toDataURL('image/jpeg', .75);
  };
  $('#s').onsubmit = async e => { e.preventDefault(); await api('products', { ...formData(e.target), image }); toast('Listed!'); refresh(); };
  $$('[data-rm]', v).forEach(b => b.onclick = async () => { await api(`products/${b.dataset.rm}/remove`, {}); refresh(); });
}
startApp({ name: 'LeafCare', icon: '🌱', demo: 'Demo: user@demo.test / demo123', pages: {
  doctor: { label: 'Plant doctor', render: doctor }, market: { label: 'Buy', render: market }, sell: { label: 'Sell & orders', render: sell },
} });
