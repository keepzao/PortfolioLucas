// lab/resync.js — ressincroniza o registro do DC canônico com o ARQUIVO servido.
// Motivo (28-ago): o host pode injetar um snapshot velho do template importado; o runtime
// ignora o sibling fetch quando já há template registrado. O arquivo é a fonte da verdade.
(function () {
  function apply() {
    if (!window.__dcUpdate) return;
    fetch('Holafly App.dc.html', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var a = t.indexOf('<x-dc>');
      var b = t.lastIndexOf('</x-dc>');
      if (a < 0 || b < 0) return;
      var tpl = t.slice(a + 6, b);
      var sm = t.match(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/);
      window.__dcUpdate('Holafly App', 'html', tpl, false);
      if (sm) window.__dcUpdate('Holafly App', 'js', sm[1], false);
    }).catch(function () {});
  }
  if (document.readyState !== 'loading') apply();
  else document.addEventListener('DOMContentLoaded', apply);
  // O host pode empurrar o snapshot dele DEPOIS do boot: re-aplica para ganhar a corrida.
  window.setTimeout(apply, 1200);
  window.setTimeout(apply, 3000);
})();
