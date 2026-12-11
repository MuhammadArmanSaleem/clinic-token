// All user-facing text for the Clinic Tokens page lives here.
const CONTENT = {
  title: "Clinic Tokens",
  intro: "Book a token for each patient and keep the queue in order.",
  booking: {
    heading: "Book a token",
    nameLabel: "Name",
    namePlaceholder: "e.g. Ahmed",
    phoneLabel: "Phone",
    phonePlaceholder: "e.g. 03001234567",
    bookButton: "Book",
    booked: function (token) {
      return "Token " + token + " booked.";
    }
  },
  messages: {
    phoneCharacters: "The phone can only contain digits, spaces and dashes.",
    phoneDigits: "The phone must be exactly 11 digits, like 03001234567."
  },
  list: {
    heading: "All tokens",
    empty: "No tokens yet.",
    columns: {
      token: "Token",
      name: "Name",
      phone: "Phone",
      status: "Status",
      action: ""
    }
  },
  cancel: {
    button: "Cancel",
    cancelled: function (token) {
      return "Token " + token + " cancelled.";
    }
  },
  noShow: {
    button: "No-show",
    marked: function (token) {
      return "Token " + token + " marked as a no-show.";
    }
  },
  dialog: {
    title: "Cancel this token?",
    question: function (token, name) {
      return "Token " + token + " for " + name + " will be cancelled.";
    },
    keep: "Keep",
    cancelToken: "Cancel token",
    noShowTitle: "Mark this patient as a no-show?",
    noShowQuestion: function (token, name) {
      return "Token " + token + " for " + name + " did not come.";
    },
    noShow: "Mark no-show"
  },
  call: {
    heading: "Call the next patient",
    button: "Call next",
    nowServing: "Now serving",
    noneYet: "None yet",
    called: function (token) {
      return "Now serving token " + token + ".";
    }
  },
  status: {
    waiting: "Waiting",
    called: "Called",
    cancelled: "Cancelled"
  }
};
