// ===== KATEGORIYALAR: [kod, nomi] =====
const categories = [
  ["pizza","Pizza"], ["lavash","Lavash"], ["hotdog","Hotdog"], ["burger","Burger"], ["kfc","KFC"],
  ["siz","Siz uchun"], ["ichimliklar","Ichimliklar"], ["kokteyl","Kokteyl"], ["moxito","Moxito"], ["fresh","Fresh"]
];

// ===== MAHSULOTLAR: shu yerga qo'shasiz =====
// Har bir qator { } ichida va oxirida vergul bo'ladi.
const products = [
  { category: "pizza",  name: "Peperoni Pizza", price: "70 000 / 85 000", image: "images/pizza.jpg",  model: "models/peperoni.glb" },
  { category: "burger", name: "GamBurger",      price: "28 000",          image: "images/burger.jpg", model: "models/gamburger.glb" },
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

// ===== 3D KO'RISH =====
let stop = null, session = 0;

function closeViewer() {
  session++;
  if (stop) stop();
  stop = null;
  $("stage").replaceChildren();
  $("viewer").hidden = true;
}
$("close").onclick = closeViewer;

async function openViewer(p) {
  closeViewer();
  const my = session;
  $("viewer").hidden = false;
  $("vname").textContent = p.name;
  const msg = text => $("msg").textContent = text;
  msg("3D model yuklanmoqda…");
  try {
    const THREE = await import("three");
    const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
    const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
    const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
    const gltf = p.model ? await new GLTFLoader().loadAsync(p.model).catch(() => null) : null;
    if (my !== session) return;
    if (!gltf) return msg("Bu taomning 3D modeli hali qo'shilmagan.");

    const stage = $("stage"), w = stage.clientWidth, h = stage.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    stage.append(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // Har qanday o'lchamdagi modelni markazga va ekranga moslash
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3()).length();
    model.position.sub(box.getCenter(new THREE.Vector3()));
    scene.add(model);

    const camera = new THREE.PerspectiveCamera(45, w / h, size / 100, size * 20);
    const d = size * Math.max(1, 0.8 * h / w);
    camera.position.set(0, d * 0.4, d);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = size * 0.6;
    controls.maxDistance = d * 2;

    renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
    stop = () => {
      renderer.setAnimationLoop(null);
      controls.dispose();
      scene.traverse(o => {
        o.geometry?.dispose();
        [].concat(o.material || []).forEach(m => { Object.values(m).forEach(v => v?.isTexture && v.dispose()); m.dispose(); });
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
    msg("Barmoq bilan aylantiring, ikki barmoq bilan kattalashtiring.");
  } catch (e) {
    if (my === session) msg("3D ko'rish ochilmadi. Internetni tekshirib, qayta urinib ko'ring.");
  }
}
show();
