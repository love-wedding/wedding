(function () {
  "use strict";
  var endpoint = window.THIEP_VIEW && window.THIEP_VIEW.wishes && window.THIEP_VIEW.wishes.apiUrl;
  if (!endpoint) return;

  var cachedWishes = [];
  window.__THIEP_WISHES__ = {
    list: function () {
      return fetch(endpoint).then(function (response) {
        if (!response.ok) throw new Error("Wishes request failed");
        return response.json();
      }).then(function (data) {
        cachedWishes = Array.isArray(data) ? data : [];
        return cachedWishes;
      }).catch(function () { return cachedWishes; });
    },
    submit: function () { return Promise.resolve({ ok: false }); }
  };

  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || form.id !== "wish-form") return;
    event.preventDefault();
    event.stopImmediatePropagation();

    var data = new FormData(form);
    var wish = {
      name: String(data.get("wishName") || "").trim(),
      relation: String(data.get("relation") || "").trim(),
      message: String(data.get("wishMessage") || "").trim(),
      attend: String(data.get("attend") || "").trim()
    };
    if (!wish.name || !wish.relation || !wish.message || !wish.attend) return;

    if (window.Swal) Swal.fire({
      title: "Đang gửi lời chúc",
      text: "Chờ chúng mình một chút nhé…",
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: function () { Swal.showLoading(); }
    });

    var body = new URLSearchParams();
    body.set("full_name", wish.name);
    body.set("relation", wish.relation);
    body.set("message", wish.message);
    body.set("attend", wish.attend);
    fetch(endpoint, { method: "POST", mode: "no-cors", body: body }).then(function () {
      cachedWishes.unshift({ name: wish.name, message: wish.message, time: new Date().toISOString() });
      var list = document.getElementById("wish-list");
      if (list) {
        var card = document.createElement("article");
        card.className = "wish-card";
        var message = document.createElement("p");
        message.className = "wish-message";
        message.textContent = wish.message;
        var name = document.createElement("p");
        name.className = "wish-name";
        name.textContent = wish.name;
        card.append(message, name);
        list.prepend(card);
      }
      var dialog = form.closest("dialog");
      if (dialog && dialog.open) dialog.close();
      form.reset();
      if (window.Swal) Swal.fire({
        icon: "success",
        title: "Gửi lời chúc thành công!",
        text: "Cảm ơn bạn đã gửi lời chúc đến cô dâu chú rể.",
        confirmButtonText: "Đóng",
        confirmButtonColor: "#781c28"
      });
    }).catch(function () {
      if (window.Swal) Swal.fire({
        icon: "error",
        title: "Chưa gửi được lời chúc",
        text: "Bạn kiểm tra kết nối rồi thử lại nhé.",
        confirmButtonText: "Đã hiểu",
        confirmButtonColor: "#781c28"
      });
    });
  }, true);
})();
