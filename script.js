// ===== KATEGORIYALAR: [kod, nomi] =====
const categories = [
  ["pizza","Pizza"], ["lavash","Lavash"], ["hotdog","Hotdog"], ["burger","Burger"], ["kfc","KFC"],
  ["siz","Siz uchun"], ["ichimliklar","Ichimliklar"], ["kokteyl","Kokteyl"], ["moxito","Moxito"], ["fresh","Fresh"]
];

// ===== MAHSULOTLAR: shu yerga qo'shasiz =====
// Har bir qator { } ichida va oxirida vergul bo'ladi.
const products = [
  { category: "pizza",  name: "Peperoni Pizza", price: "70 000 / 85 000", image: "images/pizza.jpg",  model: "models/peperoni.glb" },
  { category: "burger", name: "GamBurger",      price: "28 000",          image: "images/burger.jpg", model: "gamburger.glb" },
];

// ===== PASTDAGI KODNI O'ZGARTIRMANG =====
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};

categories.forEach(([id, name]) => $("home").append(
  el("button", { className: "cat", onclick: () => location.hash = id },
    el("b", { textContent: name }),
    el("img", { src: `images/${id}.jpg`, alt: "" }))
));

// Telefonning "orqaga" tugmasi ham ishlashi uchun
function show() {
  closeViewer();
  const cat = categories.find(c => c[0] === location.hash.slice(1));
  $("home").hidden = !!cat;
  $("list").hidden = !cat;
  scrollTo(0, 0);
  if (!cat) return;
  $("title").textContent = cat[1];
  const items = products.filter(p => p.category === cat[0]);
  $("products").replaceChildren(...items.map(p =>
    el("article", { className: "item" },
      el("img", { src: p.image, alt: p.name, loading: "lazy" }),
      el("div", {},
        el("h3", { textContent: p.name }),
        el("p", { textContent: p.price + " so'm" }),
        el("button", { textContent: "VR ko'rish", onclick: () => openViewer(p) })))
  ));
  if (!items.length) $("products").append(el("p", { className: "empty", textContent: "Bu bo'limga mahsulot hali qo'shilmagan." }));
}
addEventListener("hashchange", show);
$("back").onclick = () => location.hash = "";

// ===== 3D VA AR KO'RISH =====
function closeViewer() {
  $("stage").replaceChildren();
  $("viewer").hidden = true;
}
$("close").onclick = closeViewer;

function openViewer(p) {
  closeViewer();
  $("viewer").hidden = false;
  $("vname").textContent = p.name;
  if (!p.model) {
    $("msg").textContent = "Bu taomning 3D modeli hali qo'shilmagan.";
    return;
  }
  $("msg").textContent = "3D model yuklanmoqda…";
  const mv = el("model-viewer", { src: p.model, alt: p.name });
  mv.setAttribute("camera-controls", "");
  mv.setAttribute("auto-rotate", "");
  mv.setAttribute("shadow-intensity", "1");
  mv.setAttribute("exposure", "1.1");
  mv.setAttribute("ar", "");
  mv.setAttribute("ar-modes", "scene-viewer webxr quick-look");
  mv.setAttribute("ar-scale", "fixed");
  mv.style.cssText = "width:100%;height:100%;--poster-color:transparent";
  mv.addEventListener("load", () => {
    $("msg").textContent = "Aylantiring, kattalashtiring. Stolda ko'rish uchun pastdagi tugmani bosing.";
  });
  mv.addEventListener("error", () => {
    $("msg").textContent = "Bu taomning 3D modeli hali qo'shilmagan yoki ochilmadi.";
  });
  const ar = el("button", { slot: "ar-button", textContent: "Stolda ko'rish (AR)" });
  ar.style.cssText = "position:absolute;bottom:16px;left:50%;transform:translateX(-50%);background:#d5121a;color:#fff;border:0;border-radius:12px;min-height:48px;padding:0 20px;font-size:16px";
  mv.append(ar);
  $("stage").append(mv);
}
show();
