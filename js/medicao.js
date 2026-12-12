/* Medição do site (Google Analytics 4), só com consentimento do visitante.
   Para LIGAR: coloque o ID da propriedade do GA4 abaixo (ex.: 'G-ABC123XYZ').
   Enquanto estiver vazio, nada é carregado e nenhum aviso de cookies aparece. */
(function () {
    var GA_ID = '';

    var CHAVE = 'fraga_consentimento';
    var fila = [];
    var ativo = false;

    function lerConsentimento() {
        try { return window.localStorage.getItem(CHAVE); } catch (e) { return null; }
    }
    function salvarConsentimento(v) {
        try { window.localStorage.setItem(CHAVE, v); } catch (e) { /* navegador sem armazenamento */ }
    }

    function carregarGA() {
        if (ativo || !GA_ID) { return; }
        ativo = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', GA_ID, { anonymize_ip: true });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
        document.head.appendChild(s);
        fila.forEach(function (ev) { window.gtag('event', ev[0], ev[1]); });
        fila = [];
    }

    /* Usado pelo site para registrar eventos (cliques no WhatsApp, testes concluídos). */
    window.fragaEvento = function (nome, dados) {
        dados = dados || {};
        dados.pagina = location.pathname;
        if (ativo) { window.gtag('event', nome, dados); }
        else if (lerConsentimento() === 'sim') { fila.push([nome, dados]); }
    };

    /* Cliques em qualquer link do WhatsApp ou das avaliações do Google. */
    document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a') : null;
        if (!a) { return; }
        var href = a.getAttribute('href') || '';
        var origem = a.getAttribute('data-cta') || 'sem_marcacao';
        if (href.indexOf('wa.me/') !== -1) {
            window.fragaEvento('clique_whatsapp', { origem: origem });
            if (window.fragaContar) { window.fragaContar('whatsapp'); } /* só a contagem por página, sem cookie */
        }
        else if (href.indexOf('writereview') !== -1 || href.indexOf('maps?cid=') !== -1) { window.fragaEvento('clique_avaliacoes', { origem: origem }); }
    }, true);

    function aviso() {
        var div = document.createElement('div');
        div.className = 'aviso-cookies';
        div.setAttribute('role', 'region');
        div.setAttribute('aria-label', 'Aviso de cookies');
        div.innerHTML =
            '<p>Usamos cookies de medição para entender como o site é usado e melhorá-lo. ' +
            'Você pode aceitar ou recusar. <a href="/politica-de-privacidade.html">Política de privacidade</a></p>' +
            '<div><button type="button" data-v="nao">Recusar</button>' +
            '<button type="button" data-v="sim" class="aceitar">Aceitar</button></div>';
        div.addEventListener('click', function (e) {
            var v = e.target.getAttribute && e.target.getAttribute('data-v');
            if (!v) { return; }
            salvarConsentimento(v);
            div.remove();
            if (v === 'sim') { carregarGA(); }
        });
        document.body.appendChild(div);
    }

    /* Link "Preferências de cookies" na política de privacidade. */
    window.fragaRevisarCookies = function () {
        salvarConsentimento('');
        if (GA_ID) { aviso(); }
    };

    if (!GA_ID) { return; }
    var c = lerConsentimento();
    if (c === 'sim') { carregarGA(); }
    else if (c !== 'nao') {
        if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', aviso); }
        else { aviso(); }
    }
})();
