(function() {
    "use strict";
    var $ = ["groom", "bride"],
        R = {
            groom: "NHÀ TRAI",
            bride: "NHÀ GÁI"
        },
        D = {
            groom: "assets/recreated/venue-reception-light-v4.webp",
            bride: "assets/recreated/venue-home-light-v4.webp"
        },
        U = "Những lời chúc của bạn là món quà vô giá, giúp ngày vui của chúng mình thêm trọn vẹn.",
        T = null,
        K = 0,
        d = {
            mode: "",
            photos: [],
            photoIndex: 0,
            wishes: [],
            wishPage: 1,
            accounts: {},
            scheduleSide: "groom"
        };

    function r(e) {
        return typeof e == "string" ? e.trim() : ""
    }

    function Y(e, t) {
        return !!(e.modules && e.modules[t] === !0)
    }

    function p(e) {
        return document.querySelector(e)
    }

    function L(e) {
        return Array.prototype.slice.call(document.querySelectorAll(e))
    }

    function h(e, t, n) {
        var a = document.createElement(e);
        return t && (a.className = t), typeof n == "string" && (a.textContent = n), a
    }

    function B(e, t) {
        var n = "http://www.w3.org/2000/svg",
            a = document.createElementNS(n, "svg");
        t && a.setAttribute("class", t), a.setAttribute("aria-hidden", "true");
        var o = document.createElementNS(n, "use");
        return o.setAttribute("href", "#" + e), a.appendChild(o), a
    }

    function V(e, t) {
        if (e) {
            var n = r(t).split(/\r?\n/u).map(r).filter(Boolean);
            e.replaceChildren(), n.forEach(function(a, o) {
                o && e.appendChild(document.createElement("br")), e.appendChild(document.createTextNode(a))
            }), e.hidden = !n.length
        }
    }

    function J(e, t) {
        if (!e) return [];
        var n = r(t).split(/\r?\n/u).map(r).filter(Boolean);
        return e.replaceChildren.apply(e, n.map(function(a) {
            return h("span", null, a)
        })), e.hidden = !n.length, n
    }

    function E(e, t) {
        L(e).forEach(function(n) {
            n.textContent = t, n.hidden = !t
        })
    }

    function H(e, t) {
        if (e) {
            var n = t && r(t.url);
            if (e.hidden = !n, !n) {
                e.removeAttribute("src");
                return
            }
            e.getAttribute("src") !== n && (e.src = n), e.alt = r(t.alt);
            var a = t.focalPoint;
            e.style.objectPosition = a ? a.x * 100 + "% " + a.y * 100 + "%" : ""
        }
    }

    function c() {
        var e = window.THIEP_GUEST;
        return e && typeof e == "object" && e.version === 1 ? e : null
    }

    function l(e) {
        return e && e.invitationSide === "bride" ? ["bride", "groom"] : ["groom", "bride"]
    }

    function m(e) {
        var t = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/u.exec(r(e));
        return t ? {
            time: t[4] ? t[4] + ":" + t[5] : "",
            date: t[3] + "." + t[2] + "." + t[1]
        } : {
            time: "",
            date: ""
        }
    }

    function b(e) {
        var t = document.documentElement.classList.contains("invitation-open");
        L("[data-module]").forEach(function(n) {
            var a = n.getAttribute("data-module");
            n.hidden = !Y(e, a) || n.id === "welcome" && t
        })
    }

    function y(e, t) {
        var n = e.intro || {},
            a = e.couple || {};
        E("[data-groom]", r(a.groom && a.groom.displayName)), E("[data-bride]", r(a.bride && a.bride.displayName)), E("[data-kicker]", r(n.kicker));
        var o = (Array.isArray(n.titleLines) ? n.titleLines : []).map(r).filter(Boolean).slice(0, 2);
        L("[data-title-lines]").forEach(function(u) {
            u.replaceChildren.apply(u, o.map(function(v) {
                return h("span", null, v)
            })), u.hidden = !o.length
        });
        var i = o.join(" ").split(/\s+/u).filter(Boolean);
        L("[data-title-words]").forEach(function(u) {
            u.replaceChildren.apply(u, i.map(function(v) {
                return h("span", null, v)
            })), u.hidden = !i.length
        }), L("[data-start-label]").forEach(function(u) {
            u.textContent = r(n.startButtonLabel) || "MỞ THIỆP"
        }), H(p("[data-hero]"), n.hero || n.image);
        var s = r(e.invitation && e.invitation.greeting) || "Trân trọng kính mời";
        E("[data-greeting]", s.toLocaleUpperCase("vi-VN")), E("[data-guest]", t && r(t.label) || "Quý khách")
    }

    function g(e) {
        V(p("[data-invitation-message]"), e.invitation && e.invitation.message)
    }

    function x(e) {
        var t = p("#families");
        if (t) {
            var n = e.couple || {};
            t.replaceChildren.apply(t, $.map(function(a) {
                var o = n[a] || {},
                    i = o.parents || {};
                if (!r(i.fatherName) && !r(i.motherName) && !r(o.hometown)) return null;
                var s = h("article", "family-card");
                return s.appendChild(h("h3", null, R[a])), r(i.fatherName) && s.appendChild(h("p", null, "Ông: " + r(i.fatherName))), r(i.motherName) && s.appendChild(h("p", null, "Bà: " + r(i.motherName))), r(o.hometown) && s.appendChild(h("p", "city", r(o.hometown))), s
            }).filter(Boolean))
        }
    }

    function N(e, t) {
        O(e, t);
        var n = document.getElementById("venues"),
            a = n && n.closest('[data-module="venues"]');
        a && a !== n && !a.querySelector("#wedding-reception,[data-reception-section]") && (n.children.length ? a.hasAttribute("data-empty-venues") && (a.hidden = !1, a.removeAttribute("data-empty-venues")) : a.hidden || (a.hidden = !0, a.setAttribute("data-empty-venues", "")))
    }

    function O(e, t) {
        var n = p("#venues");
        if (n) {
            var a = e.sides || {};
            n.replaceChildren.apply(n, l(t).map(function(o) {
                var i = a[o] || {},
                    s = i.venue || {},
                    u = m(i.startsAt);
                if (!r(s.name) && !r(s.address) && !u.date) return null;
                var v = r(i.label) || (o === "groom" ? "Nhà trai" : "Nhà gái"),
                    f = h("article", "venue-card");
                f.setAttribute("data-side", o);
                var w = h("img", "venue-illustration");
                w.src = D[o], w.alt = "", w.loading = "lazy", f.appendChild(w);
                var S = h("div", "venue-details"),
                    C = h("h3");
                C.appendChild(B("house")), C.appendChild(document.createTextNode(v.toLocaleUpperCase("vi-VN"))), S.appendChild(C);

                function A(Ae, Ee, Ne, Le) {
                    var ae = h("p", Ae);
                    ae.appendChild(B(Ee)), ae.appendChild(h(Le, null, Ne)), S.appendChild(ae)
                }
                if (r(s.name) && A("venue-name", "pin", r(s.name), "span"), u.date && A("venue-date", "calendar", u.date, "time"), u.time && A("venue-time", "clock", u.time, "time"), r(s.address)) {
                    var ee = h("address");
                    V(ee, s.address), S.appendChild(ee)
                }
                var q = /^https:\/\//u.test(r(s.mapUrl)) ? r(s.mapUrl) : r(s.address) ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(r(s.address)) : "";
                if (q) {
                    var F = h("a", "venue-map", "CHỈ ĐƯỜNG ");
                    F.href = q, F.target = "_blank", F.rel = "noopener noreferrer", F.setAttribute("aria-label", "Chỉ đường " + v), F.setAttribute("data-action", "map.open." + o);
                    var le = "http://www.w3.org/2000/svg",
                        Q = document.createElementNS(le, "svg");
                    Q.setAttribute("class", "map-arrow"), Q.setAttribute("viewBox", "0 0 24 24"), Q.setAttribute("aria-hidden", "true");
                    var z = document.createElementNS(le, "path");
                    z.setAttribute("d", "M4 12h15m-6-6 6 6-6 6"), z.setAttribute("fill", "none"), z.setAttribute("stroke", "currentColor"), z.setAttribute("stroke-width", "1.4"), z.setAttribute("stroke-linecap", "round"), z.setAttribute("stroke-linejoin", "round"), Q.appendChild(z), F.appendChild(Q), S.appendChild(F)
                }
                return f.appendChild(S), f
            }).filter(Boolean))
        }
    }

    function I(e, t) {
        var n = e.sides && e.sides[t];
        return n && Array.isArray(n.schedule) ? n.schedule.filter(function(a) {
            return a && (r(a.time) || r(a.title))
        }) : []
    }

    function k(e, t) {
        d.scheduleSide = t;
        var n = p("#timeline");
        n && (n.replaceChildren.apply(n, I(e, t).map(function(a) {
            var o = h("li");
            o.appendChild(h("time", null, r(a.time)));
            var i = h("span", "timeline-flower");
            return i.setAttribute("aria-hidden", "true"), o.appendChild(i), o.appendChild(h("span", "event", r(a.title))), o
        })), n.setAttribute("aria-label", "Lịch trình " + (t === "groom" ? "nhà trai" : "nhà gái")), L("[data-schedule]").forEach(function(a) {
            a.setAttribute("aria-pressed", String(a.getAttribute("data-schedule") === t))
        }))
    }

    function W(e, t) {
        var n = p('[data-module="schedules"]'),
            a = l(t).filter(function(i) {
                return I(e, i).length
            });
        n && !a.length && (n.hidden = !0);
        var o = p(".schedule-tabs");
        o && (o.hidden = a.length < 2), L("[data-schedule]").forEach(function(i) {
            var s = i.getAttribute("data-schedule"),
                u = e.sides && e.sides[s];
            i.textContent = (r(u && u.label) || (s === "groom" ? "Nhà trai" : "Nhà gái")).toLocaleUpperCase("vi-VN")
        }), k(e, a[0] || "groom")
    }

    function _(e) {
        d.photos = (Array.isArray(e.gallery) ? e.gallery.slice() : []).filter(function(o) {
            return o && r(o.url)
        });
        var t = p('[data-module="gallery"]');
        t && !d.photos.length && (t.hidden = !0);
        var n = p("#album-grid");
        n && n.replaceChildren.apply(n, d.photos.map(function(o, i) {
            var s = h("button");
            s.type = "button", s.setAttribute("data-photo", String(i)), s.setAttribute("data-action", "gallery.open"), s.setAttribute("aria-label", "Mở ảnh cưới " + (i + 1));
            var u = h("div", "photo-frame"),
                v = h("img");
            return H(v, {
                url: o.thumbnailUrl || o.url,
                alt: o.alt,
                focalPoint: o.focalPoint
            }), v.loading = "lazy", u.appendChild(v), s.appendChild(u), s
        }));
        var a = p("#open-album");
        a && (a.hidden = d.photos.length < 2)
    }

    function P(e) {
        var t = d.photos.length;
        if (t) {
            d.photoIndex = (e + t) % t, H(p("#full-photo"), d.photos[d.photoIndex]);
            var n = p("#photo-counter");
            n && (n.textContent = d.photoIndex + 1 + " / " + t)
        }
    }

    function te(e) {
        var t = e.dressCode || {},
            n = (Array.isArray(t.colors) ? t.colors : []).filter(function(i) {
                return i && /^#[0-9a-fA-F]{6}$/u.test(r(i.value))
            }),
            a = p("#swatches");
        a && (a.replaceChildren.apply(a, n.map(function(i) {
            var s = h("div", "swatch");
            s.setAttribute("role", "listitem"), s.setAttribute("aria-label", r(i.label) || r(i.value));
            var u = h("i");
            return u.style.setProperty("--color", r(i.value)), u.setAttribute("aria-hidden", "true"), s.appendChild(u), s
        })), a.hidden = !n.length), J(p("#dress-note"), t.message);
        var o = p('[data-module="dressCode"]');
        o && !n.length && !r(t.message) && (o.hidden = !0)
    }
    var re = !1;

    function ie() {
        var e = window.__THIEP_WISHES__;
        return d.mode !== "demo" && e && typeof e.list == "function" && typeof e.submit == "function" ? e : null
    }

    function ue() {
        var e = ie();
        if (!(!e || re)) {
            re = !0;
            var t = document.querySelector('[name="wishName"]');
            t && !t.value && r(e.guestLabel) && (t.defaultValue = r(e.guestLabel), t.value = r(e.guestLabel)), e.list().then(function(n) {
                var a = {};
                d.wishes.forEach(function(i) {
                    i.id && (a[i.id] = !0)
                });
                var o = (Array.isArray(n) ? n : []).filter(function(i) {
                    return i && r(i.name) && r(i.message) && !a[i.id]
                }).map(function(i) {
                    return {
                        id: i.id,
                        name: r(i.name),
                        message: r(i.message),
                        remote: !0
                    }
                });
                o.length && (d.wishes = d.wishes.concat(o), G(1))
            })
        }
    }

    function de(e) {
        var t = e.templateData || {},
            n = d.mode === "demo" && Array.isArray(t.sampleWishes) ? t.sampleWishes : [];
        d.wishes = d.wishes.filter(function(a) {
            return a.local || a.remote
        }).concat(n.filter(function(a) {
            return a && r(a.message)
        }).map(function(a) {
            return {
                name: r(a.name),
                message: r(a.message)
            }
        })), G(1)
    }

    function G() {
        var list = p("#wish-list"),
            pagination = p("#wish-pagination");
        if (!list) return;
        var cards = d.wishes.map(function(wish) {
            var card = h("article", "wish-card");
            card.appendChild(h("p", "wish-message", wish.message));
            card.appendChild(h("p", "wish-name", wish.name));
            return card
        });
        if (!cards.length) {
            var prompt = h("article", "wish-card wish-prompt");
            prompt.appendChild(h("p", "wish-message", U));
            cards.push(prompt)
        }
        list.replaceChildren.apply(list, cards);
        if (pagination) pagination.replaceChildren()
    }

    function ce() {
        var e = window.__THIEP_DELIVERY__,
            t = e && e.version === 1 && e.rsvp;
        return t && typeof t == "object" ? t : {}
    }

    function he(e) {
        var t = p("#rsvp-form");
        if (t) {
            var n = ce();
            L('#rsvp-form input[name="response"]').forEach(function(u) {
                u.checked = n.response ? n.response === u.value : u.value === "yes"
            });
            var a = p("#rsvp-message-field"),
                o = !(e.rsvp && e.rsvp.allowMessage === !1);
            a && (a.hidden = !o);
            var i = p("#rsvp-message");
            i && (i.disabled = !o, i.value = o && r(n.message) ? r(n.message) : "");
            var s = p("#rsvp-status");
            s && !n.response && (s.hidden = !0, s.textContent = "")
        }
    }

    function pe(e) {
        var t = e.gift || {},
            n = p("#gifts");
        if (d.accounts = {}, !!n) {
            var a = $.map(function(i) {
                var s = t[i];
                if (!s || !r(s.accountNumber) && !(s.qr && r(s.qr.url))) return null;
                var u = h("article", "gift-card");
                if (u.appendChild(h("h3", null, R[i])), s.qr && r(s.qr.url)) {
                    var v = h("img");
                    H(v, {
                        url: s.qr.url,
                        alt: r(s.qr.alt) || "Mã QR quà mừng " + R[i].toLowerCase()
                    }), v.width = 200, v.height = 200, v.loading = "lazy", u.appendChild(v)
                }
                if (r(s.bankName) && u.appendChild(h("p", "gift-bank", /^ngân hàng/i.test(r(s.bankName)) ? r(s.bankName) : "Ngân hàng " + r(s.bankName))), r(s.accountName) && u.appendChild(h("p", "gift-owner", r(s.accountName).toLocaleUpperCase("vi-VN"))), r(s.accountNumber)) {
                    d.accounts[i] = r(s.accountNumber).replace(/\s/gu, ""), u.appendChild(h("p", "account", "STK: " + r(s.accountNumber)));
                    var f = h("button", null, "Sao chép tài khoản");
                    f.type = "button", f.setAttribute("data-copy", i), f.setAttribute("data-action", "gift.open." + i), f.setAttribute("aria-label", "Sao chép số tài khoản " + R[i].toLowerCase()), u.appendChild(f)
                }
                return u
            }).filter(Boolean);
            n.replaceChildren.apply(n, a);
            var o = p('[data-module="gift"]');
            o && !a.length && (o.hidden = !0)
        }
    }

    function me(e) {
        var t = J(p("#thanks-message"), e.footer && e.footer.message),
            n = p('[data-module="footer"]');
        n && !t.length && (n.hidden = !0)
    }

    function fe(e) {
        var t = p("#music"),
            n = p("#music-toggle"),
            a = Y(e, "music") && e.music && e.music.track,
            o = a ? r(a.url) : "";
        if (n && (n.hidden = !o), !!t) {
            if (!o) {
                t.pause(), t.getAttribute("src") && (t.removeAttribute("src"), t.load()), j();
                return
            }
            t.getAttribute("src") !== o && (t.src = o), t.loop = e.music.loop !== !1;
            var i = Number(e.music.volume);
            t.volume = i >= 0 && i <= 1 ? i : .38, j()
        }
    }

    function j() {
        var e = p("#music"),
            t = p("#music-toggle");
        if (!(!e || !t)) {
            var n = !e.paused;
            t.setAttribute("aria-pressed", String(n)), t.setAttribute("aria-label", n ? "Tạm dừng nhạc nền" : "Phát nhạc nền");
            var a = t.querySelector("span");
            a && (a.textContent = n ? "TẮT NHẠC" : "PHÁT NHẠC")
        }
    }

    function oe() {
        var e = p("#music");
        !e || !e.getAttribute("src") || !e.paused || Promise.resolve(e.play()).then(j).catch(function() {})
    }

    function X(e) {
        var t = p("#toast");
        t && (t.textContent = e, t.classList.add("show"), clearTimeout(K), K = setTimeout(function() {
            t.classList.remove("show")
        }, 3200))
    }

    function ne(e) {
        !e || e.open || typeof e.showModal != "function" || (e.showModal(), document.body.classList.add("modal-open"))
    }

    function ve(e) {
        var t = e.target && e.target.closest ? e.target : null;
        if (t) {
            var n = t.closest("[data-close]");
            if (n) {
                var a = n.closest("dialog");
                a && a.open && a.close();
                return
            }
            if (t.tagName === "DIALOG" && t.open) {
                var o = t.getBoundingClientRect();
                (e.clientX < o.left || e.clientX > o.right || e.clientY < o.top || e.clientY > o.bottom) && t.close();
                return
            }
            var i = t.closest("[data-photo]");
            if (i) {
                P(Number(i.getAttribute("data-photo"))), ne(p("#photo-dialog"));
                return
            }
            var s = t.closest("[data-schedule]");
            if (s) {
                k(d.view, s.getAttribute("data-schedule"));
                return
            }
            var u = t.closest("[data-page]");
            if (u) {
                u.disabled || G(Number(u.getAttribute("data-page")));
                return
            }
            var v = t.closest("[data-copy]");
            if (v) {
                var f = d.accounts[v.getAttribute("data-copy")] || "";
                if (!f) return;
                var w = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(f) : Promise.reject();
                Promise.resolve(w).then(function() {
                    X("Đã sao chép số tài khoản.")
                }, function() {
                    X("Số tài khoản: " + f)
                });
                return
            }
            var S = t.closest("[data-action]"),
                C = S ? S.getAttribute("data-action") : "";
            if (C === "invitation.start") oe();
            else if (C === "gallery.open") P(0), ne(p("#photo-dialog"));
            else if (C === "gallery.previous") P(d.photoIndex - 1);
            else if (C === "gallery.next") P(d.photoIndex + 1);
            else if (C === "wishes.open") ne(p("#wish-dialog"));
            else if (C === "music.toggle") {
                var A = p("#music");
                if (!A || !A.getAttribute("src")) return;
                A.paused ? oe() : (A.pause(), j())
            }
        }
    }

    function ge(e) {
        var t = p("#photo-dialog");
        t && t.open && (e.key === "ArrowLeft" && P(d.photoIndex - 1), e.key === "ArrowRight" && P(d.photoIndex + 1))
    }

    function be(e) {
        var t = e.target,
            n = t && t.getAttribute ? t.getAttribute("data-form") : "";
        if (n) {
            if (e.preventDefault(), n === "wishes") {
                var a = r(t.elements.wishName && t.elements.wishName.value),
                    o = r(t.elements.wishMessage && t.elements.wishMessage.value);
                if (!a || !o) return;
                var i = {
                    name: a,
                    message: o,
                    local: !0
                };
                d.wishes.unshift(i), G(1);
                var s = t.closest("dialog");
                s && s.open && s.close(), t.reset();
                var u = ie();
                if (!u) {
                    X(d.mode === "demo" ? "Đây là bản xem trước nên nội dung chưa được gửi." : "Cảm ơn bạn vì lời chúc yêu thương!");
                    return
                }
                u.submit({
                    name: a,
                    message: o
                }).then(function(f) {
                    if (f && f.ok) {
                        f.wish && f.wish.id && (i.id = f.wish.id), X("Cảm ơn bạn vì lời chúc yêu thương!");
                        return
                    }
                    d.wishes = d.wishes.filter(function(w) {
                        return w !== i
                    }), G(1), t.elements.wishName && (t.elements.wishName.value = a), t.elements.wishMessage && (t.elements.wishMessage.value = o), X(f && f.reason === "limit" ? "Bạn đã gửi đủ số lời chúc cho thiệp này." : "Chưa gửi được lời chúc. Bạn thử lại nhé.")
                });
                return
            }
            var v = p("#rsvp-status");
            v && (v.textContent = d.mode === "demo" ? "Đây là bản xem trước nên nội dung chưa được gửi." : "Vui lòng mở thiệp bằng đường link riêng được gửi cho bạn để xác nhận tham dự.", v.hidden = !1)
        }
    }

    function ye() {
        document.querySelector("dialog[open]") || document.body.classList.remove("modal-open")
    }
    var Z = null;

    function we(e) {
        e.target.closest && e.target.closest("#photo-dialog") && (Z = e.changedTouches[0].clientX)
    }

    function Ce(e) {
        if (Z !== null) {
            var t = e.changedTouches[0].clientX - Z;
            Z = null, Math.abs(t) > 45 && P(d.photoIndex + (t < 0 ? 1 : -1))
        }
    }
    window.THIEP_RENDER = function(e) {
        if (!(!e || typeof e != "object")) {
            T && T.abort(), T = new AbortController, d.view = e, d.mode = r(e.mode);
            var t = c();
            b(e), y(e, t), g(e), x(e), N(e, t), W(e, t), _(e), te(e), de(e), ue(), he(e), pe(e), me(e), fe(e);
            var n = e.seo || {};
            r(n.title) && (document.title = r(n.title));
            var a = document.querySelector('meta[name="description"]');
            a && a.setAttribute("content", r(n.description));
            var o = {
                signal: T.signal
            };
            document.addEventListener("click", ve, o), document.addEventListener("keydown", ge, o), document.addEventListener("submit", be, o), document.addEventListener("touchstart", we, {
                signal: T.signal,
                passive: !0
            }), document.addEventListener("touchend", Ce, {
                signal: T.signal,
                passive: !0
            }), L("dialog").forEach(function(s) {
                s.addEventListener("close", ye, o)
            });
            var i = p("#music");
            i && (i.addEventListener("play", j, o), i.addEventListener("pause", j, o)), window.addEventListener("pagehide", function() {
                i && i.pause()
            }, o), document.dispatchEvent(new CustomEvent("thiep:rendered"))
        }
    };

    function se() {
        window.THIEP_VIEW && window.THIEP_RENDER(window.THIEP_VIEW)
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", se, {
        once: !0
    }) : se()
})(), (function() {
    if (window.__thiepFamilyAlign) return;
    window.__thiepFamilyAlign = 1;
    var $ = ".city,.hometown,.family-address,.familyCity,address",
        R = /^(Ông|Bà)(\s|:)/;

    function D(c) {
        for (var l = 0; c;) l += c.offsetTop, c = c.offsetParent;
        return l
    }

    function M(c) {
        for (var l = 0; c;) l += c.offsetLeft, c = c.offsetParent;
        return l
    }

    function U(c) {
        return !!(c && !c.hidden && c.getClientRects().length)
    }

    function T(c) {
        var l = c.querySelector($);
        if (l) return U(l) && l.textContent.trim() ? l : null;
        if (l = c.lastElementChild, !l || !/^(P|EM|SMALL)$/.test(l.tagName)) return null;
        var m = l.textContent.trim();
        return m && !R.test(m) && U(l) ? l : null
    }

    function K(c) {
        var l = c.querySelectorAll(".groomFamily,.brideFamily");
        l.length || (l = c.children);
        for (var m = [], b = 0; b < l.length; b++) U(l[b]) && l[b].getAttribute("aria-hidden") !== "true" && m.push(l[b]);
        return m
    }

    function d(c) {
        for (var l = c.querySelectorAll("[data-family-align]"), m = 0; m < l.length; m++) l[m].style.removeProperty("margin-top"), l[m].removeAttribute("data-family-align");
        for (l = c.querySelectorAll("[data-family-fit]"), m = 0; m < l.length; m++) l[m].style.removeProperty("font-size"), l[m].style.removeProperty("white-space"), l[m].removeAttribute("data-family-fit")
    }

    function r(c) {
        for (var l = [], m = 0; m < c.length; m++)
            for (var b = c[m].querySelectorAll("p,h3,h4,.parentName"), y = 0; y < b.length; y++) {
                var g = b[y];
                U(g) && R.test(g.textContent.trim()) && !g.querySelector("p,h3,h4") && (g.__familyCard = c[m], l.push(g))
            }
        return l
    }

    function Y(c) {
        var l = getComputedStyle(c);
        return c.clientWidth - (parseFloat(l.paddingLeft) || 0) - (parseFloat(l.paddingRight) || 0)
    }

    function p(c, l) {
        for (var m = document.documentElement.clientWidth || innerWidth, b = l.offsetWidth > 0, y = b ? Math.max(M(l), 0) : 0, g = b ? Math.min(M(l) + l.offsetWidth, m) : m, x = 0; x < c.length; x++) {
            var N = c[x],
                O = N.__familyCard,
                I = document.createRange();
            I.selectNodeContents(N);
            var k = I.getBoundingClientRect(),
                W = N.getBoundingClientRect(),
                _ = M(N);
            if (N.scrollWidth > N.clientWidth + 1 || k.width > Y(O) + 1 || _ + k.right - W.left > g + 1 || _ + k.left - W.left < y - 1) return !0
        }
        return !1
    }

    function L(c, l) {
        var m = r(c);
        if (m.length) {
            var b = m.map(function(g) {
                return parseFloat(getComputedStyle(g).fontSize) || 0
            });
            if (m.forEach(function(g) {
                    g.setAttribute("data-family-fit", ""), g.style.setProperty("white-space", "nowrap", "important")
                }), !!p(m, l)) {
                for (var y = .96; y >= .7; y -= .03)
                    if (m.forEach(function(g, x) {
                            g.style.setProperty("font-size", (b[x] * y).toFixed(2) + "px", "important")
                        }), !p(m, l)) return;
                m.forEach(function(g) {
                    g.style.removeProperty("font-size"), g.style.setProperty("white-space", "normal", "important")
                })
            }
        }
    }

    function h(c) {
        d(c);
        var l = K(c);
        if (l.length && (L(l, c), l.length === 2)) {
            var m = l[0],
                b = l[1];
            if (!(Math.abs(D(m) - D(b)) > 2)) {
                var y = M(m),
                    g = M(b);
                if (!(y === g || Math.min(y + m.offsetWidth, g + b.offsetWidth) - Math.max(y, g) > 2)) {
                    var x = T(m),
                        N = T(b);
                    if (!(!x || !N))
                        for (var O = 0; O < 3; O++) {
                            var I = D(x),
                                k = D(N),
                                W = Math.round(Math.abs(I - k));
                            if (W < 2) return;
                            var _ = I < k ? x : N,
                                P = _.previousElementSibling;
                            P && P.matches(".fine-rule,.family-line,hr") && (_ = P);
                            var te = parseFloat(getComputedStyle(_).marginTop) || 0;
                            _.style.setProperty("margin-top", te + W + "px", "important"), _.setAttribute("data-family-align", "")
                        }
                }
            }
        }
    }
    var B = [],
        V = 0;

    function J() {
        V = 0;
        for (var c = 0; c < B.length; c++) h(B[c])
    }

    function E() {
        V || (V = requestAnimationFrame(J))
    }

    function H() {
        ["families", "family"].forEach(function(c) {
            var l = document.getElementById(c);
            !l || l.__familyAlign || (l.__familyAlign = 1, B.push(l), window.MutationObserver && new MutationObserver(E).observe(l, {
                childList: !0,
                subtree: !0,
                characterData: !0
            }), window.ResizeObserver && new ResizeObserver(E).observe(l))
        }), E()
    }
    document.addEventListener("thiep:rendered", E), document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", H) : H(), document.fonts && document.fonts.ready && document.fonts.ready.then(E), window.addEventListener("load", E), window.addEventListener("resize", E)
})();
