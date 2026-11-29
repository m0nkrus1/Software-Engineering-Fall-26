(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SeatValidation = factory();
  }
})(this, function () {
  const NAME_PATTERN = /^\p{L}[\p{L} .'-]{1,39}$/u;
  const EMAIL_PATTERN = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
  const EMAIL_MAX_LENGTH = 60;
  const SEATS_MIN = 1;
  const SEATS_MAX = 4;

  function text(value) {
    return value === undefined || value === null ? '' : String(value);
  }

  function validate(input, events) {
    const event = events.find(function (e) {
      return e.id === input.eventId;
    });
    if (!event) {
      return { ok: false, code: 'UNKNOWN_EVENT' };
    }
    const fullName = text(input.fullName).trim();
    if (!NAME_PATTERN.test(fullName)) {
      return { ok: false, code: 'INVALID_NAME' };
    }
    const email = text(input.email).trim().toLowerCase();
    if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
      return { ok: false, code: 'INVALID_EMAIL' };
    }
    const seatsText = text(input.seats).trim();
    if (!/^[0-9]+$/.test(seatsText)) {
      return { ok: false, code: 'INVALID_SEATS' };
    }
    const seats = Number(seatsText);
    if (seats < SEATS_MIN || seats > SEATS_MAX) {
      return { ok: false, code: 'INVALID_SEATS' };
    }
    return {
      ok: true,
      value: { eventId: input.eventId, fullName: fullName, email: email, seats: seats }
    };
  }

  return { validate: validate };
});
