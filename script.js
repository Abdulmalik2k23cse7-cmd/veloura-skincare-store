// Product catalog. sale = automatic percentage discount on the product.
const PRODUCTS = [
  {id:1, name:"Vitamin C Brightening Serum 30ml", cat:"Face", price:1800, sale:10, img:"vitamin-c-serum", desc:"10% vitamin C for dull skin and dark spots."},
  {id:2, name:"Hydrating Face Wash 150ml", cat:"Face", price:950, sale:0, img:"hydrating-face-wash", desc:"Gentle gel cleanser for all skin types."},
  {id:3, name:"Sunscreen SPF 50 PA+++ 50g", cat:"Sun Care", price:1500, sale:15, img:"sunscreen-spf50", desc:"Lightweight, no white cast, made for hot climates."},
  {id:4, name:"Niacinamide Moisturizer 50ml", cat:"Face", price:1600, sale:0, img:"niacinamide-moisturizer", desc:"Controls oil and refines pores."},
  {id:5, name:"Aloe Vera Soothing Gel 200ml", cat:"Body", price:700, sale:0, img:"aloe-vera-gel", desc:"Cooling gel for skin and sunburn relief."},
  {id:6, name:"Argan Hair Oil 100ml", cat:"Hair", price:1300, sale:10, img:"argan-hair-oil", desc:"Smooths frizz and adds shine."},
  {id:7, name:"Fruity Lip Balm Set (3 pcs)", cat:"Face", price:600, sale:0, img:"lip-balm-set", desc:"Moisturizing balms with SPF 15."},
  {id:8, name:"Shea Butter Body Lotion 250ml", cat:"Body", price:1100, sale:0, img:"shea-body-lotion", desc:"24-hour moisture for dry skin."}
];
const CODES = {
  WELCOME20: {pct:20, min:0, text:"20% first-order discount applied"},
  VEL15: {pct:15, min:4000, text:"15% discount applied (orders above PKR 4,000)"}
};
const FREE_SHIP_MIN = 1500, SHIP_FEE = 250;
let cart = {}, activeCode = null;
const fmt = n => "PKR " + Math.round(n).toLocaleString();
const el = id => document.getElementById(id);
const salePrice = p => p.price * (1 - p.sale/100);

function renderGrid(cat="All"){
  el("grid").innerHTML = PRODUCTS.filter(p => cat=== "All" || p.cat===cat).map(p => `
    <div class="card">
      ${p.sale ? `<span class="badge">${p.sale}% OFF</span>` : ""}
      <img src="images/${p.img}.svg" alt="${p.name}">
      <div class="body">
        <h3>${p.name}</h3><p>${p.desc}</p>
        <div class="price">${fmt(salePrice(p))}${p.sale ? `<span class="old">${fmt(p.price)}</span>` : ""}</div>
        <button class="add" data-id="${p.id}">Add to cart</button>
      </div>
    </div>`).join("");
}
function renderCart(){
  const ids = Object.keys(cart);
  el("cartCount").textContent = ids.reduce((s,i)=>s+cart[i],0);
  el("cartItems").innerHTML = ids.length ? ids.map(i => {
    const p = PRODUCTS.find(x=>x.id==i);
    return `<div class="line"><span>${p.name}</span><span class="qty"><button data-m="${i}">-</button> ${cart[i]} <button data-p="${i}">+</button></span><span>${fmt(salePrice(p)*cart[i])}</span></div>`;
  }).join("") : "<p>Your cart is empty.</p>";
  let full = 0, afterSale = 0;
  ids.forEach(i => { const p = PRODUCTS.find(x=>x.id==i); full += p.price*cart[i]; afterSale += salePrice(p)*cart[i]; });
  let code = 0;
  if(activeCode && afterSale >= CODES[activeCode].min) code = afterSale * CODES[activeCode].pct/100;
  const net = afterSale - code;
  const ship = ids.length && net < FREE_SHIP_MIN ? SHIP_FEE : 0;
  el("sub").textContent = fmt(full);
  el("sale").textContent = "- " + fmt(full-afterSale);
  el("codeDisc").textContent = "- " + fmt(code);
  el("ship").textContent = ship ? fmt(ship) : "Free";
  el("total").textContent = fmt(net + ship);
}
document.addEventListener("click", e => {
  const t = e.target;
  if(t.classList.contains("add")){ cart[t.dataset.id] = (cart[t.dataset.id]||0)+1; renderCart(); el("cart").classList.remove("hidden"); }
  if(t.dataset.p){ cart[t.dataset.p]++; renderCart(); }
  if(t.dataset.m){ if(--cart[t.dataset.m] <= 0) delete cart[t.dataset.m]; renderCart(); }
  if(t.classList.contains("f")){ document.querySelectorAll(".f").forEach(b=>b.classList.remove("active")); t.classList.add("active"); renderGrid(t.dataset.cat); }
});
el("cartBtn").onclick = () => el("cart").classList.toggle("hidden");
el("closeCart").onclick = () => el("cart").classList.add("hidden");
el("applyPromo").onclick = () => {
  const c = el("promo").value.trim().toUpperCase();
  if(CODES[c]){ activeCode = c; el("promoMsg").style.color="#245ca9"; el("promoMsg").textContent = CODES[c].text; }
  else { activeCode = null; el("promoMsg").style.color="#c0392b"; el("promoMsg").textContent = "Invalid code"; }
  renderCart();
};
el("checkout").onclick = () => {
  if(!Object.keys(cart).length) return alert("Your cart is empty.");
  alert("Order placed (demo). Total: " + el("total").textContent + ". Payment: Cash on Delivery.");
  cart = {}; activeCode = null; el("promo").value=""; el("promoMsg").textContent=""; renderCart();
};
renderGrid(); renderCart();
