(function (root, factory) {
  root.SeatUi = factory(root.SeatEvents, root.SeatCore);
})(this, function (events, core) {
  const messages = {
    OK: 'Seats confirmed.',
    INVALID_NAME: 'Enter a valid full name.',
    INVALID_EMAIL: 'Enter a valid email address.',
    INVALID_SEATS: 'Seats must be a whole number from 1 to 4.',
    UNKNOWN_EVENT: 'Choose an event from the list.',
    DUPLICATE: 'This email already has a request for this event.',
    FULL: 'Not enough seats left for this event.'
  };

  function formatResult(result) {
    let text = messages[result.code];
    if (result.ok) {
      text += ' Thanks, ' + result.name + '. Confirmation: ' + result.confirmation +
        '. Seats left: ' + result.remaining + '.';
    } else if (result.code === 'FULL') {
      text += ' Seats left: ' + result.remaining + '.';
    }
    return text;
  }

  function render(doc, out, result) {
    out.className = result.ok ? 'ok' : 'error';
    out.textContent = '';
    const label = doc.createElement('strong');
    label.textContent = result.code;
    out.appendChild(label);
    out.appendChild(doc.createTextNode(' ' + formatResult(result)));
  }

  function start(doc) {
    const registry = core.createRegistry(events);
    const select = doc.getElementById('event');
    events.forEach(function (e) {
      const option = doc.createElement('option');
      option.value = e.id;
      option.textContent = e.title + ' (' + e.capacity + ' seats)';
      select.appendChild(option);
    });
    doc.getElementById('request-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      const result = registry.request({
        eventId: select.value,
        fullName: doc.getElementById('name').value,
        email: doc.getElementById('email').value,
        seats: doc.getElementById('seats').value
      });
      render(doc, doc.getElementById('result'), result);
    });
  }

  return { start: start, formatResult: formatResult };
});
