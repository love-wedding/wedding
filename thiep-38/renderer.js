(function () {
    "use strict";
    var k = "sen-3",
        U = {
            groom: "Nhà trai",
            bride: "Nhà gái"
        },
        G = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"],
        D = `Hãy là người đầu tiên gửi lời chúc
đến hai bạn nhé!`,
        P = 2,
        x = null,
        W = 0,
        m = {
            view: null,
            mode: "",
            photos: [],
            photoIndex: 0,
            wishes: [],
            wishPage: 0,
            gift: {}
        };

    function a(e) {
        return typeof e == "string" ? e.trim() : ""
    }

    function v(e) {
        return a(e).toLocaleUpperCase("vi-VN")
    }

    function b(e, t) {
        return !!(e.modules && e.modules[t] === !0)
    }

    function i(e, t) {
        return (t || document).querySelector(e)
    }

    function p(e, t) {
        return Array.prototype.slice.call((t || document).querySelectorAll(e))
    }

    function A(e, t, r) {
        var n = document.createElement(e);
        return t && (n.className = t), typeof r == "string" && (n.textContent = r), n
    }

    function L(e, t) {
        if (e) {
            var r = (Array.isArray(t) ? t.join(`
`) : a(t)).split(/\r?\n/u).map(a).filter(Boolean);
            e.replaceChildren(), r.forEach(function (n, s) {
                s && e.appendChild(document.createElement("br")), e.appendChild(document.createTextNode(n))
            }), e.hidden = !r.length
        }
    }

    function g(e, t, r) {
        p(e, r).forEach(function (n) {
            n.textContent = t, n.hidden = !t
        })
    }

    function M(e, t) {
        if (e) {
            var r = t && a(t.url);
            if (e.hidden = !r, !r) {
                e.removeAttribute("src");
                return
            }
            e.getAttribute("src") !== r && (e.src = r), e.alt = a(t.alt);
            var n = t.focalPoint;
            e.style.objectPosition = n && isFinite(n.x) && isFinite(n.y) ? n.x * 100 + "% " + n.y * 100 + "%" : ""
        }
    }

    // function ie() {
    //     var e = window.THIEP_GUEST;
    //     return e && typeof e == "object" && e.version === 1 ? e : null
    // }
    function ie() {
    var e = window.THIEP_GUEST;

    // Ưu tiên tên được hệ thống truyền vào
    if (e && typeof e === "object" && e.version === 1) {
        return e;
    }

    // Lấy tên khách từ URL parameter
    var params = new URLSearchParams(window.location.search);
    var guest = params.get("guest");

    if (guest && guest.trim()) {
        return {
            version: 1,
            label: guest.trim()
        };
    }

    return null;
}

    function B(e) {
        return e && e.invitationSide === "bride" ? ["bride", "groom"] : ["groom", "bride"]
    }

    function I(e, t) {
        var r = e.sides && e.sides[t];
        return a(r && r.label) || U[t]
    }

    function z(e) {
        var t = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/u.exec(a(e));
        if (!t) return null;
        var r = new Date(Date.UTC(Number(t[1]), Number(t[2]) - 1, Number(t[3]))).getUTCDay();
        return {
            year: t[1],
            month: t[2],
            day: t[3],
            weekday: G[r],
            time: t[4] ? t[4] + ":" + t[5] : ""
        }
    }

    function oe(e) {
        if (/^https:\/\//u.test(a(e.mapUrl))) return a(e.mapUrl);
        var t = [a(e.name), a(e.address)].filter(Boolean).join(", ").replace(/\n/gu, ", ");
        return a(e.address) ? "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(t) : ""
    }

    function X(e, t, r, n) {
        if (e) {
            var s = oe(t);
            if (e.hidden = !s, !s) {
                e.removeAttribute("href");
                return
            }
            e.href = s, e.setAttribute("data-action", "map.open." + r), e.setAttribute("aria-label", "Xem chỉ đường " + n.toLowerCase())
        }
    }

    function se(e) {
        var t = document.body.classList.contains("invitation-opened");
        p("[data-module]").forEach(function (r) {
            var n = r.getAttribute("data-module");
            r.hidden = !b(e, n) || r.id === "welcome-screen" && t
        })
    }

    function de(e, t) {
        var r = e.intro || {},
            n = e.couple || {};
        g("[data-groom]", a(n.groom && n.groom.displayName)), g("[data-bride]", a(n.bride && n.bride.displayName)), g("[data-kicker]", a(r.kicker) || "Trăm năm hạnh phúc"), g("[data-welcome-prefix]", a(r.welcomePrefix) || "Trân trọng kính mời"), g("[data-start-label]", a(r.startButtonLabel) || "Mở thiệp");
        var s = r.hero || r.image;
        M(i("[data-hero]"), s);
        var o = i(".hero-frame");
        o && (o.hidden = !(s && a(s.url))), g("[data-greeting]", a(e.invitation && e.invitation.greeting) || "Trân trọng kính mời");
        var d = t && a(t.label) || "Quý khách";
        g("[data-guest]", d), p(".custom-guest-name").forEach(function (u) {
            u.classList.toggle("long-name", d.length > 28)
        })
    }

    function ue(e) {
        var t = i("[data-invitation-message]");
        L(t, e.invitation && e.invitation.message), t && t.hidden && L(t, `Đến chung vui cùng gia đình
trong ngày trọng đại này.`)
    }

    function ce(e, t) {
        var r = e.couple || {},
            n = p("[data-family-slot]"),
            s = 0;
        B(t).forEach(function (u) {
            var l = r[u] || {},
                c = l.parents || {},
                h = [];
            if (a(c.fatherName) && h.push("Ông " + a(c.fatherName)), a(c.motherName) && h.push("Bà " + a(c.motherName)), !(!h.length && !a(l.hometown))) {
                var f = n[s++];
                f && (f.hidden = !1, f.setAttribute("data-side", u), g("h3", I(e, u), f), L(i(".parents", f), h.join(`
`)), g(".hometown", a(l.hometown), f))
            }
        }), n.slice(s).forEach(function (u) {
            u.hidden = !0
        });
        var o = i("#families");
        o && o.classList.toggle("single", s < 2);
        var d = i('[data-module="families"]');
        d && !s && (d.hidden = !0)
    }

    function le(e, t) {
        var r = e.sides || {},
            n = p("[data-venue-slot]"),
            s = 0;
        B(t).forEach(function (d) {
            var u = r[d] || {},
                l = u.venue || {},
                c = z(u.startsAt);
            if (!(!a(l.name) && !a(l.address) && !c)) {
                var h = n[s++];
                if (h) {
                    h.hidden = !1, h.setAttribute("data-side", d);
                    var f = I(e, d);
                    g(".event-side", f, h), g("h3", a(l.name), h);
                    var w = i(".event-date", h),
                        y = i("time", h);
                    w && (w.hidden = !c), y && (y.replaceChildren(), c && (y.setAttribute("datetime", c.year + "-" + c.month + "-" + c.day + (c.time ? "T" + c.time : "")), y.appendChild(document.createTextNode(Number(c.day) + " tháng " + Number(c.month) + " ")), y.appendChild(A("span", null, "•")), y.appendChild(document.createTextNode(" " + c.year + (c.time ? " " : ""))), c.time && y.appendChild(A("b", null, c.time)))), L(i(".event-address", h), l.address), X(i(".directions", h), l, d, f)
                }
            }
        }), n.slice(s).forEach(function (d) {
            d.hidden = !0
        });
        var o = i('[data-module="venues"]');
        o && !s && (o.hidden = !0)
    }

    function K(e, t) {
        var r = e.sides && e.sides[t],
            n = r && r.reception;
        if (!n || typeof n != "object") return null;
        var s = n.venue || {};
        return a(s.name) || a(s.address) || z(n.startsAt) ? n : null
    }

    function Q(e, t, r) {
        p("[" + e + "]").forEach(function (n) {
            var s = n.getAttribute(e) === t;
            n.setAttribute("aria-selected", String(s)), n.setAttribute("aria-pressed", String(s)), n.tabIndex = s ? 0 : -1
        }), ["groom", "bride"].forEach(function (n) {
            var s = i("#" + r + n);
            s && (s.hidden = n !== t)
        })
    }

    function Y(e) {
        Q("data-reception", e, "reception-")
    }

    function fe(e, t) {
        var r = i("[data-reception-section]");
        if (r) {
            var n = B(t),
                s = n.filter(function (l) {
                    return K(e, l)
                });
            r.hidden = !b(e, "venues") || !s.length, n.forEach(function (l) {
                var c = K(e, l),
                    h = i('[data-reception="' + l + '"]');
                h && (h.hidden = !c, h.textContent = I(e, l));
                var f = i("#reception-" + l);
                if (!(!f || !c)) {
                    var w = c.venue || {},
                        y = z(c.startsAt),
                        C = i(".party-when", f);
                    if (C && (C.hidden = !y), y) {
                        g(".party-weekday", y.weekday, f), g(".party-date", y.day, f), g(".party-month", "Tháng " + Number(y.month) + " · " + y.year, f);
                        var S = i(".party-time", f);
                        S && (S.hidden = !y.time), g(".party-time strong", y.time, f), C && C.classList.toggle("no-time", !y.time)
                    }
                    var T = a(c.lunarDate);
                    g(".party-lunar", T ? "Nhằm " + T.charAt(0).toLowerCase() + T.slice(1) + " (Âm lịch)" : "", f);
                    var E = i(".party-date-band", f);
                    E && (E.hidden = !y && !T);
                    var N = i(".party-venue", f),
                        F = !!(a(w.name) || a(w.address));
                    N && (N.hidden = !F), g("h3", "Địa điểm tiệc " + I(e, l).toLowerCase(), f), g(".party-place", a(w.name), f), L(i(".party-address", f), w.address), X(i(".directions", f), w, l, "tiệc " + I(e, l))
                }
            });
            var o = i(".reception-tabs");
            if (o) {
                o.hidden = s.length < 2;
                var d = i('[data-reception="' + n[0] + '"]'),
                    u = i('[data-reception="' + n[1] + '"]');
                d && u && o.replaceChildren(d, u)
            }
            s.length && Y(s[0])
        }
    }

    function J(e, t) {
        var r = e.sides && e.sides[t];
        return r && Array.isArray(r.schedule) ? r.schedule.filter(function (n) {
            return n && (a(n.time) || a(n.title))
        }).slice(0, 5) : []
    }

    function $(e) {
        Q("data-schedule", e, "schedule-")
    }

    function he(e, t) {
        var r = B(t),
            n = r.filter(function (l) {
                return J(e, l).length
            });
        r.forEach(function (l) {
            var c = i("#schedule-" + l);
            if (c) {
                var h = [];
                J(e, l).forEach(function (w) {
                    h.push(A("dt", null, a(w.time))), h.push(A("dd", null, a(w.title)))
                }), c.replaceChildren.apply(c, h);
                var f = i('[data-schedule="' + l + '"]');
                f && (f.hidden = !h.length, f.textContent = I(e, l))
            }
        });
        var s = i(".schedule-tabs");
        if (s) {
            s.hidden = n.length < 2;
            var o = i('[data-schedule="' + r[0] + '"]'),
                d = i('[data-schedule="' + r[1] + '"]');
            o && d && s.replaceChildren(o, d)
        }
        var u = i('[data-module="schedules"]');
        u && (u.classList.toggle("schedule-single-tab", n.length < 2), n.length || (u.hidden = !0)), $(n[0] || r[0])
    }

    function me(e) {
        m.photos = (Array.isArray(e.gallery) ? e.gallery.slice() : []).filter(function (o) {
            return o && a(o.url)
        });
        var t = m.photos.length,
            r = i('[data-module="gallery"]');
        r && !t && (r.hidden = !0), p(".album-print").forEach(function (o, d) {
            var u = m.photos[d];
            M(i("img", o), u ? {
                url: u.thumbnailUrl || u.url,
                alt: u.alt,
                focalPoint: u.focalPoint
            } : null), o.hidden = !u, o.setAttribute("aria-label", "Mở ảnh " + (d + 1) + (u && a(u.alt) ? ": " + a(u.alt) : ""))
        });
        var n = i(".album-scatter");
        n && n.setAttribute("data-count", String(Math.min(t, 6)));
        var s = i(".album-more");
        s && (s.hidden = t < 2)
    }

    function _(e) {
        var t = m.photos.length;
        t && (m.photoIndex = (e + t) % t, M(i("#album-large-image"), m.photos[m.photoIndex]), g(".album-counter", m.photoIndex + 1 + " / " + t))
    }

    function pe(e) {
        var t = e.dressCode || {},
            r = (Array.isArray(t.colors) ? t.colors : []).filter(function (o) {
                return o && /^#[0-9a-fA-F]{6}$/u.test(a(o.value))
            }).slice(0, 5),
            n = i("#dress-palette");
        n && (n.hidden = !r.length, n.textContent = "", r.forEach(function (o) {
            var d = document.createElement("span");
            d.className = "dress-dot", d.style.backgroundColor = a(o.value), d.title = a(o.label) || a(o.value), n.appendChild(d)
        }), n.setAttribute("aria-label", "Màu trang phục gợi ý: " + r.map(function (o) {
            return a(o.label) || a(o.value)
        }).join(", "))), L(i("#dress-note"), t.message);
        var s = i('[data-module="dressCode"]');
        s && !r.length && !a(t.message) && (s.hidden = !0)
    }
    var Z = !1;

    function ee() {
        var e = window.__THIEP_WISHES__;
        return m.mode !== "demo" && e && typeof e.list == "function" && typeof e.submit == "function" ? e : null
    }

    function ve() {
        var e = ee();
        if (!(!e || Z)) {
            Z = !0;
            var t = i('[name="wishName"]');
            t && !t.value && a(e.guestLabel) && (t.defaultValue = a(e.guestLabel), t.value = a(e.guestLabel)), e.list().then(function (r) {
                var n = {};
                m.wishes.forEach(function (o) {
                    o.id && (n[o.id] = !0)
                });
                var s = (Array.isArray(r) ? r : []).filter(function (o) {
                    return o && a(o.name) && a(o.message) && !n[o.id]
                }).map(function (o) {
                    return {
                        id: o.id,
                        name: a(o.name),
                        message: a(o.message),
                        remote: !0
                    }
                });
                s.length && (m.wishes = m.wishes.concat(s), O(0))
            }, function () { })
        }
    }

    function ge(e) {
        var t = e.templateData && e.templateData[k] || e.templateData || {},
            r = m.mode === "demo" && Array.isArray(t.sampleWishes) ? t.sampleWishes : [];
        m.wishes = m.wishes.filter(function (n) {
            return n.local || n.remote
        }).concat(r.filter(function (n) {
            return n && a(n.message)
        }).map(function (n) {
            return {
                name: a(n.name),
                message: a(n.message)
            }
        })), O(0)
    }

    function O(e) {
        var t = i("#wish-list"),
            r = i(".wish-pagination");
        if (t) {
            var n = m.wishes.length;
            if (!n) {
                var s = A("p", "wish-message wish-empty");
                L(s, D), t.replaceChildren(s), r && r.replaceChildren();
                return
            }
            var o = Math.ceil(n / P);
            if (m.wishPage = Math.max(0, Math.min(e, o - 1)), t.replaceChildren.apply(t, m.wishes.slice(m.wishPage * P, m.wishPage * P + P).map(function (c) {
                var h = A("article", "wish-card"),
                    f = A("p", "wish-message");
                return L(f, c.message), h.appendChild(f), c.name && h.appendChild(A("p", "wish-author", c.name)), h
            })), !!r) {
                var d = [];
                if (o > 1)
                    for (var u = 0; u < o; u++) {
                        var l = A("button", null, String(u + 1));
                        l.type = "button", l.setAttribute("data-wish-page", String(u)), l.setAttribute("aria-label", "Trang lời chúc " + (u + 1)), u === m.wishPage && l.setAttribute("aria-current", "page"), d.push(l)
                    }
                r.replaceChildren.apply(r, d)
            }
        }
    }

    function be() {
        var e = window.__THIEP_DELIVERY__,
            t = e && e.version === 1 && e.rsvp;
        return t && typeof t == "object" ? t : {}
    }

    function ye(e) {
        var t = i("#rsvp-form");
        if (t) {
            var r = be();
            p('#rsvp-form input[name="response"]').forEach(function (u) {
                u.checked = r.response ? r.response === u.value : u.value === "yes"
            });
            var n = !(e.rsvp && e.rsvp.allowMessage === !1),
                s = i("#rsvp-message-field");
            s && (s.hidden = !n);
            var o = i("#rsvp-message");
            o && (o.disabled = !n, o.value = n && a(r.message) ? a(r.message) : "");
            var d = i("#rsvp-status");
            d && !r.response && (d.hidden = !0, d.textContent = "")
        }
    }

    function we(e, t) {
        var r = e.gift || {};
        m.gift = {};
        var n = 0,
            s = i(".gift-houses"),
            o = B(t);
        if (o.forEach(function (c) {
            var h = i('[data-gift-house="' + c + '"]'),
                f = i('[data-gift-side="' + c + '"]'),
                w = r[c],
                y = w ? a(w.accountNumber) : "",
                C = w && w.qr && a(w.qr.url) ? w.qr : null,
                S = !!(y || C);
            if (h && (h.hidden = !S), !(!S || !f)) {
                n++;
                var T = I(e, c);
                h && g("h3", T, h), g("h2", T, f), m.gift[c] = y.replace(/\s/gu, ""), g(".gift-bank", a(w.bankName), f), g(".gift-holder", v(w.accountName), f), g(".gift-account", y, f);
                var E = i(".gift-copy", f);
                E && (E.hidden = !y, E.setAttribute("data-copy", m.gift[c]), E.setAttribute("aria-label", "Sao chép số tài khoản " + T.toLowerCase()));
                var N = i(".gift-qr", f);
                M(i(".gift-qr-image", f), C ? {
                    url: C.url,
                    alt: a(C.alt) || "Mã QR quà mừng " + T.toLowerCase()
                } : null), N && (N.hidden = !C), g(".gift-status", "", f)
            }
        }), s) {
            var d = i('[data-gift-house="' + o[0] + '"]'),
                u = i('[data-gift-house="' + o[1] + '"]');
            d && u && s.replaceChildren(d, u)
        }
        var l = i('[data-module="gift"]');
        l && (l.classList.toggle("gift-single", n === 1), n || (l.hidden = !0))
    }

    function Ae(e) {
        var t = i("#thanks-message");
        L(t, e.footer && e.footer.message), t && t.hidden && L(t, `Cảm ơn bạn đã dành thời gian
và tình cảm cho chúng mình.
Hẹn gặp bạn trong ngày vui!`)
    }

    function Ee(e) {
        var t = i("#wedding-music"),
            r = i("#music-toggle"),
            n = b(e, "music") && e.music && e.music.track,
            s = n ? a(n.url) : "",
            o = document.body.classList.contains("invitation-opened");
        if (r && (r.hidden = !s || !o), !!t) {
            if (!s) {
                t.pause(), t.getAttribute("src") && (t.removeAttribute("src"), t.load()), R();
                return
            }
            t.getAttribute("src") !== s && (t.src = s), t.loop = e.music.loop !== !1;
            var d = Number(e.music.volume);
            t.volume = d >= 0 && d <= 1 ? d : .38, R()
        }
    }

    function R() {
        var e = i("#wedding-music"),
            t = i("#music-toggle");
        if (!(!e || !t)) {
            var r = !e.paused && !e.ended;
            t.setAttribute("aria-pressed", String(r)), t.setAttribute("aria-label", r ? "Tắt nhạc nền" : "Phát nhạc nền"), t.title = r ? "Tắt nhạc nền" : "Phát nhạc nền"
        }
    }

    function te() {
        var e = i("#wedding-music");
        !e || !e.getAttribute("src") || !e.paused || Promise.resolve(e.play()).then(R).catch(function () { })
    }

    function H(e) {
        var t = i("#page-toast");
        if (t) {
            var r = document.querySelector("dialog[open]");
            r && t.parentNode !== r ? r.appendChild(t) : !r && t.parentNode !== document.body && document.body.appendChild(t), t.textContent = e, t.classList.add("show"), clearTimeout(W), W = setTimeout(function () {
                t.classList.remove("show")
            }, 3200)
        }
    }

    function V(e) {
        !e || e.open || typeof e.showModal != "function" || (e.showModal(), document.body.classList.add("modal-open"))
    }

    function Ce(e) {
        var t = e.target && e.target.closest ? e.target : null;
        if (t) {
            var r = t.closest("[data-close]");
            if (r) {
                var n = r.closest("dialog");
                n && n.open && n.close();
                return
            }
            if (t.tagName === "DIALOG" && t.open) {
                t.close();
                return
            }
            var s = t.closest("[data-photo]");
            if (s) {
                _(Number(s.getAttribute("data-photo"))), V(i("#album-viewer"));
                return
            }
            var o = t.closest("[data-schedule]");
            if (o) return $(o.getAttribute("data-schedule"));
            var d = t.closest("[data-reception]");
            if (d) return Y(d.getAttribute("data-reception"));
            var u = t.closest("[data-wish-page]");
            if (u) {
                O(Number(u.getAttribute("data-wish-page")));
                var l = i('[data-wish-page="' + m.wishPage + '"]');
                l && l.focus({
                    preventScroll: !0
                });
                return
            }
            var c = t.closest("[data-copy]");
            if (c) {
                var h = c.getAttribute("data-copy") || "";
                if (!h) return;
                var f = c.closest("dialog") && i(".gift-status", c.closest("dialog")),
                    w = function (ae) {
                        f ? f.textContent = ae : H(ae)
                    },
                    y = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(h) : Promise.reject();
                Promise.resolve(y).then(function () {
                    w("Đã sao chép số tài khoản.")
                }, function () {
                    w("Số tài khoản: " + h)
                });
                return
            }
            if (t.closest("[data-back-to-top]")) {
                var C = i("#dau-thiep"),
                    S = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
                C && !C.hidden ? C.scrollIntoView({
                    behavior: S ? "auto" : "smooth",
                    block: "start"
                }) : window.scrollTo({
                    top: 0,
                    behavior: S ? "auto" : "smooth"
                });
                return
            }
            var T = t.closest("[data-action]"),
                E = T ? T.getAttribute("data-action") : "";
            if (E === "invitation.start") te();
            else if (E === "gallery.open") _(0), V(i("#album-viewer"));
            else if (E === "gallery.previous") _(m.photoIndex - 1);
            else if (E === "gallery.next") _(m.photoIndex + 1);
            else if (E === "wishes.open") {
                var N = i(".wish-error");
                N && (N.textContent = ""), V(i("#wish-dialog"))
            } else if (E === "gift.open.groom" || E === "gift.open.bride") {
                var F = i('[data-gift-side="' + E.slice(10) + '"]');
                F && g(".gift-status", "", F), V(F)
            } else if (E === "music.toggle") {
                var j = i("#wedding-music");
                if (!j || !j.getAttribute("src")) return;
                j.paused ? te() : (j.pause(), R())
            }
        }
    }

    function xe(e) {
        var t = e.target && e.target.closest ? e.target.closest("[data-schedule],[data-reception]") : null;
        if (t && ["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(e.key) >= 0) {
            e.preventDefault();
            var r = t.hasAttribute("data-schedule") ? "data-schedule" : "data-reception",
                n = p("[" + r + "]").filter(function (l) {
                    return !l.hidden
                }).map(function (l) {
                    return l.getAttribute(r)
                }),
                s = n.indexOf(t.getAttribute(r)),
                o = e.key === "Home" ? n[0] : e.key === "End" ? n[n.length - 1] : n[(s + (e.key === "ArrowLeft" ? n.length - 1 : 1)) % n.length];
            r === "data-schedule" ? $(o) : Y(o);
            var d = i("[" + r + '="' + o + '"]');
            d && d.focus();
            return
        }
        var u = i("#album-viewer");
        u && u.open && (e.key === "ArrowLeft" && _(m.photoIndex - 1), e.key === "ArrowRight" && _(m.photoIndex + 1))
    }

    function Le(e) {
        var t = e.target,
            r = t && t.getAttribute ? t.getAttribute("data-form") : "";
        if (r) {
            if (e.preventDefault(), r === "wishes") {
                var n = i(".wish-error"),
                    s = a(t.elements.wishName && t.elements.wishName.value),
                    o = a(t.elements.wishMessage && t.elements.wishMessage.value),
                    rel = a(t.elements.wishRelation && t.elements.wishRelation.value),
                    att = a(t.elements.wishAttend && t.elements.wishAttend.value);
                if (!s || !o || !att) {
                    n && (n.textContent = "Bạn điền tên, chọn tham dự và nhập lời chúc nhé.");
                    return
                }
                if (m.mode === "demo") {
                    window.Swal && Swal.fire({
                        icon: "info",
                        title: "Bản xem trước",
                        text: "Lời chúc chưa được gửi.",
                        confirmButtonText: "Đã hiểu",
                        confirmButtonColor: "#9b5960"
                    });
                    return
                }
                var payload = new FormData();
                payload.append("full_name", s);
                payload.append("relation", rel);
                payload.append("message", o);
                payload.append("attend", att);
                if (window.Swal) Swal.fire({
                    target: t.closest("dialog"),
                    title: "Đang gửi lời chúc",
                    text: "Chờ chúng mình một chút nhé…",
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    didOpen: function () {
                        Swal.showLoading();
                    }
                });
                fetch(window.__THIEP_SHEET_API__, {
                    method: "POST",
                    body: payload,
                    mode: "no-cors"
                }).then(function () {
                    t.reset();
                    var dlg = t.closest("dialog");
                    dlg && dlg.open && dlg.close();
                    window.Swal && Swal.fire({
                        icon: "success",
                        title: "Đã gửi lời chúc",
                        text: "Cảm ơn bạn đã gửi lời yêu thương đến chúng mình!",
                        confirmButtonText: "Đóng",
                        confirmButtonColor: "#9b5960"
                    })
                }).catch(function () {
                    window.Swal && Swal.fire({
                        icon: "error",
                        title: "Chưa gửi được",
                        text: "Bạn kiểm tra kết nối rồi thử lại nhé.",
                        confirmButtonText: "Thử lại sau",
                        confirmButtonColor: "#9b5960"
                    })
                });
                return
            }
            var c = i("#rsvp-status");
            c && (c.textContent = m.mode === "demo" ? "Đây là bản xem trước nên nội dung chưa được gửi." : "Vui lòng mở thiệp bằng đường link riêng được gửi cho bạn để xác nhận tham dự.", c.hidden = !1)
        }
    }

    function Te() {
        document.querySelector("dialog[open]") || document.body.classList.remove("modal-open");
        var e = i("#page-toast");
        e && e.parentNode !== document.body && !(e.parentNode && e.parentNode.open) && document.body.appendChild(e)
    }
    var q = null;

    function Se(e) {
        e.target.closest && e.target.closest(".album-large") && (q = {
            x: e.changedTouches[0].clientX,
            y: e.changedTouches[0].clientY
        })
    }

    function Ne(e) {
        if (q) {
            var t = e.changedTouches[0].clientX - q.x,
                r = e.changedTouches[0].clientY - q.y;
            q = null, Math.abs(t) > 45 && Math.abs(t) > Math.abs(r) * 1.5 && _(m.photoIndex + (t < 0 ? 1 : -1))
        }
    }

    function Pe(e) {
        p("img[data-extra-photo]").forEach(function (n) {
            n.hasAttribute("data-default-src") || n.setAttribute("data-default-src", n.getAttribute("src") || ""), n.hasAttribute("data-default-alt") || n.setAttribute("data-default-alt", n.getAttribute("alt") || "");
            var s = e.extra && e.extra[n.getAttribute("data-extra-photo")],
                o = s && a(s.url),
                d = n.parentElement;
            o ? (M(n, s), a(s.alt) || (n.alt = n.getAttribute("data-default-alt"))) : m.mode === "demo" ? M(n, {
                url: n.getAttribute("data-default-src"),
                alt: n.getAttribute("data-default-alt")
            }) : M(n, null), d && (d.hidden = n.hidden)
        });
        var t = i(".thankyou-inner"),
            r = i(".thankyou-scene");
        t && r && t.classList.toggle("no-scene", r.hidden), ne()
    }

    function ne() {
        var e = i(".schedule-photos");
        if (e) {
            var t = p("figure", e).filter(function (r) {
                return !r.hidden
            }).length;
            e.setAttribute("data-count", String(t))
        }
    }
    window.THIEP_RENDER = function (e) {
        if (!(!e || typeof e != "object")) {
            x && x.abort(), x = new AbortController, m.view = e, m.mode = a(e.mode);
            var t = ie(),
                r = [se, de, ue, ce, le, fe, he, me, pe, ge, ve, ye, we, Ae, Pe, Ee];
            r.forEach(function (u) {
                try {
                    u(e, t)
                } catch (l) {
                    window.console && console.error("Thiệp Sen 3:", l)
                }
            }), ne();
            var n = e.seo || {};
            a(n.title) && (document.title = a(n.title));
            var s = i('meta[name="description"]');
            s && s.setAttribute("content", a(n.description));
            var o = {
                signal: x.signal
            };
            document.addEventListener("click", Ce, o), document.addEventListener("keydown", xe, o), document.addEventListener("submit", Le, o), document.addEventListener("touchstart", Se, {
                signal: x.signal,
                passive: !0
            }), document.addEventListener("touchend", Ne, {
                signal: x.signal,
                passive: !0
            }), p("dialog").forEach(function (u) {
                u.addEventListener("close", Te, o)
            });
            var d = i("#wedding-music");
            d && (d.addEventListener("play", R, o), d.addEventListener("pause", R, o), d.addEventListener("ended", R, o)), document.addEventListener("visibilitychange", function () {
                document.hidden && d && d.pause()
            }, o), window.addEventListener("pagehide", function () {
                d && d.pause()
            }, o);
            try {
                document.dispatchEvent(new CustomEvent("thiep:rendered"))
            } catch { }
        }
    };

    function re() {
        window.THIEP_VIEW && window.THIEP_RENDER(window.THIEP_VIEW)
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", re, {
        once: !0
    }) : re()
})(), (function () {
    if (window.__thiepGuestFit) return;
    window.__thiepGuestFit = 1;
    var k = ".custom-guest-name,[data-guest]";

    function U(a) {
        var v = document.createRange();
        return v.selectNodeContents(a), v
    }

    function G(a) {
        for (var v = U(a).getClientRects(), b = {}, i = 0, p = 0; p < v.length; p++)
            if (!(v[p].width < 1)) {
                var A = Math.round(v[p].top / 4);
                b[A] || (b[A] = 1, i++)
            } return i
    }

    function D(a, v) {
        if (G(a) > v || getComputedStyle(a).display !== "inline" && a.scrollWidth > a.clientWidth + 1) return !1;
        var b = U(a).getBoundingClientRect(),
            i = document.documentElement.clientWidth;
        return b.left >= -1 && b.right <= i + 1
    }

    function P(a) {
        if (a.style.removeProperty("font-size"), a.style.removeProperty("white-space"), !a.textContent.trim() || !a.getClientRects().length) return;
        var v = parseFloat(getComputedStyle(a).fontSize);
        if (!v || D(a, 1)) return;
        var b = Math.max(v * .5, 18),
            i = Math.max(v * .55, b),
            p;
        if (b >= v) return;

        function A(L) {
            a.style.setProperty("font-size", L.toFixed(2) + "px", "important")
        }
        for (p = v * .95; p >= i; p *= .95)
            if (A(p), D(a, 1)) return;
        for ((getComputedStyle(a).whiteSpace.indexOf("nowrap") >= 0 || getComputedStyle(a).textWrapMode === "nowrap") && a.style.setProperty("white-space", "normal", "important"), p = v; p >= b; p *= .95)
            if (A(p), D(a, 2)) return;
        A(b)
    }

    function x() {
        for (var a = document.querySelectorAll(k), v = 0; v < a.length; v++) P(a[v]);
        m(a)
    }
    var W = window.ResizeObserver ? new ResizeObserver(function (a) {
        for (var v = 0; v < a.length; v++) {
            var b = a[v].target,
                i = Math.round(b.clientWidth);
            if (b.__guestFitW !== i) {
                b.__guestFitW = i;
                for (var p = b.querySelectorAll(k), A = 0; A < p.length; A++) p[A].parentElement === b && P(p[A])
            }
        }
    }) : null;

    function m(a) {
        if (W)
            for (var v = 0; v < a.length; v++) {
                var b = a[v].parentElement;
                b && !b.__guestFitObserved && (b.__guestFitObserved = 1, W.observe(b))
            }
    }
    document.addEventListener("thiep:rendered", function () {
        x()
    }), document.addEventListener("thiep:guest-fit", function () {
        x()
    }), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", x) : x(), document.fonts && document.fonts.ready && document.fonts.ready.then(x), window.addEventListener("load", x)
})();