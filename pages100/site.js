// USS-NIMITZ-FURY public site — minimal, error-free by design.
document.addEventListener("DOMContentLoaded", function () {
  var year = new Date().getFullYear();
  document.querySelectorAll("footer").forEach(function (f) {
    f.textContent += " · " + year;
  });
});
