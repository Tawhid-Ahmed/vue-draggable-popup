import { ref as p, defineComponent as ee, onUnmounted as te, computed as oe, watch as D, resolveComponent as P, createElementBlock as k, createCommentVNode as _, openBlock as m, withModifiers as H, normalizeStyle as $, createElementVNode as x, createBlock as N, renderSlot as z, withCtx as R, toDisplayString as ne, createVNode as le, createTextVNode as ie, nextTick as se } from "vue";
let U = 3e3, S = U;
function O() {
  return S += 1, S;
}
function ae() {
  return S;
}
function ue() {
  S = U;
}
const I = p(null);
function de() {
  return {
    openPopupId: I,
    open(n) {
      I.value = n ?? null;
    },
    close(n) {
      (!n || I.value === n) && (I.value = null);
    }
  };
}
const re = { style: { flex: "1", display: "flex", "flex-direction": "column", "min-height": "0" } }, ce = { key: 0 }, pe = {
  key: 0,
  class: "popup-header"
}, he = { class: "text-left" }, me = { class: "text-white text-center" }, ve = { class: "text-right" }, fe = /* @__PURE__ */ ee({
  __name: "DraggablePopUp",
  props: {
    modelValue: { type: Boolean },
    useHeader: { type: Boolean },
    useCustomHeader: { type: Boolean },
    color: {},
    label: {},
    hideCloseBtn: { type: Boolean },
    dragHandleSelector: {},
    resetZIndexOnClose: { type: Boolean },
    minWidth: {},
    minHeight: {},
    maxWidth: {},
    maxHeight: {},
    width: {},
    height: {},
    resizable: { type: Boolean },
    popupId: {},
    allowMultiple: { type: Boolean }
  },
  emits: ["update:modelValue", "update:width", "update:height"],
  setup(n, { emit: C }) {
    const t = n, i = C, u = p(null), v = p(3100), f = p(null), j = p(null), r = p(t.width ?? 750), d = p(t.height ?? 500);
    let h = null, q = !1;
    const T = (e) => {
      if (!t.resizable) return;
      e.stopPropagation(), e.preventDefault(), q = !0, L();
      const o = e.touches !== void 0;
      h = {
        x: o ? e.touches[0].clientX : e.clientX,
        y: o ? e.touches[0].clientY : e.clientY,
        width: r.value,
        height: d.value
      }, document.addEventListener("mousemove", y), document.addEventListener("mouseup", g), document.addEventListener("touchmove", y), document.addEventListener("touchend", g);
    }, y = (e) => {
      if (!t.resizable || !q || !h) return;
      const o = e.touches !== void 0, s = o ? e.touches[0].clientX : e.clientX, a = o ? e.touches[0].clientY : e.clientY;
      let c = h.width + (s - h.x), l = h.height + (a - h.y);
      c = Math.max(t.minWidth ?? 450, Math.min(t.maxWidth ?? 1200, c)), l = Math.max(t.minHeight ?? 550, Math.min(t.maxHeight ?? 900, l)), r.value = c, d.value = l, i("update:width", c), i("update:height", l);
    }, g = () => {
      t.resizable && (q = !1, document.removeEventListener("mousemove", y), document.removeEventListener("mouseup", g), document.removeEventListener("touchmove", y), document.removeEventListener("touchend", g));
    };
    te(() => {
      g();
    });
    let B = !1, V = { x: 0, y: 0 }, M = { x: 0, y: 0 };
    const w = (e) => {
      var s, a;
      e.stopPropagation(), e.preventDefault(), B = !0, L(), M = e.touches !== void 0 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY }, V = { x: ((s = u.value) == null ? void 0 : s[0]) ?? 0, y: ((a = u.value) == null ? void 0 : a[1]) ?? 0 }, document.addEventListener("mousemove", b), document.addEventListener("mouseup", E), document.addEventListener("touchmove", b), document.addEventListener("touchend", E);
    }, b = (e) => {
      if (!B) return;
      const o = e.touches !== void 0, s = o ? e.touches[0].clientX : e.clientX, a = o ? e.touches[0].clientY : e.clientY;
      u.value = [V.x + (s - M.x), V.y + (a - M.y)];
    }, E = () => {
      B = !1, document.removeEventListener("mousemove", b), document.removeEventListener("mouseup", E), document.removeEventListener("touchmove", b), document.removeEventListener("touchend", E);
    }, L = () => {
      v.value < ae() && (v.value = O());
    }, F = oe(() => {
      const e = u.value ? { position: "fixed", left: u.value[0] + "px", top: u.value[1] + "px", zIndex: v.value } : { position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: v.value };
      return t.resizable ? {
        ...e,
        borderRadius: "5px",
        overflow: "hidden",
        background: "white",
        width: r.value + "px",
        height: d.value + "px",
        minWidth: (t.minWidth ?? 450) + "px",
        minHeight: (t.minHeight ?? 550) + "px",
        maxWidth: (t.maxWidth ?? 1200) + "px",
        maxHeight: (t.maxHeight ?? 900) + "px",
        display: "flex",
        flexDirection: "column"
      } : {
        ...e,
        borderRadius: "5px",
        overflow: "hidden",
        background: "white"
      };
    }), Q = (e) => {
      for (; e; ) {
        if (e.classList && (e.classList.contains("q-menu") || e.classList.contains("q-dialog") || e.classList.contains("q-menu__content") || e.classList.contains("q-tooltip")))
          return !0;
        e = e.parentElement;
      }
      return !1;
    }, X = (e) => {
      f.value && !f.value.contains(e.target) && !Q(e.target) && i("update:modelValue", !1);
    }, A = () => {
      se(() => {
        const e = f.value;
        if (e) {
          const { width: o, height: s } = e.getBoundingClientRect(), a = (window.innerWidth - o) / 2, c = (window.innerHeight - s) / 2;
          u.value = [a, c];
          let l = null;
          if (t.dragHandleSelector && (l = e.querySelector(t.dragHandleSelector)), !l) {
            const J = [".dialog-card-header", ".sticky-dialog-header", ".popup-header", ".dialog-card-header .sticky-dialog-header"];
            for (const K of J) {
              const Z = e.querySelector(K);
              if (Z) {
                l = Z;
                break;
              }
            }
          }
          l && (l.style.cursor = "move", l.addEventListener("mousedown", w), l.addEventListener("touchstart", w));
        }
        t.resizable && (r.value = t.width ?? r.value, d.value = t.height ?? d.value), v.value = O(), document.addEventListener("mousedown", X);
      });
    }, G = () => {
      document.removeEventListener("mousedown", X);
      const e = f.value;
      if (e) {
        let o = null;
        t.dragHandleSelector ? o = e.querySelector(t.dragHandleSelector) : o = e.querySelector(".popup-header"), o && (o.removeEventListener("mousedown", w), o.removeEventListener("touchstart", w));
      }
      (t.resetZIndexOnClose ?? !0) && ue(), t.resizable && (r.value = t.width ?? r.value, d.value = t.height ?? d.value, i("update:width", t.width ?? r.value), i("update:height", t.height ?? d.value));
    }, W = de();
    D(() => t.modelValue, (e) => {
      e ? (t.allowMultiple || W.open(t.popupId ?? null), A(), document.addEventListener("keydown", Y)) : (t.allowMultiple || W.close(t.popupId ?? null), G(), document.removeEventListener("keydown", Y));
    }), D(() => W.openPopupId.value, (e) => {
      !t.allowMultiple && t.modelValue && e !== t.popupId && i("update:modelValue", !1);
    }), D(() => t.height, (e) => {
      t.resizable && typeof e == "number" && (d.value = e);
    });
    const Y = (e) => {
      e.key === "Escape" && i("update:modelValue", !1);
    };
    return (e, o) => {
      const s = P("q-tooltip"), a = P("q-btn"), c = P("q-bar");
      return n.modelValue ? (m(), k("div", {
        key: 0,
        ref_key: "popupRef",
        ref: f,
        class: "draggable-popup",
        style: $(F.value),
        onMousedown: H(L, ["stop"]),
        onTouchstart: H(L, ["stop"])
      }, [
        x("div", re, [
          n.useHeader ? (m(), k("div", ce, [
            n.useCustomHeader ? (m(), k("div", pe, [
              z(e.$slots, "custom_header", {}, void 0, !0)
            ])) : (m(), N(c, {
              key: 1,
              class: "row justify-between q-py-lg popup-header",
              style: $(`background: ${n.color}`)
            }, {
              default: R(() => [
                x("div", he, [
                  z(e.$slots, "header", {}, void 0, !0)
                ]),
                x("div", me, ne(n.label), 1),
                x("div", ve, [
                  z(e.$slots, "header_right_slot", {}, void 0, !0),
                  n.hideCloseBtn ? _("", !0) : (m(), N(a, {
                    key: 0,
                    dense: "",
                    flat: "",
                    color: "white",
                    icon: "close",
                    size: "sm",
                    onClick: o[0] || (o[0] = (l) => i("update:modelValue", !1))
                  }, {
                    default: R(() => [
                      le(s, { class: "bg-white text-primary" }, {
                        default: R(() => [...o[1] || (o[1] = [
                          ie(" Close ", -1)
                        ])]),
                        _: 1
                      })
                    ]),
                    _: 1
                  }))
                ])
              ]),
              _: 3
            }, 8, ["style"]))
          ])) : _("", !0),
          x("div", {
            ref_key: "popupContentRef",
            ref: j,
            style: { flex: "1", "min-height": "0", position: "relative", overflow: "auto" }
          }, [
            z(e.$slots, "default", {}, void 0, !0)
          ], 512)
        ]),
        n.resizable ? (m(), k("div", {
          key: 0,
          class: "resize-handle",
          onMousedown: H(T, ["prevent"]),
          onTouchstart: H(T, ["prevent"])
        }, null, 32)) : _("", !0)
      ], 36)) : _("", !0);
    };
  }
}), ge = (n, C) => {
  const t = n.__vccOpts || n;
  for (const [i, u] of C)
    t[i] = u;
  return t;
}, xe = /* @__PURE__ */ ge(fe, [["__scopeId", "data-v-c21a96fb"]]), we = {
  install(n) {
    n.component("DraggablePopup", xe);
  }
};
export {
  xe as DraggablePopup,
  we as default
};
