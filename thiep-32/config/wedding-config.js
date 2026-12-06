window.THIEP_VIEW = (function freeze(value) {
  if (value && typeof value === "object") { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
})({
  "schema": "thiep-view/v1",
  "template": {
    "id": "nga-hong",
    "version": "1.0.9"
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
  "weddingDate": "2027-10-24",
  "couple": {
    "groom": {
      "displayName": "Minh Tuấn",
      "fullName": "NGUYỄN MINH TUẤN",
      "parents": {
        "fatherName": "Nguyễn Văn Hải",
        "motherName": "Trần Thị Lan"
      },
      "hometown": "Hà Nội"
    },
    "bride": {
      "displayName": "Khánh Linh",
      "fullName": "TRẦN KHÁNH LINH",
      "parents": {
        "fatherName": "Trần Quốc Bảo",
        "motherName": "Lê Thị Hương"
      },
      "hometown": "Hải Phòng"
    }
  },
  "sides": {
    "groom": {
      "label": "Nhà trai",
      "startsAt": "2027-10-24T09:00:00+07:00",
      "venue": {
        "name": "Lễ thành hôn",
        "address": "Số 12 phố Minh Họa, Thanh Xuân, Hà Nội",
        "mapUrl": "https://maps.google.com/?q=21.0000,105.8000"
      },
      "schedule": [
        {
          "time": "09:00",
          "title": "Đón khách"
        },
        {
          "time": "09:30",
          "title": "Lễ ăn hỏi"
        },
        {
          "time": "10:00",
          "title": "Lễ gia tiên"
        },
        {
          "time": "10:30",
          "title": "Chụp ảnh lưu niệm"
        },
        {
          "time": "11:00",
          "title": "Tiệc thân mật"
        }
      ],
      "reception": {
        "startsAt": "2027-10-24T11:00:00+07:00",
        "lunarDate": "Ngày 25 tháng Chín năm Đinh Mùi",
        "venue": {
          "name": "Trung tâm tiệc cưới Ánh Dương",
          "address": "Số 12 phố Minh Họa, Thanh Xuân, Hà Nội",
          "mapUrl": "https://maps.google.com/?q=21.0000,105.8000"
        }
      }
    },
    "bride": {
      "label": "Nhà gái",
      "startsAt": "2027-10-24T11:00:00+07:00",
      "venue": {
        "name": "Lễ vu quy",
        "address": "Số 88 phố Minh Họa, Ngô Quyền, Hải Phòng",
        "mapUrl": "https://maps.google.com/?q=20.8600,106.6800"
      },
      "schedule": [
        {
          "time": "11:00",
          "title": "Đón khách"
        },
        {
          "time": "11:30",
          "title": "Lễ thành hôn"
        },
        {
          "time": "12:00",
          "title": "Nâng ly"
        },
        {
          "time": "12:30",
          "title": "Chụp hình"
        },
        {
          "time": "13:00",
          "title": "Tiệc thân mật"
        }
      ],
      "reception": {
        "startsAt": "2027-10-24T11:00:00+07:00",
        "lunarDate": "Ngày 25 tháng Chín năm Đinh Mùi",
        "venue": {
          "name": "Nhà hàng tiệc cưới Hoa Sen",
          "address": "Số 88 phố Minh Họa, Ngô Quyền, Hải Phòng",
          "mapUrl": "https://maps.google.com/?q=20.8600,106.6800"
        }
      }
    }
  },
  "invitation": {
    "greeting": "Trân trọng kính mời",
    "message": "Đến chung vui cùng gia đình\ntrong ngày trọng đại này."
  },
  "intro": {
    "kicker": "Gửi bạn một lời mời",
    "welcomePrefix": "Trân trọng kính mời",
    "startButtonLabel": "MỞ THIỆP",
    "titleLines": [
      "Save the Date"
    ],
    "image": {
      "id": "intro-photo",
      "url": "./assets/couple.webp",
      "alt": "Minh Tuấn và Khánh Linh bên nhau",
      "width": 1086,
      "height": 1448,
      "focalPoint": {
        "x": 0.5,
        "y": 0.35
      }
    },
    "hero": {
      "id": "hero-photo",
      "url": "./assets/couple.webp",
      "alt": "Minh Tuấn và Khánh Linh bên nhau",
      "width": 1086,
      "height": 1448,
      "focalPoint": {
        "x": 0.5,
        "y": 0.35
      }
    }
  },
  "gallery": [
    {
      "id": "album-01",
      "url": "./assets/album-01.webp",
      "alt": "Cặp đôi bên nhau",
      "width": 362,
      "height": 483
    },
    {
      "id": "album-02",
      "url": "./assets/album-02.webp",
      "alt": "Cặp đôi nắm tay dạo bước",
      "width": 362,
      "height": 483
    },
    {
      "id": "album-03",
      "url": "./assets/album-03.webp",
      "alt": "Khoảnh khắc vui vẻ của hai người",
      "width": 362,
      "height": 483
    },
    {
      "id": "album-04",
      "url": "./assets/album-04.webp",
      "alt": "Chân dung cô dâu",
      "width": 362,
      "height": 482
    },
    {
      "id": "album-05",
      "url": "./assets/album-05.webp",
      "alt": "Cô dâu bên bó hoa cưới",
      "width": 362,
      "height": 482
    },
    {
      "id": "album-06",
      "url": "./assets/album-06.webp",
      "alt": "Tay trong tay",
      "width": 362,
      "height": 482
    },
    {
      "id": "album-07",
      "url": "./assets/album-07.webp",
      "alt": "Nụ cười ngày cưới",
      "width": 362,
      "height": 483
    },
    {
      "id": "album-08",
      "url": "./assets/album-08.webp",
      "alt": "Cặp đôi trong ánh chiều",
      "width": 362,
      "height": 483
    },
    {
      "id": "album-09",
      "url": "./assets/album-09.webp",
      "alt": "Ngày mình chung đôi",
      "width": 362,
      "height": 483
    },
    {
      "id": "album-10",
      "url": "./assets/couple.webp",
      "alt": "Minh Tuấn và Khánh Linh bên nhau",
      "width": 1086,
      "height": 1448
    }
  ],
  "dressCode": {
    "message": "Bạn cứ chọn trang phục khiến mình\nthoải mái và tự tin nhất nhé.",
    "colors": [
      {
        "label": "Kem lụa",
        "value": "#F0E8D8"
      },
      {
        "label": "Hồng phấn",
        "value": "#E6C9C2"
      },
      {
        "label": "Hồng đất",
        "value": "#BD8E80"
      },
      {
        "label": "Đỏ rượu",
        "value": "#7A3540"
      },
      {
        "label": "Be cát",
        "value": "#C9B9A1"
      }
    ]
  },
  "music": {
    "track": {
      "id": "background-song",
      "url": "./assets/giai-cuu-the-gioi.mp3",
      "title": "Giải cứu thế giới"
    },
    "volume": 0.3,
    "loop": true
  },
  "wishes": {
    "maxVisibleEntries": 30
  },
  "rsvp": {
    "allowMessage": true
  },
  "gift": {
    "groom": {
      "bankName": "Ngân hàng Vietcombank",
      "accountName": "NGUYEN MINH TUAN",
      "accountNumber": "1234 5678 9999"
    },
    "bride": {
      "bankName": "Ngân hàng Minh Họa",
      "accountName": "TRAN KHANH LINH",
      "accountNumber": "0000 3333 4444"
    }
  },
  "footer": {
    "message": "Sự hiện diện của bạn\nlà niềm hạnh phúc lớn nhất\ntrong ngày trọng đại này!"
  },
  "seo": {
    "title": "Save the Date — Minh Tuấn \u0026 Khánh Linh",
    "description": "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng mình."
  },
  "templateData": {
    "sampleWishes": [
      {
        "name": "Ngọc Anh",
        "message": "Chúc hai bạn luôn giữ được sự dịu dàng và thấu hiểu dành cho nhau."
      },
      {
        "name": "Hoàng Nam",
        "message": "Chúc Minh Tuấn và Khánh Linh một đời bình an bên nhau, ngày nào cũng có thật nhiều niềm vui."
      },
      {
        "name": "Thu Hà",
        "message": "Mong ngôi nhà nhỏ của hai bạn luôn đầy ắp tiếng cười và những điều ấm áp."
      },
      {
        "name": "Minh Đức",
        "message": "Chúc mừng ngày chung đôi! Chúc hai bạn mãi nắm tay nhau qua mọi mùa trong cuộc sống."
      },
      {
        "name": "Phương Anh",
        "message": "Chúc hai bạn trăm năm hạnh phúc, luôn thương nhau như những ngày đầu."
      },
      {
        "name": "Gia Hân",
        "message": "Thật vui khi được có mặt trong ngày đặc biệt này. Chúc hai bạn một hành trình thật đẹp!"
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
