(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./validation'));
  } else {
    root.SeatCore = factory(root.SeatValidation);
  }
})(this, function (validation) {
  function createRegistry(events) {
    const remaining = {};
    const registrations = [];
    events.forEach(function (e) {
      remaining[e.id] = e.capacity;
    });

    function request(input) {
      const checked = validation.validate(input, events);
      if (!checked.ok) {
        return { ok: false, code: checked.code };
      }
      const v = checked.value;
      const duplicate = registrations.some(function (r) {
        return r.eventId === v.eventId && r.email === v.email;
      });
      if (duplicate) {
        return { ok: false, code: 'DUPLICATE' };
      }
      if (v.seats > remaining[v.eventId]) {
        return { ok: false, code: 'FULL', remaining: remaining[v.eventId] };
      }
      remaining[v.eventId] -= v.seats;
      const count =
        registrations.filter(function (r) {
          return r.eventId === v.eventId;
        }).length + 1;
      registrations.push({ eventId: v.eventId, email: v.email, seats: v.seats });
      return {
        ok: true,
        code: 'OK',
        name: v.fullName,
        confirmation: v.eventId + '-' + String(count).padStart(3, '0'),
        remaining: remaining[v.eventId]
      };
    }

    function remainingFor(eventId) {
      return remaining[eventId];
    }

    return { request: request, remainingFor: remainingFor };
  }

  return { createRegistry: createRegistry };
});
