/**
 * Özel açılır liste: yerel <select> korunur (form değeri, change olayı),
 * üzerine tasarıma uygun bir tetikleyici ve animasyonlu bir liste kurulur.
 * Liste body'ye "fixed" eklenir; overflow:hidden kutular onu kesemez,
 * altta yer yoksa yukarı doğru açılır. Klavye: ↑ ↓ Enter Esc Tab.
 */
App.select = (() => {
  const { esc, icon } = App.utils;
  let openInst = null;

  const optionsOf = (sel) => {
    const out = [];
    [...sel.children].forEach((node) => {
      if (node.tagName === "OPTGROUP") {
        out.push({ group: node.label });
        [...node.children].forEach((o) => out.push({ value: o.value, label: o.textContent }));
      } else out.push({ value: node.value, label: node.textContent });
    });
    return out;
  };

  const enhance = (sel) => {
    if (sel.dataset.enhanced) return;
    sel.dataset.enhanced = "1";

    const wrap = document.createElement("div");
    wrap.className = "dd";
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.classList.add("dd__native");
    sel.tabIndex = -1;
    sel.setAttribute("aria-hidden", "true");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = `${sel.className.replace("dd__native", "").trim()} dd__trigger`;
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML = `<span class="dd__value"></span>`;
    wrap.appendChild(trigger);

    const panel = document.createElement("div");
    panel.className = "dd__panel";
    panel.setAttribute("role", "listbox");
    document.body.appendChild(panel);

    // Etiket tıklanınca listeyi aç
    if (sel.id) {
      document.querySelectorAll(`label[for="${sel.id}"]`).forEach((lb) =>
        lb.addEventListener("click", (e) => { e.preventDefault(); trigger.focus(); open(); }));
    }

    let active = -1;
    const items = () => [...panel.querySelectorAll(".dd__opt")];

    const render = () => {
      panel.innerHTML = optionsOf(sel)
        .map((o) => o.group !== undefined
          ? `<div class="dd__group">${esc(o.group)}</div>`
          : `<div class="dd__opt${o.value === sel.value ? " is-selected" : ""}" role="option" data-value="${esc(o.value)}" aria-selected="${o.value === sel.value}">
               <span>${esc(o.label)}</span>${icon("check")}
             </div>`)
        .join("");
    };
    const refresh = () => {
      const o = sel.options[sel.selectedIndex];
      trigger.querySelector(".dd__value").textContent = o ? o.textContent : "";
    };

    const place = () => {
      const r = trigger.getBoundingClientRect();
      const width = Math.max(r.width, 240);
      const below = window.innerHeight - r.bottom - 16;
      const above = r.top - 16;
      const want = Math.min(panel.scrollHeight, 340);
      const up = below < want && above > below;
      panel.style.width = `${width}px`;
      panel.style.left = `${Math.min(r.left, window.innerWidth - width - 12)}px`;
      panel.style.maxHeight = `${Math.max(160, Math.min(340, up ? above : below))}px`;
      panel.style.top = up ? "" : `${r.bottom + 8}px`;
      panel.style.bottom = up ? `${window.innerHeight - r.top + 8}px` : "";
      panel.classList.toggle("is-up", up);
    };

    const setActive = (i) => {
      const list = items();
      if (!list.length) return;
      active = (i + list.length) % list.length;
      list.forEach((el, k) => el.classList.toggle("is-active", k === active));
      list[active].scrollIntoView({ block: "nearest" });
    };

    const open = () => {
      if (openInst && openInst !== inst) openInst.close();
      render();
      place();
      panel.classList.add("is-open");
      wrap.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      setActive(Math.max(0, items().findIndex((el) => el.dataset.value === sel.value)));
      openInst = inst;
    };
    const close = () => {
      panel.classList.remove("is-open");
      wrap.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      if (openInst === inst) openInst = null;
    };
    const choose = (value) => {
      if (sel.value !== value) {
        sel.value = value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
      refresh();
      close();
      trigger.focus({ preventScroll: true });
    };

    trigger.addEventListener("click", () => (panel.classList.contains("is-open") ? close() : open()));
    trigger.addEventListener("keydown", (e) => {
      const isOpen = panel.classList.contains("is-open");
      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        if (!isOpen) open(); else setActive(active + (e.key === "ArrowDown" ? 1 : -1));
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (isOpen && active > -1) choose(items()[active].dataset.value); else open();
      } else if (e.key === "Escape" && isOpen) { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === "Tab") close();
    });
    panel.addEventListener("mousedown", (e) => e.preventDefault()); // odak tetikleyicide kalsın
    panel.addEventListener("click", (e) => {
      const opt = e.target.closest(".dd__opt");
      if (opt) choose(opt.dataset.value);
    });
    panel.addEventListener("mousemove", (e) => {
      const opt = e.target.closest(".dd__opt");
      if (opt) setActive(items().indexOf(opt));
    });

    // Değer koddan değişirse (change olayı / form reset) görünümü güncelle
    sel.addEventListener("change", refresh);
    sel.form?.addEventListener("reset", () => requestAnimationFrame(refresh));

    const inst = { close, refresh, trigger, panel, wrap };
    refresh();
    return inst;
  };

  // Dışarı tıklama, kaydırma ve yeniden boyutlandırmada açık listeyi kapat
  document.addEventListener("mousedown", (e) => {
    if (openInst && !openInst.wrap.contains(e.target) && !openInst.panel.contains(e.target)) openInst.close();
  });
  window.addEventListener("resize", () => openInst?.close());
  window.addEventListener("scroll", (e) => {
    if (openInst && !openInst.panel.contains(e.target)) openInst.close();
  }, { passive: true, capture: true });

  const enhanceAll = (root = document) => root.querySelectorAll("select.select").forEach(enhance);

  return { enhanceAll };
})();
