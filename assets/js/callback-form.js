// "Ring mig op" form: send in the background to the Cloudflare Worker (worker/callback) and show the result.
(function () {
  document.querySelectorAll('form.callback-form').forEach(function (form) {
    var status = form.querySelector('.callback-status');
    var button = form.querySelector('button[type=submit]');

    function show(text, ok) {
      status.textContent = text;
      status.className = 'callback-status ' + (ok ? 'is-ok' : 'is-error');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.action || form.getAttribute('action') === '') {
        show(form.dataset.error, false);
        return;
      }
      button.disabled = true;
      show(form.dataset.sending, true);
      fetch(form.action, { method: 'POST', body: new FormData(form) })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return res.ok && d.ok; }); })
        .catch(function () { return false; })
        .then(function (ok) {
          if (ok) {
            form.reset();
            show(form.dataset.sent, true);
          } else {
            show(form.dataset.error, false);
            button.disabled = false;
          }
          if (window.turnstile) window.turnstile.reset();
        });
    });
  });
})();
