/* "A gente te chama": formulário opcional no fim dos testes.
   Só envia se a pessoa preencher e marcar o aceite (LGPD). Vai direto para o sistema do escritório. */
(function () {
    var URL_FUNCAO = 'https://laerthooiemqtfjgsrbh.supabase.co/functions/v1/contato-site';

    function enviar(dados) {
        return fetch(URL_FUNCAO, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(dados) })
            .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); });
    }

    /* Contagem sem dado pessoal: cliques no WhatsApp e testes concluídos, por página. */
    window.fragaContar = function (evento, pagina) {
        var corpo = JSON.stringify({ tipo: 'clique', evento: evento, pagina: pagina || location.pathname });
        try {
            if (navigator.sendBeacon) { navigator.sendBeacon(URL_FUNCAO, new Blob([corpo], { type: 'text/plain' })); return; }
            fetch(URL_FUNCAO, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: corpo, keepalive: true });
        } catch (e) { /* sem internet: não atrapalha o site */ }
    };

    /* Monta o formulário dentro de "alvo". origem = qual teste ou página; resumo = texto curto, sem dado de saúde. */
    window.fragaFormularioContato = function (alvo, origem, resumo) {
        alvo.innerHTML =
            '<p class="contato-ou">ou, se preferir</p>' +
            '<form class="contato-form" novalidate>' +
            '<h3>A gente te chama</h3><p class="contato-sub">Respondemos em horário comercial, pelo WhatsApp.</p>' +
            '<label for="ct-nome">Seu nome</label><input id="ct-nome" name="nome" autocomplete="given-name" maxlength="80" placeholder="Como podemos te chamar" required>' +
            '<div class="contato-dois"><div><label for="ct-zap">WhatsApp com DDD</label><input id="ct-zap" name="whatsapp" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="(42) 9____-____" required></div>' +
            '<div><label for="ct-cidade">Cidade</label><input id="ct-cidade" name="cidade" autocomplete="address-level2" maxlength="60" placeholder="Jaguariaíva"></div></div>' +
            '<input class="contato-armadilha" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
            '<label class="contato-aceite"><input type="checkbox" name="lgpd"> <span>Autorizo a Fraga Advocacia a usar estes dados só para me retornar sobre este assunto (LGPD). <a href="/politica-de-privacidade.html" target="_blank">Política de privacidade</a></span></label>' +
            '<p class="contato-erro" role="alert" hidden></p>' +
            '<button type="submit" class="contato-enviar">Quero que me chamem</button>' +
            '<p class="contato-nota">Não precisa mandar documentos, CPF nem detalhes de saúde aqui. Isso fica para a conversa com o advogado.</p>' +
            '</form>';
        var f = alvo.querySelector('form'), erro = f.querySelector('.contato-erro'), botao = f.querySelector('button');
        f.addEventListener('submit', function (e) {
            e.preventDefault();
            var nome = f.nome.value.trim(), zap = f.whatsapp.value.replace(/\D/g, '');
            var msg = nome.length < 2 ? 'Digite o seu nome.' : !/^(55)?\d{10,11}$/.test(zap) ? 'Digite o WhatsApp com DDD.' : !f.lgpd.checked ? 'Marque a autorização para podermos te chamar.' : '';
            if (msg) { erro.textContent = msg; erro.hidden = false; return; }
            erro.hidden = true; botao.disabled = true; botao.textContent = 'Enviando...';
            enviar({ tipo: 'contato', nome: nome, whatsapp: zap, cidade: f.cidade.value.trim(), origem: origem, resultado: resumo, lgpd: true, site: f.site.value })
                .then(function (r) {
                    if (!r || !r.ok) { throw new Error((r && r.erro) || 'Não deu certo agora.'); }
                    alvo.innerHTML = '<div class="contato-ok"><h3>Recebemos, ' + nome.split(' ')[0].replace(/[<>&"]/g, '') + '!</h3><p>Vamos te chamar no WhatsApp em horário comercial. Se for urgente, use o botão do WhatsApp acima.</p></div>';
                    if (window.fragaEvento) { window.fragaEvento('formulario_enviado', { origem: origem }); }
                })
                .catch(function (x) {
                    erro.textContent = x.message + ' Se preferir, use o botão do WhatsApp acima.'; erro.hidden = false;
                    botao.disabled = false; botao.textContent = 'Quero que me chamem';
                });
        });
    };
})();
