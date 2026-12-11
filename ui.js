(function () {
  "use strict";

  var STORAGE_KEY = "clinic-tokens-v1";
  var PAGE_LIMIT = 20;

  var MESSAGE_SLOTS = {
    booking: "booking-message",
    call: "call-message",
    list: "list-message"
  };

  var BADGES = {
    waiting: "bg-amber-100 text-amber-800",
    called: "bg-green-100 text-green-800",
    cancelled: "bg-slate-200 text-slate-600"
  };

  var clinic = loadClinic();
  var pendingCancel = null;
  var pendingNoShow = null;

  function loadClinic() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return createClinic();
      }
      var saved = JSON.parse(raw);
      if (!saved || saved.version !== 1) {
        return createClinic();
      }
      return createClinic({ limit: saved.limit, tokens: saved.tokens });
    } catch (error) {
      return createClinic();
    }
  }

  function saveClinic() {
    var data = {
      version: 1,
      limit: PAGE_LIMIT,
      tokens: clinic.getTokens()
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      // Private mode or a full store: the page keeps working for this visit.
    }
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = text;
    }
  }

  function showMessage(slotName, text, isError) {
    Object.keys(MESSAGE_SLOTS).forEach(function (key) {
      var slot = document.getElementById(MESSAGE_SLOTS[key]);
      if (!slot) {
        return;
      }
      slot.textContent = "";
      slot.className = "min-h-6 text-sm";
    });

    var target = document.getElementById(MESSAGE_SLOTS[slotName]);
    if (!target) {
      return;
    }
    target.textContent = text;
    target.className =
      "min-h-6 text-sm " + (isError ? "text-red-600" : "text-green-700");
  }

  function cell(text, className) {
    var td = document.createElement("td");
    td.className = className;
    td.textContent = text;
    return td;
  }

  function statusCell(status) {
    var td = document.createElement("td");
    td.className = "py-2";
    var badge = document.createElement("span");
    badge.className =
      "inline-block rounded-full px-2 py-0.5 text-xs font-medium " +
      (BADGES[status] || "");
    badge.textContent = CONTENT.status[status] || status;
    td.appendChild(badge);
    return td;
  }

  function buildActionCell(token) {
    var td = document.createElement("td");
    td.className = "py-2 text-right";

    if (token.status === "waiting") {
      var button = document.createElement("button");
      button.type = "button";
      button.className =
        "rounded border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50";
      button.textContent = CONTENT.cancel.button;
      button.addEventListener("click", function () {
        openCancelDialog(token);
      });
      td.appendChild(button);
    } else if (token.status === "called") {
      var noShow = document.createElement("button");
      noShow.type = "button";
      noShow.className =
        "rounded border border-amber-300 px-3 py-1 text-xs font-medium text-amber-800 hover:bg-amber-50";
      noShow.textContent = CONTENT.noShow.button;
      noShow.addEventListener("click", function () {
        openNoShowDialog(token);
      });
      td.appendChild(noShow);
    }

    return td;
  }

  function render() {
    var tokens = clinic.getTokens();
    var tbody = document.getElementById("token-rows");
    tbody.textContent = "";

    tokens.forEach(function (token) {
      var row = document.createElement("tr");
      row.className =
        "border-b border-slate-100 last:border-0" +
        (token.status === "called" ? " bg-green-50" : "");

      row.appendChild(cell(String(token.token), "py-2 pr-3 font-medium"));
      row.appendChild(cell(token.name, "py-2 pr-3"));
      row.appendChild(cell(token.phone, "py-2 pr-3 text-slate-600"));
      row.appendChild(statusCell(token.status));
      row.appendChild(buildActionCell(token));

      tbody.appendChild(row);
    });

    var nowServing = null;
    tokens.forEach(function (token) {
      if (token.status === "called" && (nowServing === null || token.token > nowServing)) {
        nowServing = token.token;
      }
    });
    setText(
      "now-serving-value",
      nowServing === null ? CONTENT.call.noneYet : String(nowServing)
    );

    var empty = document.getElementById("empty-list");
    empty.textContent = CONTENT.list.empty;
    empty.classList.toggle("hidden", tokens.length > 0);
  }

  function openCancelDialog(token) {
    pendingCancel = token.token;
    setText("dialog-title", CONTENT.dialog.title);
    setText("dialog-text", CONTENT.dialog.question(token.token, token.name));
    var dialog = document.getElementById("cancel-dialog");
    dialog.showModal();
    document.getElementById("keep-button").focus();
  }

  function closeCancelDialog() {
    pendingCancel = null;
    var dialog = document.getElementById("cancel-dialog");
    if (dialog.open) {
      dialog.close();
    }
  }

  function cancelToken(tokenNumber) {
    var result = clinic.cancel(tokenNumber);
    closeCancelDialog();

    if (!result.ok) {
      showMessage("list", result.error, true);
      return;
    }

    saveClinic();
    render();
    showMessage("list", CONTENT.cancel.cancelled(tokenNumber), false);
  }

  function openNoShowDialog(token) {
    pendingNoShow = token.token;
    setText("noshow-title", CONTENT.dialog.noShowTitle);
    setText("noshow-text", CONTENT.dialog.noShowQuestion(token.token, token.name));
    var dialog = document.getElementById("noshow-dialog");
    dialog.showModal();
    document.getElementById("noshow-keep-button").focus();
  }

  function closeNoShowDialog() {
    pendingNoShow = null;
    var dialog = document.getElementById("noshow-dialog");
    if (dialog.open) {
      dialog.close();
    }
  }

  function markTokenNoShow(tokenNumber) {
    var result = clinic.markNoShow(tokenNumber);
    closeNoShowDialog();

    if (!result.ok) {
      showMessage("list", result.error, true);
      return;
    }

    saveClinic();
    render();
    showMessage("list", CONTENT.noShow.marked(tokenNumber), false);
  }

  function callNextPatient() {
    var result = clinic.callNext();
    if (!result.ok) {
      showMessage("call", result.error, true);
      return;
    }

    saveClinic();
    render();
    showMessage("call", CONTENT.call.called(result.token), false);
  }

  function applyContent() {
    document.title = CONTENT.title;
    setText("app-title", CONTENT.title);
    setText("app-intro", CONTENT.intro);
    setText("booking-heading", CONTENT.booking.heading);
    setText("name-label", CONTENT.booking.nameLabel);
    setText("phone-label", CONTENT.booking.phoneLabel);
    setText("book-button", CONTENT.booking.bookButton);
    setText("list-heading", CONTENT.list.heading);
    setText("col-token", CONTENT.list.columns.token);
    setText("col-name", CONTENT.list.columns.name);
    setText("col-phone", CONTENT.list.columns.phone);
    setText("col-status", CONTENT.list.columns.status);
    setText("col-action", CONTENT.list.columns.action);
    setText("call-heading", CONTENT.call.heading);
    setText("call-next-button", CONTENT.call.button);
    setText("now-serving-label", CONTENT.call.nowServing);
    setText("dialog-title", CONTENT.dialog.title);
    setText("keep-button", CONTENT.dialog.keep);
    setText("cancel-token-button", CONTENT.dialog.cancelToken);
    setText("noshow-title", CONTENT.dialog.noShowTitle);
    setText("noshow-keep-button", CONTENT.dialog.keep);
    setText("noshow-confirm-button", CONTENT.dialog.noShow);

    document.getElementById("name-input").placeholder =
      CONTENT.booking.namePlaceholder;
    document.getElementById("phone-input").placeholder =
      CONTENT.booking.phonePlaceholder;
  }

  function onBook(event) {
    event.preventDefault();

    var nameInput = document.getElementById("name-input");
    var phoneInput = document.getElementById("phone-input");
    var phone = phoneInput.value;

    if (/[^0-9\s-]/.test(phone.trim())) {
      showMessage("booking", CONTENT.messages.phoneCharacters, true);
      return;
    }

    if (phone.replace(/[^0-9]/g, "").length !== 11) {
      showMessage("booking", CONTENT.messages.phoneDigits, true);
      return;
    }

    var result = clinic.book({ name: nameInput.value, phone: phone });
    if (!result.ok) {
      showMessage("booking", result.error, true);
      return;
    }

    saveClinic();
    render();
    document.getElementById("booking-form").reset();
    showMessage("booking", CONTENT.booking.booked(result.token), false);
  }

  document.getElementById("booking-form").addEventListener("submit", onBook);
  document.getElementById("call-next-button").addEventListener("click", callNextPatient);
  document.getElementById("keep-button").addEventListener("click", closeCancelDialog);
  document.getElementById("cancel-token-button").addEventListener("click", function () {
    if (pendingCancel !== null) {
      cancelToken(pendingCancel);
    }
  });
  document.getElementById("cancel-dialog").addEventListener("close", function () {
    pendingCancel = null;
  });
  document.getElementById("noshow-keep-button").addEventListener("click", closeNoShowDialog);
  document.getElementById("noshow-confirm-button").addEventListener("click", function () {
    if (pendingNoShow !== null) {
      markTokenNoShow(pendingNoShow);
    }
  });
  document.getElementById("noshow-dialog").addEventListener("close", function () {
    pendingNoShow = null;
  });

  applyContent();
  render();
})();
