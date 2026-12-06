window.THIEP_VIEW = (function freeze(value) {
  if (value && typeof value === "object") { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
})({
  "schema": "thiep-view/v1",
  "template": {
    "id": "thiep-lua",
    "version": "1.0.15"
  },
  "mode": "publish",
  "locale": "vi-VN",
  "modules": {
    "intro": true,
    "invitation": true,
    "families": true,
    "venues": true,
    "schedules": true,
    "gallery": true,
    "dressCode": true,
    "music": true,
    "wishes": true,
    "rsvp": true,
    "gift": true,
    "footer": true
  },
  "weddingDate": "2027-11-23",
  "couple": {
    "groom": {
      "displayName": "Minh Tuấn",
      "fullName": "NGUYỄN MINH TUẤN",
      "parents": {
        "fatherName": "Nguyễn Văn Hòa",
        "motherName": "Trần Thị Lan"
      },
      "hometown": "Thành phố Hà Nội"
    },
    "bride": {
      "displayName": "Khánh Linh",
      "fullName": "LÊ KHÁNH LINH",
      "parents": {
        "fatherName": "Lê Đức Minh",
        "motherName": "Phạm Thị Hạnh"
      },
      "hometown": "Thành phố Hải Phòng"
    }
  },
  "sides": {
    "groom": {
      "label": "Nhà trai",
      "startsAt": "2027-11-23T11:00:00+07:00",
      "venue": {
        "name": "Lễ thành hôn",
        "address": "Số 360Đ Bến Vân Đồn, Quận Hoàn Kiếm, Hà Nội"
      },
      "schedule": [
        {
          "time": "09:00",
          "title": "Đón khách"
        },
        {
          "time": "09:30",
          "title": "Lễ gia tiên"
        },
        {
          "time": "10:00",
          "title": "Trao nhẫn"
        },
        {
          "time": "10:30",
          "title": "Chụp ảnh"
        },
        {
          "time": "11:00",
          "title": "Khai tiệc"
        }
      ],
      "reception": {
        "startsAt": "2027-11-23T11:00:00+07:00",
        "lunarDate": "Ngày 26 tháng Mười năm Đinh Mùi",
        "venue": {
          "name": "Trung tâm tiệc cưới Ánh Dương",
          "address": "Số 360Đ Bến Vân Đồn, Quận Hoàn Kiếm, Hà Nội"
        }
      }
    },
    "bride": {
      "label": "Nhà gái",
      "startsAt": "2027-11-22T09:00:00+07:00",
      "venue": {
        "name": "Lễ vu quy",
        "address": "Số 12 Ngõ 88 Đội Cấn, Ba Đình, Hà Nội"
      },
      "schedule": [
        {
          "time": "09:00",
          "title": "Đón khách"
        },
        {
          "time": "09:30",
          "title": "Lễ gia tiên"
        },
        {
          "time": "10:00",
          "title": "Trao nhẫn"
        },
        {
          "time": "10:30",
          "title": "Chụp ảnh"
        },
        {
          "time": "11:00",
          "title": "Khai tiệc"
        }
      ],
      "reception": {
        "startsAt": "2027-11-22T11:00:00+07:00",
        "lunarDate": "Ngày 25 tháng Mười năm Đinh Mùi",
        "venue": {
          "name": "Nhà hàng tiệc cưới Hoa Sen",
          "address": "Số 12 Ngõ 88 Đội Cấn, Ba Đình, Hà Nội"
        }
      }
    }
  },
  "invitation": {
    "greeting": "Trân trọng kính mời",
    "message": "Chúc em áo gấm lụa là\nHỷ duyên viên mãn, cửa nhà an yên\nTừ nay gió thuận mây hiền\nTrăm năm hạnh phúc, vẹn nguyên nghĩa tình!"
  },
  "intro": {
    "kicker": "THIỆP CƯỚI",
    "welcomePrefix": "Trân trọng kính mời",
    "startButtonLabel": "MỞ THIỆP",
    "titleLines": [
      "TRĂM NĂM",
      "HẠNH PHÚC"
    ],
    "image": {
      "id": "intro-photo",
      "url": "./assets/recreated/portrait.webp",
      "alt": "Chú rể áo dài đỏ đô và cô dâu áo dài trắng cầm hoa rum",
      "width": 1024,
      "height": 1536,
      "focalPoint": {
        "x": 0.5,
        "y": 0.4
      }
    },
    "hero": {
      "id": "hero-photo",
      "url": "./assets/recreated/portrait.webp",
      "alt": "Chú rể áo dài đỏ đô và cô dâu áo dài trắng cầm hoa rum",
      "width": 1024,
      "height": 1536,
      "focalPoint": {
        "x": 0.5,
        "y": 0.4
      }
    }
  },
  "gallery": [
    {
      "id": "album-01",
      "url": "./assets/recreated/album-main.webp",
      "alt": "Cô dâu chú rể tựa trán bên nhau",
      "width": 1200,
      "height": 800
    },
    {
      "id": "album-02",
      "url": "./assets/recreated/album-smile.webp",
      "alt": "Chân dung ngày chung đôi",
      "width": 800,
      "height": 1200
    },
    {
      "id": "album-03",
      "url": "./assets/recreated/portrait.webp",
      "alt": "Nụ cười hạnh phúc trong ngày cưới",
      "width": 1024,
      "height": 1536
    },
    {
      "id": "album-04",
      "url": "./assets/recreated/album-walk.webp",
      "alt": "Cùng nắm tay bước vào hành trình mới",
      "width": 800,
      "height": 1200
    },
    {
      "id": "album-05",
      "url": "./assets/recreated/album-main.webp",
      "alt": "Khoảnh khắc cô dâu chú rể bên nhau",
      "width": 1200,
      "height": 800
    },
    {
      "id": "album-06",
      "url": "./assets/recreated/album-smile.webp",
      "alt": "Nụ cười hạnh phúc trong ngày cưới",
      "width": 800,
      "height": 1200
    },
    {
      "id": "album-07",
      "url": "./assets/recreated/portrait.webp",
      "alt": "Chân dung cô dâu chú rể",
      "width": 1024,
      "height": 1536
    },
    {
      "id": "album-08",
      "url": "./assets/recreated/album-walk.webp",
      "alt": "Cùng nhau bước vào hành trình mới",
      "width": 800,
      "height": 1200
    }
  ],
  "dressCode": {
    "message": "Một vài sắc màu gợi ý để chúng ta có những bộ ảnh tuyệt vời hơn.\nBạn cứ chọn trang phục khiến mình thoải mái và tự tin nhất nhé!",
    "colors": [
      {
        "label": "Ngà",
        "value": "#E7DAD2"
      },
      {
        "label": "Hồng phấn",
        "value": "#E5A09A"
      },
      {
        "label": "Hồng đất",
        "value": "#AE5E65"
      },
      {
        "label": "Đỏ đô",
        "value": "#6B090D"
      },
      {
        "label": "Nâu be",
        "value": "#AD8D73"
      }
    ]
  },
  "music": {
    "track": {
      "id": "background-song",
      "url": "./assets/giai-cuu-the-gioi.mp3",
      "title": "Giải cứu thế giới"
    },
    "volume": 0.38,
    "loop": true
  },
  "wishes": {
    "maxVisibleEntries": 30,
    "apiUrl": "https://script.google.com/macros/s/AKfycbwpARO-N_VrscuZFh7OJZ2ITPQAdLBEU2n60RIqJF8s5tjTw7nPEnmrR41rvR2xoANP/exec"
  },
  "rsvp": {
    "allowMessage": true
  },
  "gift": {
    "groom": {
      "bankName": "Ngân hàng Minh Họa",
      "accountName": "NGUYỄN MINH TUẤN",
      "accountNumber": "0000 1111 2222",
      "qr": {
        "id": "groom-gift-qr",
        "url": "./assets/qr-groom.svg",
        "alt": "Mã QR quà mừng nhà trai"
      }
    },
    "bride": {
      "bankName": "Ngân hàng Minh Họa",
      "accountName": "LÊ KHÁNH LINH",
      "accountNumber": "0000 3333 4444",
      "qr": {
        "id": "bride-gift-qr",
        "url": "./assets/qr-bride.svg",
        "alt": "Mã QR quà mừng nhà gái"
      }
    }
  },
  "footer": {
    "message": "Cảm ơn bạn đã dành thời gian và tình cảm cho chúng mình.\nHẹn gặp bạn trong ngày vui!"
  },
  "seo": {
    "title": "Trăm năm hạnh phúc — Minh Tuấn \u0026 Khánh Linh",
    "description": "Chúc em áo gấm lụa là. Hỷ duyên viên mãn, cửa nhà an yên."
  },
  "templateData": {
    "sampleWishes": [
      {
        "name": "Minh Anh",
        "message": "Chúc hai bạn luôn đồng hành, cùng nhau đi hết những năm tháng rực rỡ của cuộc đời!"
      },
      {
        "name": "Thu Hà",
        "message": "Trăm năm hạnh phúc, luôn thương yêu và trân trọng nhau như hôm nay nhé!"
      },
      {
        "name": "Hoàng Phúc",
        "message": "Chúc mái ấm nhỏ luôn ngập tràn tiếng cười và những ngày bình yên."
      },
      {
        "name": "Thùy Linh",
        "message": "Mãi yêu thương và đồng hành cùng nhau trên mọi chặng đường nhé!"
      }
    ]
  }
});
(function () {
  if (window.THIEP_PHOTO_FRAME) return;
  var MARK = "data-thiep-frame";
  var ONCE = { once: true };
  // Bản xem trước đang chỉnh ảnh ghi đè theo media id trước khi portal gửi lại bản nháp.
  var overrides = {};
  function clamp(value, low, high) {
    return Math.min(high, Math.max(low, value));
  }
  var resolver = document.createElement("a");
  function key(src) {
    if (!src) return "";
    resolver.setAttribute("href", String(src));
    return String(resolver.href || src).split("#")[0];
  }
  function frameOf(media) {
    var point = media.focalPoint;
    var hasPoint = point && typeof point === "object" && isFinite(point.x) && isFinite(point.y);
    var zoom = clamp(Number(media.zoom) || 1, 0.2, 4);
    if (!hasPoint && zoom === 1) return null;
    return {
      point: hasPoint,
      x: hasPoint ? clamp(Number(point.x), 0, 1) : 0.5,
      y: hasPoint ? clamp(Number(point.y), 0, 1) : 0.5,
      zoom: zoom
    };
  }
  function collect(value, frames, depth) {
    if (!value || typeof value !== "object" || depth > 8) return;
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) collect(value[i], frames, depth + 1);
      return;
    }
    if (typeof value.id === "string" && typeof value.url === "string") {
      var frame = frameOf(Object.prototype.hasOwnProperty.call(overrides, value.id) ? overrides[value.id] : value);
      if (frame) {
        frames[key(value.url)] = frame;
        if (typeof value.thumbnailUrl === "string" && value.thumbnailUrl) frames[key(value.thumbnailUrl)] = frame;
      }
      return;
    }
    for (var name in value) {
      if (Object.prototype.hasOwnProperty.call(value, name)) collect(value[name], frames, depth + 1);
    }
  }
  function reset(img) {
    var own = img.getAttribute(MARK);
    img.removeAttribute(MARK);
    if (own === "point" || own === "zoom" || own === "fit" || own === "center") img.style.removeProperty("object-position");
    if (own === "fit") img.style.removeProperty("object-fit");
    if (own === "zoom" || own === "fit") {
      img.style.removeProperty("scale");
      img.style.removeProperty("transform-origin");
      img.style.removeProperty("clip-path");
    }
  }
  function pct(value) {
    return Math.round(value * 10000) / 100 + "%";
  }
  function place(img, frame) {
    var style = window.getComputedStyle(img);
    var own = img.getAttribute(MARK);
    if (style.objectFit === "contain" && own !== "fit") {
      // Ảnh xem trọn (trình xem album): điểm lấy nét là để cắt khung, ở đây
      // chỉ làm ảnh lệch khỏi giữa nên luôn canh giữa.
      if (own !== "center") reset(img);
      img.style.setProperty("object-position", "50% 50%");
      img.setAttribute(MARK, "center");
      return;
    }
    if (style.objectFit !== "cover" && own !== "fit") {
      reset(img);
      return;
    }
    var x = pct(frame.x);
    var y = pct(frame.y);
    if (frame.point || frame.zoom < 1) img.style.setProperty("object-position", x + " " + y);
    // Ảnh mẫu đã tự cắt hình (khung vòm, khung tròn) thì chỉ đặt vị trí, không phóng.
    var foreignClip = own !== "zoom" && own !== "fit" && style.clipPath && style.clipPath !== "none";
    var scale = frame.zoom;
    var fit = false;
    if (frame.zoom < 1 && !foreignClip) {
      // Thu nhỏ: ảnh "contain" (thấy trọn) phóng lại k lần quanh focalPoint, k >= 1.
      var w = img.naturalWidth;
      var h = img.naturalHeight;
      var bw = img.clientWidth;
      var bh = img.clientHeight;
      if (!w || !h || !bw || !bh) {
        if (!img.complete) img.addEventListener("load", schedule, ONCE);
        scale = 1;
      } else {
        var contain = Math.min(bw / w, bh / h);
        var cover = Math.max(bw / w, bh / h);
        scale = Math.max(1, frame.zoom * cover / contain);
        fit = true;
      }
    }
    if (fit) img.style.setProperty("object-fit", "contain");
    else if (own === "fit") img.style.removeProperty("object-fit");
    if ((scale > 1 || fit) && !foreignClip) {
      var cut = 1 - 1 / scale;
      img.style.setProperty("scale", String(scale));
      img.style.setProperty("transform-origin", x + " " + y);
      img.style.setProperty("clip-path", "inset(" + pct(frame.y * cut) + " " + pct((1 - frame.x) * cut) + " " + pct((1 - frame.y) * cut) + " " + pct(frame.x * cut) + ")");
      img.setAttribute(MARK, fit ? "fit" : "zoom");
      return;
    }
    if (own === "zoom" || own === "fit") {
      img.style.removeProperty("scale");
      img.style.removeProperty("transform-origin");
      img.style.removeProperty("clip-path");
    }
    img.setAttribute(MARK, frame.point ? "point" : "none");
  }
  function apply() {
    if (typeof document.getElementsByTagName !== "function") return;
    var frames = {};
    collect(window.THIEP_VIEW, frames, 0);
    var images = document.getElementsByTagName("img");
    for (var i = 0; i < images.length; i++) {
      var img = images[i];
      var frame = frames[key(img.getAttribute("src"))] || (img.currentSrc ? frames[key(img.currentSrc)] : null);
      if (frame) place(img, frame);
      else if (img.hasAttribute(MARK)) reset(img);
    }
  }
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function run() {
      queued = false;
      apply();
    }, 0);
  }
  window.THIEP_PHOTO_FRAME = { apply: apply, schedule: schedule, key: key, overrides: overrides };
  if (typeof MutationObserver === "function") {
    var watch = { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] };
    new MutationObserver(schedule).observe(document.documentElement, watch);
  }
  document.addEventListener("DOMContentLoaded", schedule);
  document.addEventListener("thiep:rendered", schedule);
  window.addEventListener("load", schedule);
}());
