function createClinic(savedData) {
  let limit = 20;
  let tokens = [];

  const isValidStatus = (status) =>
    status === "waiting" || status === "called" || status === "cancelled";

  function normalizePhone(value) {
    return String(value == null ? "" : value).replace(/[^0-9]/g, "");
  }

  function isNameText(text) {
    const trimmed = String(text == null ? "" : text).trim();
    if (trimmed.length < 1) return false;
    return /[A-Za-z]/.test(trimmed);
  }

  let validData = true;

  if (savedData && typeof savedData === "object") {
    if (savedData.limit !== undefined) {
      if (typeof savedData.limit === "number" && Number.isInteger(savedData.limit) && savedData.limit >= 1) {
        limit = savedData.limit;
      } else {
        validData = false;
      }
    }

    if (validData && savedData.tokens !== undefined) {
      if (Array.isArray(savedData.tokens)) {
        const seenTokens = new Set();
        const loadedTokens = [];

        for (const t of savedData.tokens) {
          if (
            t &&
            typeof t === "object" &&
            typeof t.token === "number" &&
            Number.isInteger(t.token) &&
            t.token > 0 &&
            !seenTokens.has(t.token) &&
            typeof t.name === "string" &&
            typeof t.phone === "string" &&
            isValidStatus(t.status)
          ) {
            seenTokens.add(t.token);
            loadedTokens.push({
              token: t.token,
              name: t.name,
              phone: t.phone,
              status: t.status
            });
          } else {
            validData = false;
            break;
          }
        }

        if (validData) {
          tokens = loadedTokens;
        }
      } else {
        validData = false;
      }
    }
  }

  if (!validData) {
    limit = 20;
    tokens = [];
  }

  function countTaken() {
    return tokens.filter(
      (t) => t.status === "waiting" || t.status === "called"
    ).length;
  }

  function nextTokenNumber() {
    let max = 0;
    for (const t of tokens) {
      if (t.token > max) max = t.token;
    }
    return max + 1;
  }

  function book(input) {
    const name = String(input && input.name != null ? input.name : "").trim();
    const phone = String(input && input.phone != null ? input.phone : "").trim();

    if (!isNameText(name)) {
      return { ok: false, error: "Name is required and must contain at least one letter." };
    }

    if (/[^0-9\s-]/.test(phone)) {
      return { ok: false, error: "Phone number can only contain digits, spaces, and dashes." };
    }

    const phoneDigits = normalizePhone(phone);
    if (phoneDigits.length < 5) {
      return { ok: false, error: "Phone number must have at least 5 digits." };
    }

    const hasWaitingSamePhone = tokens.some(
      (t) => t.status === "waiting" && normalizePhone(t.phone) === phoneDigits
    );
    if (hasWaitingSamePhone) {
      return { ok: false, error: "This phone number already has a waiting token." };
    }

    if (countTaken() >= limit) {
      return { ok: false, error: "The clinic is full for today. No more tokens can be booked." };
    }

    const token = nextTokenNumber();
    tokens.push({
      token: token,
      name: name,
      phone: phone,
      status: "waiting"
    });

    return { ok: true, token: token };
  }

  function cancel(tokenNumber) {
    const found = tokens.find((t) => t.token === tokenNumber);
    if (!found) {
      return { ok: false, error: "No token has that number." };
    }
    if (found.status === "called") {
      return { ok: false, error: "Token " + tokenNumber + " has already been called and cannot be cancelled." };
    }
    if (found.status === "cancelled") {
      return { ok: false, error: "Token " + tokenNumber + " is already cancelled." };
    }
    found.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    let lowest = null;
    for (const t of tokens) {
      if (t.status === "waiting" && (lowest === null || t.token < lowest.token)) {
        lowest = t;
      }
    }
    if (lowest === null) {
      return { ok: false, error: "Nobody is waiting right now." };
    }
    lowest.status = "called";
    return { ok: true, token: lowest.token };
  }

  function markNoShow(tokenNumber) {
    const found = tokens.find((t) => t.token === tokenNumber);
    if (!found) {
      return { ok: false, error: "No token has that number." };
    }
    if (found.status === "waiting") {
      return { ok: false, error: "Token " + tokenNumber + " has not been called yet." };
    }
    if (found.status === "cancelled") {
      return { ok: false, error: "Token " + tokenNumber + " is already cancelled." };
    }
    found.status = "cancelled";
    return { ok: true };
  }

  function getTokens() {
    return tokens.map(t => ({
      token: t.token,
      name: t.name,
      phone: t.phone,
      status: t.status
    }));
  }

  return {
    book,
    cancel,
    callNext,
    markNoShow,
    getTokens
  };
}
