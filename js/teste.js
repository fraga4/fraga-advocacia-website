/* Teste "Tenho direito?" — as respostas ficam só no navegador. No fim, a pessoa escolhe:
   mandar pelo WhatsApp ou, se quiser, deixar nome e WhatsApp no formulário "A gente te chama" (js/contato.js). */
(function () {
    var cfg = window.TESTE;
    var raiz = document.getElementById('teste');
    var respostas = {};
    var historico = [];

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }
    function visiveis() {
        return cfg.perguntas.filter(function (p) { return !p.se || p.se(respostas); });
    }
    function progresso(i, total) {
        return '<div class="teste-progresso" aria-hidden="true"><span style="width:' +
            Math.round((i / total) * 100) + '%"></span></div>' +
            '<p class="teste-contador">Pergunta ' + (i + 1) + ' de ' + total + '</p>';
    }

    function mostrar(idx) {
        var lista = visiveis();
        if (idx >= lista.length) { return resultado(); }
        var p = lista[idx];
        var h = progresso(idx, lista.length) + '<h2 class="teste-pergunta" tabindex="-1">' + esc(p.texto) + '</h2>';
        if (p.dica) { h += '<p class="teste-dica">' + esc(p.dica) + '</p>'; }
        if (p.tipo === 'numero') {
            h += '<form class="teste-form"><label class="teste-label" for="campo">' + esc(p.rotulo) + '</label>' +
                '<div class="teste-moeda"><span>R$</span><input id="campo" inputmode="numeric" autocomplete="off" placeholder="0" value="' +
                (respostas[p.id] != null ? respostas[p.id] : '') + '"></div>' +
                '<button class="teste-avancar" type="submit">Continuar</button></form>';
        } else {
            h += '<div class="teste-opcoes">' + p.opcoes.map(function (o, k) {
                return '<button type="button" class="teste-opcao" data-k="' + k + '">' + esc(o.t) + '</button>';
            }).join('') + '</div>';
        }
        if (idx > 0) { h += '<button type="button" class="teste-voltar">← Voltar</button>'; }
        raiz.innerHTML = h;
        raiz.querySelector('.teste-pergunta').focus();

        raiz.querySelectorAll('.teste-opcao').forEach(function (b) {
            b.addEventListener('click', function () {
                var o = p.opcoes[+b.getAttribute('data-k')];
                respostas[p.id] = o.v; respostas[p.id + '_t'] = o.t;
                historico.push(idx); mostrar(idx + 1);
            });
        });
        var f = raiz.querySelector('.teste-form');
        if (f) {
            f.addEventListener('submit', function (e) {
                e.preventDefault();
                var bruto = f.querySelector('input').value.replace(/[^\d,]/g, '').replace(',', '.');
                var n = parseFloat(bruto);
                if (isNaN(n)) { n = 0; }
                respostas[p.id] = Math.round(n);
                respostas[p.id + '_t'] = 'R$ ' + Math.round(n).toLocaleString('pt-BR');
                historico.push(idx); mostrar(idx + 1);
            });
        }
        var v = raiz.querySelector('.teste-voltar');
        if (v) { v.addEventListener('click', function () { mostrar(historico.pop()); }); }
    }

    function resultado() {
        var r = cfg.avaliar(respostas);
        var linhas = visiveis().map(function (p) { return '- ' + p.curta + ': ' + respostas[p.id + '_t']; });
        if (r.extraMsg) { linhas.push('- ' + r.extraMsg); }
        var msg = 'Oi! Fiz o teste do ' + cfg.nome + ' no site.\n' + linhas.join('\n') + '\nGostaria de entender o meu caso.';
        var link = 'https://wa.me/5542999991741?text=' + encodeURIComponent(msg);
        var notas = (r.notas || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
        raiz.innerHTML =
            '<div class="teste-resultado teste-' + r.nivel + '">' +
            '<p class="teste-selo">' + esc(r.selo) + '</p>' +
            '<h2 class="teste-pergunta" tabindex="-1">' + esc(r.titulo) + '</h2>' +
            '<p class="teste-texto">' + esc(r.texto) + '</p>' +
            (notas ? '<ul class="teste-notas">' + notas + '</ul>' : '') +
            '<a class="wpp-button teste-cta" data-cta="teste_' + cfg.id + '_' + r.nivel + '" href="' + link +
            '" target="_blank" rel="noopener noreferrer">Enviar minhas respostas no WhatsApp</a>' +
            '<p class="teste-aviso">As suas respostas vão junto na mensagem, e você pode revisar antes de enviar. Este teste é uma orientação inicial e não garante o benefício: a análise depende dos seus documentos.</p>' +
            '<div class="teste-contato"></div>' +
            '<button type="button" class="teste-voltar teste-refazer">Refazer o teste</button>' +
            '</div>';
        if (window.fragaEvento) { window.fragaEvento('teste_concluido', { teste: cfg.id, resultado: r.nivel }); }
        if (window.fragaContar) { window.fragaContar('teste_concluido', 'teste-' + cfg.id); }
        if (window.fragaFormularioContato) {
            window.fragaFormularioContato(raiz.querySelector('.teste-contato'), 'teste-' + cfg.id, r.selo + '. ' + r.titulo);
        }
        raiz.querySelector('.teste-pergunta').focus();
        raiz.querySelector('.teste-refazer').addEventListener('click', function () {
            respostas = {}; historico = []; mostrar(0);
        });
    }

    mostrar(0);
})();
