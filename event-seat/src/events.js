(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SeatEvents = factory();
  }
})(this, function () {
  return [
    { id: 'E1', title: 'Intro to Robotics Workshop', capacity: 5 },
    { id: 'E2', title: 'Chess Club Night', capacity: 3 },
    { id: 'E3', title: 'Career Talk with Alumni', capacity: 2 }
  ];
});
