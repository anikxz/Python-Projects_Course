document.addEventListener('DOMContentLoaded', function () {

  setTimeout(function () {
    document.querySelectorAll('.flash').forEach(function (el) {
      el.style.transition = 'opacity 0.4s';
      el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 400);
    });
  }, 4000);

  const stars = document.querySelectorAll('#starRating .star');
  const ratingInput = document.getElementById('ratingInput');
  const ratingHint = document.getElementById('ratingHint');

  const labels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  if (stars.length > 0) {
    stars.forEach(function (star) {
      star.addEventListener('mouseenter', function () {
        const val = parseInt(this.dataset.value);
        stars.forEach(function (s) {
          s.style.color = parseInt(s.dataset.value) <= val ? '#f59e0b' : '#2a2a2a';
        });
        ratingHint.textContent = labels[val];
      });

      star.addEventListener('mouseleave', function () {
        const selected = ratingInput.value ? parseInt(ratingInput.value) : 0;
        stars.forEach(function (s) {
          s.style.color = parseInt(s.dataset.value) <= selected ? '#f59e0b' : '#2a2a2a';
        });
        ratingHint.textContent = selected ? labels[selected] : 'Click a star to rate';
      });

      star.addEventListener('click', function () {
        const val = parseInt(this.dataset.value);
        ratingInput.value = val;
        stars.forEach(function (s) {
          s.classList.toggle('active', parseInt(s.dataset.value) <= val);
          s.style.color = parseInt(s.dataset.value) <= val ? '#f59e0b' : '#2a2a2a';
        });
        ratingHint.textContent = '⭐ ' + labels[val];
      });
    });
  }

  const reviewForm = document.querySelector('.review-form-box form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', function (e) {
      if (!ratingInput.value) {
        e.preventDefault();
        ratingHint.textContent = '⚠️ Please select a rating!';
        ratingHint.style.color = '#f87171';
      }
    });
  }

});
