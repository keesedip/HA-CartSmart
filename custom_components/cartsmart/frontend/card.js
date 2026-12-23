const CATS = {
"Drogerie":"rasierschaum,taschentücher,lotion,sonnencreme,mundspülung,zahnseide,haarspray,wattestäbchen,zahnpasta,zahnbürste,shampoo,duschgel,seife,deo,creme,rasier,windel,tampon,binden,pflaster,watte",
"Brot/Backwaren":"brötchen,laugenstange,knäckebrot,zwieback,wrap,tortilla,brot,brötchen,toast,baguette,croissant,kuchen,brezel",
"Nudeln & Soßen":"spätzle,gnocchi,tortellini,maultaschen,nudelsoße,bolognese,=reis,basmatireis,milchreis,nudel,spaghetti,penne,tomatensoße,tomatensauce,pesto,passierte,tomatenmark,lasagne,=reis",
"Obst/Gemüse":"kiwi,ananas,mango,melone,pfirsich,nektarine,pflaume,kirsche,blumenkohl,kohlrabi,rotkohl,weißkohl,lauch,porree,sellerie,spinat,aubergine,radieschen,ingwer,petersilie,schnittlauch,basilikum,kräuter,rucola,spargel,kürbis,apfel,äpfel,banane,birne,traube,beere,zitrone,orange,mandarine,tomate,gurke,salat,paprika,zwiebel,knoblauch,kartoffel,möhre,karotte,zucchini,brokkoli,pilz,champignon,avocado,obst,gemüse",
"Fleischtheke":"rouladen,kotelett,keule,pute,putenbrust,geschnetzeltes,rippchen,hackfleisch,=hack,fleisch,schnitzel,steak,hähnchen,filet,gulasch,braten,mett",
"TK-Waren":"pizza,pommes,tiefkühl,fischstäbchen,rahmspinat",
"Aufschnitt":"fleischsalat,lyoner,aufstrich,aufschnitt,salami,schinken,mortadella,leberwurst,wurst",
"Kühltheke":"buttermilch,kefir,skyr,pudding,feta,gouda,emmentaler,parmesan,camembert,blätterteig,pizzateig,milch,butter,margarine,joghurt,quark,käse,sahne,schmand,=ei,eier,frischkäse,mozzarella,hefe,tofu",
"Konserven/Vorräte":"kichererbsen,erbsen,sauerkraut,apfelmus,oliven,peperoni,thunfisch,kokosmilch,sonnenblumenöl,rapsöl,pulver,vanillezucker,puderzucker,stärke,grieß,couscous,bulgur,quinoa,cornflakes,konfitüre,sirup,sojasoße,gewürzgurken,zimt,kakao,kamillentee,pfefferminztee,früchtetee,suppe,suppen,dose,konserve,mais,bohnen,linsen,mehl,zucker,salz,pfeffer,gewürz,=öl,olivenöl,essig,kaffee,=tee,müsli,haferflocken,marmelade,honig,nutella,backpulver,brühe,senf,ketchup,mayo",
"Getränke":"eistee,rotwein,weißwein,schorle,smoothie,mineralwasser,radler,wasser,sprudel,saft,cola,limo,bier,=wein,sekt,schorle",
"Süßigkeiten":"spekulatius,waffeln,praline,marzipan,lebkuchen,popcorn,salzstangen,cracker,schoko,gummibär,chips,keks,bonbon,süßigkeit,lakritz,riegel,nüsse,flips",
"Tierbedarf":"katzenfutter,hundefutter,katzenstreu,futter,kauknochen,katze,hunde,tierfutter,leckerli,streu,vogelfutter",
"Haushalt":"brillenputztücher,putztücher,gelbe säcke,waschpulver,entkalker,klarspüler,spülmaschinensalz,frischhaltefolie,gefrierbeutel,staubsaugerbeutel,servietten,glühbirne,feuerzeug,streichhölzer,toilettenpapier,klopapier,küchenrolle,spülmittel,waschmittel,weichspüler,müllbeutel,schwamm,reiniger,alufolie,backpapier,batterie,kerze,tabs",
"Spielwaren":"spielzeug,lego,puzzle,spielkarten",
"Schreibwaren":"bleistift,marker,notizblock,tesafilm,stift,kuli,papier,heft,kleber,briefumschlag,geschenkpapier",
"Eis":"=eis,eiscreme,speiseeis,eis am stiel",
"Sonstiges":""};
const STYLE = {"Drogerie":["🧴","#ab7ac6"],"Brot/Backwaren":["🥖","#c99a5b"],"Nudeln & Soßen":["🍝","#d9825b"],"Obst/Gemüse":["🥦","#6aa961"],"Fleischtheke":["🥩","#c66a6a"],"TK-Waren":["❄️","#5ba7c9"],"Aufschnitt":["🥓","#c97b8b"],"Kühltheke":["🥛","#6f93d1"],"Konserven/Vorräte":["🥫","#b08b6e"],"Getränke":["🥤","#4aa8a0"],"Süßigkeiten":["🍫","#a5745a"],"Tierbedarf":["🐾","#8c9a5b"],"Haushalt":["🧽","#d1b24f"],"Spielwaren":["🧸","#d18f4f"],"Schreibwaren":["✏️","#7d86c4"],"Eis":["🍦","#d58fb8"],"Sonstiges":["📦","#8f969c"]};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const key = s => s.toLowerCase().replace(/^\s*\d+([.,]\d+)?\s*(x|kg|g|ml|l|stk|stück|pck|packung(en)?|dosen?|flaschen?)?(?=\s)/,'').trim();

// Rang: ganzes Wort (3) > Wortende (2) > irgendwo enthalten (1), bei Gleichstand der längere Treffer.
// Im Deutschen bestimmt der hintere Wortteil die Warenart: "Orangensaft" ist ein Saft.
function guess(name) {
  if (/^tk[ -]|tiefkühl|tiefgekühl/.test(name)) return "TK-Waren";
  const words = name.split(/[\s,()\/+.-]+/).filter(Boolean);
  let best = "Sonstiges", top = 0;
  for (const [cat, list] of Object.entries(CATS))
    for (let w of list.split(",").filter(Boolean)) {
      const exact = w[0] === "="; if (exact) w = w.slice(1);
      let rank = 0;
      if (words.includes(w) || (w.includes(" ") && name.includes(w))) rank = 3;
      else if (!exact && words.some(x => ["", "n", "en", "e", "s"].some(end => x.endsWith(w + end)))) rank = 2;
      else if (!exact && name.includes(w)) rank = 1;
      const score = rank && rank * 100 + w.length;
      if (score > top) { best = cat; top = score; }
    }
  return best;
}

const COLORS = ["#7aa35a","#5a8fb0","#b06a8f","#b08a4a","#7a6fb8","#4f9a8a"];

class CartSmartCard extends HTMLElement {
  setConfig(c) { this.cfg = { entity: "todo.einkaufsliste", ...c }; this.items = []; this.meta = {cart:{},learned:{},order:[]}; }
  getCardSize() { return 8; }
  static getStubConfig() { return { entity: "todo.einkaufsliste" }; }
  set hass(h) { this._hass = h; if (!this.shadowRoot) this.build(); this.subscribe(); }
  connectedCallback() { if (this._hass) this.subscribe(); }
  disconnectedCallback() { (this.subs || []).forEach(p => p.then(u => u()).catch(() => {})); this.subs = null; }
  subscribe() {
    if (this.subs || !this.isConnected) return;
    const c = this._hass.connection;
    this.subs = [
      c.subscribeMessage(m => { this.items = m.items; this.render(); }, {type:"todo/item/subscribe", entity_id:this.cfg.entity}),
      c.subscribeMessage(m => { this.meta = m; this.render(); }, {type:"cartsmart/subscribe"})];
  }
  meta_(data) { return this._hass.callWS({type:"cartsmart/update", ...data}); }
  todo(service, data) { return this._hass.callService("todo", service, data, {entity_id:this.cfg.entity}); }
  custom() { return this.meta.custom || []; }
  order() {
    const all = Object.keys(CATS).filter(c => c !== "Sonstiges").concat(this.custom().map(c => c.name), "Sonstiges");
    const o = this.meta.order.filter(c => all.includes(c));
    for (const c of all.filter(c => !o.includes(c))) {
      const last = o.indexOf("Sonstiges");
      o.splice(last < 0 ? o.length : last, 0, c);
    }
    return o;
  }
  style_(cat) {
    if (Object.hasOwn(STYLE, cat)) return STYLE[cat];
    const n = this.custom().findIndex(c => c.name === cat);
    return [esc(this.custom()[n].icon), COLORS[n % COLORS.length]];
  }
  cat(i) {
    const k = key(i.summary), own = this.meta.learned[k];
    return own && this.order().includes(own) ? own : guess(k);
  }
  addCategory() {
    const r = this.shadowRoot, name = r.getElementById("cn"), icon = r.getElementById("ci"), value = name.value.trim();
    if (!value) return;
    if (this.order().some(c => c.toLowerCase() === value.toLowerCase())) { alert("Diese Kategorie gibt es schon."); return; }
    this.meta_({add_category:{name:value, icon:icon.value.trim() || "🏷️"}});
    name.value = icon.value = "";
  }
  add(text) {
    text = text.trim(); if (!text) return;
    const old = this.items.find(i => key(i.summary) === key(text));
    if (!old) return this.todo("add_item", {item:text});
    const data = {item:old.uid, status:"needs_action"};
    if (text !== key(text)) data.rename = text;
    return this.todo("update_item", data);
  }
  build() {
    this.attachShadow({mode:"open"}).innerHTML = `<style>
ha-card{padding:12px}.row{display:flex;gap:8px;align-items:center}
input,select{flex:1;min-width:0;font:inherit;padding:10px;border-radius:8px;border:1px solid var(--divider-color);background:var(--card-background-color);color:var(--primary-text-color)}
button{font:inherit;min-height:42px;min-width:42px;border:0;border-radius:8px;background:var(--secondary-background-color);color:var(--primary-text-color);cursor:pointer}
h4{margin:6px 0 2px}.group{border-left:4px solid;border-radius:8px;padding:2px 8px;margin-top:10px}.group .item:last-child{border:0}.item{border-bottom:1px solid var(--divider-color);padding:4px 0}
.name{flex:1;overflow-wrap:anywhere}.in .name{text-decoration:line-through;opacity:.5}#newcat{margin-top:10px}[hidden]{display:none!important}input.icon{flex:0 0 3em;text-align:center}.grip{touch-action:none;user-select:none;cursor:grab;padding:10px 12px;opacity:.6}.drag{background:var(--secondary-background-color);border-radius:8px}.chips{display:flex;flex-wrap:wrap;gap:6px}.chips button{padding:0 12px}
</style><ha-card><div class="row"><input id="new" placeholder="z. B. 2 l Milch"><button data-a="add">＋</button><button data-a="sort" title="Ladenweg">⇅</button></div><div id="edit"></div><div id="newcat" class="row" hidden><input id="ci" class="icon" placeholder="🏷️" maxlength="4"><input id="cn" placeholder="Neue Kategorie" maxlength="40"><button data-a="addcat">＋</button></div><div id="list"></div></ha-card>`;
    const r = this.shadowRoot, input = r.getElementById("new");
    const send = () => { this.add(input.value); input.value = ""; };
    input.addEventListener("keydown", e => { if (e.key === "Enter") send(); });
    r.getElementById("cn").addEventListener("keydown", e => { if (e.key === "Enter") this.addCategory(); });
    r.addEventListener("pointerdown", e => this.drag(e));
    r.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      const {a, id} = b.dataset, item = this.items.find(i => i.uid === id), edit = r.getElementById("edit");
      if (a === "add") send();
      if (a === "addcat") this.addCategory();
      if (a === "delcat") { const name = this.order()[+id]; if (confirm(`Kategorie "${name}" löschen? Ihre Artikel werden neu zugeordnet.`)) this.meta_({remove_category:name}); }
      if (a === "cart") this.meta_({cart:{[id]: !this.meta.cart[id]}});
      if (a === "again") this.add(item.summary);
      if (a === "sort") { this.sorting = !this.sorting; this.render(); }
      if (a === "up") { const o = this.order(), n = +id; [o[n-1], o[n]] = [o[n], o[n-1]]; this.meta_({order:o}); }
      if (a === "edit") {
        this.editing = item;
        edit.innerHTML = `<h4>Bearbeiten</h4><div class="row"><input id="en" value="${esc(item.summary)}"></div><div class="row"><select id="ec">${this.order().map(c => `<option ${c === this.cat(item) ? "selected" : ""}>${esc(c)}</option>`).join("")}</select><button data-a="save">✓</button><button data-a="del">🗑</button><button data-a="close">✕</button></div>`;
      }
      if (a === "save") {
        const name = r.getElementById("en").value.trim(), old = this.editing;
        if (name) {
          this.meta_({learned:{[key(name)]: r.getElementById("ec").value}});
          if (name !== old.summary) this.todo("update_item", {item:old.uid, rename:name});
        }
      }
      if (a === "del") { this.todo("remove_item", {item:this.editing.uid}); this.meta_({cart:{[this.editing.uid]:false}}); }
      if (["save","del","close"].includes(a)) edit.innerHTML = "";
      if (a === "checkout") {
        const ids = this.items.filter(i => i.status === "needs_action" && this.meta.cart[i.uid]).map(i => i.uid);
        ids.forEach(uid => this.todo("update_item", {item:uid, status:"completed"}));
        this.meta_({cart:Object.fromEntries(ids.map(u => [u, false]))});
      }
    });
  }
  drag(e) {
    const grip = e.target.closest(".grip"); if (!grip || this.dragging) return;
    e.preventDefault();
    const row = grip.closest(".item"), group = row.parentNode;
    this.dragging = true; row.classList.add("drag");
    const move = ev => {
      for (const other of group.querySelectorAll(".item")) {
        if (other === row || !other.querySelector(".grip")) continue;
        const box = other.getBoundingClientRect();
        if (ev.clientY > box.top && ev.clientY < box.bottom) {
          group.insertBefore(row, ev.clientY < box.top + box.height / 2 ? other : other.nextSibling);
          break;
        }
      }
    };
    const end = async () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      const msg = {type:"todo/item/move", entity_id:this.cfg.entity, uid:grip.dataset.uid};
      const prev = row.previousElementSibling?.querySelector(".grip");
      if (prev) msg.previous_uid = prev.dataset.uid;
      try { await this._hass.callWS(msg); } finally { this.dragging = false; this.render(); }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }
  render() {
    if (this.dragging) return;
    const list = this.shadowRoot.getElementById("list"), order = this.order();
    this.shadowRoot.getElementById("newcat").hidden = !this.sorting;
    if (this.sorting) {
      list.innerHTML = "<h4>Ladenweg</h4>" + order.map((c, n) => `<div class="row item"><span class="name">${n+1}. ${this.style_(c)[0]} ${esc(c)}</span>${Object.hasOwn(CATS, c) ? "" : `<button data-a="delcat" data-id="${n}" title="Kategorie löschen">🗑</button>`}${n ? `<button data-a="up" data-id="${n}">▲</button>` : ""}</div>`).join("");
      return;
    }
    const open = this.items.filter(i => i.status === "needs_action"), cart = this.meta.cart;
    let html = order.map(c => {
      const rows = open.filter(i => this.cat(i) === c).sort((a, b) => !!cart[a.uid] - !!cart[b.uid]);
      const [icon, color] = this.style_(c);
      return rows.length ? `<div class="group" style="border-color:${color};background:${color}14"><h4>${icon} ${esc(c)}</h4>` + rows.map(i => `<div class="row item ${cart[i.uid] ? "in" : ""}"><button data-a="cart" data-id="${esc(i.uid)}">${cart[i.uid] ? "✓" : "○"}</button><span class="name">${esc(i.summary)}</span>${cart[i.uid] ? "" : `<span class="grip" data-uid="${esc(i.uid)}" title="Ziehen zum Sortieren">☰</span>`}<button data-a="edit" data-id="${esc(i.uid)}">✎</button></div>`).join("") + "</div>" : "";
    }).join("") || "<p>Die Liste ist leer.</p>";
    const n = open.filter(i => cart[i.uid]).length;
    if (n) html += `<p><button data-a="checkout" style="width:100%">Einkauf abschließen (${n})</button></p>`;
    const done = this.items.filter(i => i.status === "completed").slice(-12).reverse();
    if (done.length) html += `<h4>Schon mal gekauft</h4><div class="chips">${done.map(i => `<button data-a="again" data-id="${esc(i.uid)}">＋ ${esc(i.summary)}</button>`).join("")}</div>`;
    list.innerHTML = html;
  }
}
customElements.define("cartsmart-card", CartSmartCard);
(window.customCards = window.customCards || []).push({type:"cartsmart-card", name:"HA CartSmart"});
